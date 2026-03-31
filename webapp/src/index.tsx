// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import manifest from 'manifest';
import type {Store} from 'redux';

import type {GlobalState} from '@mattermost/types/store';

import type {PluginRegistry} from 'types/mattermost-webapp';

import VegaLiteFilePreview from './components/VegaLiteFilePreview';
import VegaLitePostAttachment from './components/VegaLitePostAttachment';

const VEGALITE_MIME_TYPE = 'application/vnd.vegalite.v5+json';

export default class Plugin {
    public async initialize(registry: PluginRegistry, store: Store<GlobalState>) {
        const style = document.createElement('style');
        // SECURITY: this string must remain a static literal — never interpolate runtime values here
        style.textContent = ':has(.vegalite-post-attachment) [data-testid="fileAttachmentList"] { display: none; }';
        document.head.appendChild(style);

        registry.registerPostMessageAttachmentComponent(VegaLitePostAttachment);

        registry.registerFilePreviewComponent(
            (fileInfos) => {
                const infos = Array.isArray(fileInfos) ? fileInfos : [fileInfos];
                return infos.some((f) =>
                    f.mime_type === VEGALITE_MIME_TYPE ||
                    f.name?.endsWith('.vl.json'),
                );
            },
            VegaLiteFilePreview,
        );
    }
}

declare global {
    interface Window {
        registerPlugin(pluginId: string, plugin: Plugin): void;
    }
}

window.registerPlugin(manifest.id, new Plugin());
