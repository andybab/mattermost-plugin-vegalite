// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {loader as createVegaLoader} from 'vega';
import type {Loader} from 'vega';

// Keys whose presence always indicates an expression that is compiled via Function().
const ALWAYS_DANGEROUS = new Set(['expr', 'calculate', 'signal', 'on']);

// Keys that are dangerous only when the value is a string (string = expression;
// object = safe predicate/filter definition).
const DANGEROUS_WHEN_STRING = new Set(['filter', 'test']);

function walk(node: unknown): void {
    if (node === null || typeof node !== 'object') {
        return;
    }
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (ALWAYS_DANGEROUS.has(key)) {
            throw new Error('Spec contains disallowed expression fields');
        }
        if (DANGEROUS_WHEN_STRING.has(key) && typeof value === 'string') {
            throw new Error('Spec contains disallowed expression fields');
        }
        if (Array.isArray(value)) {
            value.forEach(walk);
        } else if (value !== null && typeof value === 'object') {
            walk(value);
        }
    }
}

/**
 * Validates a parsed Vega-Lite spec for dangerous expression fields.
 *
 * Vega compiles expression strings (calculate, filter, expr, …) via the
 * Function() constructor, which is semantically equivalent to eval. This
 * validator rejects specs that contain such fields before they reach vega-embed,
 * preventing stored XSS via uploaded chart specs.
 *
 * Throws an Error if the spec is unsafe.
 */
export function validateSpec(spec: unknown): void {
    walk(spec);
}

/**
 * Returns a Vega loader that restricts data loading to the current origin.
 *
 * Vega specs can include `"data": {"url": "..."}` to load remote data.
 * Without restriction, this can be used to exfiltrate session cookies or
 * probe internal network resources. This loader rejects any URI that does
 * not resolve to window.location.origin.
 */
export function createSafeLoader(): Loader {
    const l = createVegaLoader();
    const origSanitize = l.sanitize.bind(l);

    l.sanitize = async (uri: string, options: Parameters<Loader['sanitize']>[1]) => {
        const result = await origSanitize(uri, options);
        let parsed: URL;
        try {
            parsed = new URL(result.href, window.location.origin);
        } catch {
            throw new Error(`Invalid URL in Vega spec: ${uri}`);
        }
        if (parsed.origin !== window.location.origin) {
            throw new Error(`Cross-origin data loading blocked: ${parsed.origin}`);
        }
        return result;
    };

    return l;
}
