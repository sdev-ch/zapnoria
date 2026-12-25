/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const MAX_BYTES = 15 * 1024 * 1024;
// No filesystem access, arbitrary methods, cookies or caller-supplied headers.
// Only the explicit playlist/API/EPG fetch interface uses this transport.
async function fetchText(raw, authorization = '', fetcher = globalThis.fetch) {
    let url;
    try { url = new URL(raw); } catch { throw Error('Invalid HTTP(S) URL'); }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || !url.hostname) throw Error('Invalid HTTP(S) URL');
    if (typeof authorization !== 'string' || authorization.length > 8192 || (authorization && !/^Basic [A-Za-z0-9+/]+={0,2}$/.test(authorization))) throw Error('Invalid authentication');
    // HTTP sources may be used, but Basic credentials are HTTPS-only.
    if (authorization && url.protocol !== 'https:') throw Error('Basic authentication requires HTTPS');
    const signal = AbortSignal.timeout(30000);
    for (let i = 0; i <= 5; i++) {
        let response;
        try { response = await fetcher(url.href, { method: 'GET', redirect: 'manual', credentials: 'omit', referrerPolicy: 'no-referrer', signal, headers: authorization ? { Authorization: authorization } : {} }); }
        catch { throw Error('Connection failed'); }
        if ([301,302,303,307,308].includes(response.status)) {
            const location = response.headers.get('location');
            await response.body?.cancel();
            let next;
            try { if (!location) throw Error(); next = new URL(location, url); } catch { throw Error('Unsafe redirect blocked'); }
            // Do not forward credentials or private source URLs to another origin.
            if (next.origin !== url.origin || next.username || next.password || !['http:', 'https:'].includes(next.protocol)) throw Error('Unsafe redirect blocked');
            url = next;
            continue;
        }
        if (!response.ok) { await response.body?.cancel(); throw Error('HTTP ' + response.status); }
        const reader = response.body?.getReader();
        if (!reader) return '';
        const decoder = new TextDecoder(); let total = 0, text = '';
        try {
            for (;;) {
                const { value, done } = await reader.read();
                if (done) return text + decoder.decode();
                total += value.byteLength;
                if (total > MAX_BYTES) throw Error('File exceeds 15 MB');
                text += decoder.decode(value, { stream: true });
            }
        } finally { await reader.cancel().catch(() => {}); }
    }
    throw Error('Too many redirects');
}
module.exports = { fetchText, MAX_BYTES };
