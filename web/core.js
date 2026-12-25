/* SPDX-License-Identifier: Apache-2.0 */
(function (root, factory) { const core = factory(); if (typeof module === 'object')
    module.exports = core;
else
    root.ZCore = core; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const msg = key => globalThis.ZI18n?.t(key) ?? key;
    function hasCredentials(value) { try {
        const u = new URL(value);
        return !!(u.username || u.password || [...u.searchParams.keys()].some(k => /^(user(name)?|pass(word)?|token|access_token|auth|key|api[_-]?key|signature|sig)$/i.test(k)) || /\/(?:live|movie|series)\/[^/]+\/[^/]+\//i.test(u.pathname));
    }
    catch {
        return false;
    } }
    const allowed = (u, base, schemes = ['http:', 'https:', 'rtsp:']) => { try {
        const v = base ? new URL(u, base) : new URL(u);
        return schemes.includes(v.protocol) && v.hostname ? v.href : '';
    }
    catch {
        return '';
    } };
    const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    } return (h >>> 0).toString(36); };
    function attr(s) { const out = {}; for (const m of s.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]+))/g))
        out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4]; return out; }
    function splitInfo(line) { let quote = '', i = 0; for (; i < line.length; i++) {
        const c = line[i];
        if (c === quote)
            quote = '';
        else if (!quote && (c === '"' || c === "'"))
            quote = c;
        else if (!quote && c === ',')
            break;
    } return [line.slice(0, i), line.slice(i + 1).trim()]; }
    function parseM3U(text, base = '', source = 'local') {
        if (typeof text !== 'string')
            throw Error(msg("Invalid playlist"));
        const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
        if (lines.some(l => /^\s*#EXT-X-(TARGETDURATION|STREAM-INF|MEDIA-SEQUENCE|PART-INF)/i.test(l))) {
            const url = allowed(base);
            if (!url)
                throw Error(msg("HLS manifest: import its URL, not its text."));
            return [{ id: hash(source + '|' + url), name: 'HLS stream', group: 'Live TV', url, logo: '', tvgId: '', source, kind: 'hls' }];
        }
        let meta = {}, name = '', group = '', channels = [], seen = new Set();
        for (const raw of lines) {
            let l = raw.trim();
            if (!l)
                continue;
            if (l.startsWith('#EXTINF:')) {
                const [a, b] = splitInfo(l.slice(8));
                meta = attr(a);
                name = b || meta['tvg-name'] || '';
                group = meta['group-title'] || '';
                continue;
            }
            if (l.startsWith('#EXTGRP:')) {
                group = l.slice(8).trim();
                continue;
            }
            if (l[0] === '#')
                continue;
            const url = allowed(l, base);
            if (url && !seen.has(url)) {
                seen.add(url);
                channels.push({ id: hash(source + '|' + url), name: name || 'Channel ' + (channels.length + 1), group: group || 'Other', url, logo: allowed(meta['tvg-logo'], base, ['http:', 'https:']), tvgId: meta['tvg-id'] || '', source, kind: /\.m3u8(?:$|[?#])/i.test(url) ? 'hls' : /\.mpd(?:$|[?#])/i.test(url) ? 'dash' : 'auto' });
            }
            meta = {};
            name = '';
            group = '';
            if (channels.length >= 20000)
                break;
        }
        return channels;
    }
    function xmlTime(s) { const m = String(s || '').match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?\s*([+-]\d{4}|Z)?/); if (!m)
        return NaN; let t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)); if (m[7] && m[7] !== 'Z') {
        const z = m[7], sign = z[0] === '+' ? 1 : -1;
        t -= sign * (+z.slice(1, 3) * 60 + +z.slice(3, 5)) * 60000;
    } return t; }
    function current(programs, now = Date.now()) { return (programs || []).find(p => p.start <= now && p.stop > now) || null; }
    function xtreamUrls(server, user, password, output = 'm3u8') {
        const u = new URL(server);
        if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || u.search || u.hash || !u.hostname)
            throw Error(msg("Invalid HTTP(S) server address"));
        if (!user || !password)
            throw Error(msg("Username and password required"));
        const base = u.href.replace(/\/(?:get|player_api|xmltv)\.php$/i, '').replace(/\/+$/, '');
        const endpoint = (file, extra = {}) => { const v = new URL(base + '/' + file); v.search = new URLSearchParams({ username: user, password, ...extra }).toString(); return v.href; };
        return { base, api: endpoint('player_api.php'), m3u: endpoint('get.php', { type: 'm3u_plus', output: output === 'ts' ? 'ts' : 'm3u8' }), epg: endpoint('xmltv.php'), action: (a, extra = {}) => endpoint('player_api.php', { action: a, ...extra }), stream: (kind, id, ext) => base + '/' + kind + '/' + encodeURIComponent(user) + '/' + encodeURIComponent(password) + '/' + encodeURIComponent(String(id)) + '.' + ext };
    }
    function xtreamChannels(rows, categories, urls, source, kind = 'live', output = 'm3u8') {
        if (!Array.isArray(rows))
            throw Error(msg("Invalid IPTV catalog"));
        const groups = new Map((Array.isArray(categories) ? categories : []).map(x => [String(x.category_id), String(x.category_name || 'Other')]));
        return rows.slice(0, 20000).filter(x => x && /^\d+$/.test(String(x.stream_id))).map(x => { const ext = kind === 'live' ? (output === 'ts' ? 'ts' : 'm3u8') : (/^[a-z0-9]{1,8}$/i.test(x.container_extension || '') ? x.container_extension : 'mp4'); const url = urls.stream(kind === 'live' ? 'live' : 'movie', x.stream_id, ext); return { id: hash(source + '|' + url), source, url, name: String(x.name || 'Channel'), group: groups.get(String(x.category_id)) || (kind === 'live' ? 'Live TV' : 'Movies'), logo: allowed(x.stream_icon, urls.base + '/', ['https:', 'http:']), tvgId: String(x.epg_channel_id || ''), kind: ext === 'm3u8' ? 'hls' : 'auto', media: kind === 'live' ? 'live' : 'movie' }; });
    }
    function cleanConfig(o) { if (!o || typeof o !== 'object' || !Array.isArray(o.channels))
        throw Error(msg("Invalid Zapnoria configuration")); const str = (v, n = 250) => typeof v === 'string' ? v.slice(0, n) : ''; const channels = o.channels.slice(0, 20000).map(c => { if (!c || typeof c !== 'object')
        return null; const url = allowed(c.url); if (!url)
        return null; const source = str(c.source) || 'import'; return { id: hash(source + '|' + url), name: str(c.name) || 'Channel', group: str(c.group) || 'Other', url, logo: allowed(c.logo, undefined, ['http:', 'https:']), tvgId: str(c.tvgId), source, kind: ['hls', 'dash', 'auto'].includes(c.kind) ? c.kind : 'auto', media: ['movie', 'series', 'radio'].includes(c.media) ? c.media : 'live' }; }).filter(Boolean); const ids = new Set(channels.map(c => c.id)); return { version: 1, channels: [...new Map(channels.map(c => [c.id, c])).values()], sources: Array.isArray(o.sources) ? o.sources.slice(0, 100).filter(s => s && typeof s.id === 'string').map(s => ({ id: str(s.id), name: str(s.name), url: allowed(s.url, undefined, ['http:', 'https:']), type: s.type === 'xtream' ? 'xtream' : s.type === 'basic' ? 'basic' : 'm3u', mediaKind: ['live','radio','movie'].includes(s.mediaKind) ? s.mediaKind : 'auto' })) : [], favorites: Array.isArray(o.favorites) ? o.favorites.filter(id => ids.has(id)) : [], recent: Array.isArray(o.recent) ? o.recent.filter(id => ids.has(id)).slice(0, 24) : [], hidden: Array.isArray(o.hidden) ? o.hidden.filter(id => ids.has(id)) : [], epgUrl: allowed(o.epgUrl, undefined, ['http:', 'https:']) }; }
    async function vaultKey(pass, salt) { if (!globalThis.crypto?.subtle)
        throw Error(msg("Vault unavailable: open the portal over HTTPS or localhost.")); const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
    const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192)
        s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
    const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    async function sealVault(payload, pass) { if (typeof pass !== 'string' || pass.length < 12)
        throw Error(msg("Choose a passphrase of at least 12 characters.")); if (!globalThis.crypto?.subtle)
        throw Error(msg("Vault unavailable: open the portal over HTTPS or localhost.")); const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), key = await vaultKey(pass, salt), plain = new TextEncoder().encode(JSON.stringify(payload)); if (plain.length > 15 * 1024 * 1024)
        throw Error(msg("Vault too large")); const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain); return { format: 'zapnoria-vault-1', salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(cipher)) }; }
    async function openVault(v, pass) { if (v?.format !== 'zapnoria-vault-1' || typeof v.data !== 'string' || v.data.length > 22 * 1024 * 1024 || typeof v.iv !== 'string' || v.iv.length !== 16 || typeof v.salt !== 'string' || v.salt.length !== 24)
        throw Error(msg("Invalid Zapnoria vault")); try {
        const salt = bytes(v.salt), iv = bytes(v.iv);
        if (salt.length !== 16 || iv.length !== 12)
            throw Error();
        const key = await vaultKey(pass, salt), plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, bytes(v.data));
        return JSON.parse(new TextDecoder().decode(plain));
    }
    catch {
        throw Error(msg("Incorrect passphrase, damaged vault or incompatible browser"));
    } }
    return { hasCredentials, allowed, hash, parseM3U, xmlTime, current, cleanConfig, xtreamUrls, xtreamChannels, sealVault, openVault };
});
