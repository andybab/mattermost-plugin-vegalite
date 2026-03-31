// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useRef, useState} from 'react';
import type {Result, EmbedOptions} from 'vega-embed';
import embed from 'vega-embed';

import type {FileInfo} from '@mattermost/types/files';

type Props = {
    postId: string;
}

const VEGALITE_MIME_TYPE = 'application/vnd.vegalite.v5+json';

function isVegaLiteFile(f: FileInfo): boolean {
    return f.mime_type === VEGALITE_MIME_TYPE || Boolean(f.name?.endsWith('.vl.json'));
}

type ChartProps = {
    fileInfo: FileInfo;
}

const VegaLiteChart: React.FC<ChartProps> = ({fileInfo}) => {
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
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                const spec = await response.json();
                const opts: EmbedOptions = {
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
            <div style={{padding: '8px', color: 'var(--error-text, #d24b4e)', fontFamily: 'monospace', fontSize: '13px'}}>
                {'Vega-Lite render error: '}{error}
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            style={{width: '100%', overflowX: 'auto', marginTop: '8px'}}
        />
    );
};

const VegaLitePostAttachment: React.FC<Props> = ({postId}) => {
    const [vegaFiles, setVegaFiles] = useState<FileInfo[]>([]);

    useEffect(() => {
        if (!postId) {
            return;
        }

        const fetchFileInfos = async () => {
            try {
                const response = await fetch(`/api/v4/posts/${postId}/files/info`);
                if (!response.ok) {
                    return;
                }
                const data = await response.json();

                // Mattermost returns either an array or an object with a `files` key
                const files: FileInfo[] = Array.isArray(data) ? data : (data.files ?? []);
                setVegaFiles(files.filter(isVegaLiteFile));
            } catch {
                // silently ignore — don't break the post rendering
            }
        };

        fetchFileInfos();
    }, [postId]);

    if (!vegaFiles.length) {
        return null;
    }

    return (
        <div className='vegalite-post-attachment'>
            {vegaFiles.map((f) => (
                <VegaLiteChart
                    key={f.id}
                    fileInfo={f}
                />
            ))}
        </div>
    );
};

export default VegaLitePostAttachment;
