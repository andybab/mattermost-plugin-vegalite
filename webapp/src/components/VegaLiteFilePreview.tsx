// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useRef, useState} from 'react';
import type {Result, EmbedOptions} from 'vega-embed';
import embed from 'vega-embed';

import type {FileInfo} from '@mattermost/types/files';
import type {Post} from '@mattermost/types/posts';

import {validateSpec, createSafeLoader} from '../utils/specSecurity';

type Props = {
    fileInfo: FileInfo;
    post: Post;
}

const containerStyle: React.CSSProperties = {
    width: '100%',
    overflowX: 'auto',
    padding: '8px',
};

const errorStyle: React.CSSProperties = {
    padding: '16px',
    color: 'var(--error-text, #d24b4e)',
    fontFamily: 'monospace',
    fontSize: '13px',
};

const VegaLiteFilePreview: React.FC<Props> = ({fileInfo}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let result: Result | undefined;

        const render = async () => {
            if (!containerRef.current) {
                return;
            }
            try {
                const response = await fetch(`/api/v4/files/${fileInfo.id}`);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                const spec = await response.json();
                validateSpec(spec);
                const opts: EmbedOptions = {
                    loader: createSafeLoader(),
                    actions: {
                        export: true,
                        source: false,
                        compiled: false,
                        editor: false,
                    },
                };
                result = await embed(containerRef.current, spec, opts);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            }
        };

        render();

        return () => {
            result?.finalize();
        };
    }, [fileInfo.id]);

    if (error) {
        return (
            <div style={errorStyle}>
                {'Vega-Lite render error: '}{error}
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            style={containerStyle}
        />
    );
};

export default VegaLiteFilePreview;
