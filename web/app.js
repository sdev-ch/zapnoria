/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const t = window.ZI18n.t;
const C = window.ZCore, $ = s => document.querySelector(s), app = $('#app'), native = window.ZapnoriaNative, desktop = window.ZapnoriaDesktop;
const tvMode = !!native?.isTelevision?.();
const deviceProfile = tvMode ? 'tv' : native ? 'mobile' : desktop ? 'desktop' : 'web';
document.documentElement.dataset.device = deviceProfile;
const icons = {"home":"<path d=\"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/>","tv":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"13\" rx=\"3\"/><path d=\"M8 21h8m-4-3v3\"/><path d=\"m10 9 5 2.5-5 2.5z\" fill=\"currentColor\" stroke=\"none\"/>","guide":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"3\"/><path d=\"M3 10h18M8 2v4m8-4v4M7 14h4m3 0h3m-10 4h4\"/>","star":"<path d=\"m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z\"/>","search":"<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4.5 4.5\"/>","settings":"<path d=\"M4 7h16M4 17h16\"/><circle cx=\"9\" cy=\"7\" r=\"2.5\" fill=\"var(--panel,#101827)\"/><circle cx=\"15\" cy=\"17\" r=\"2.5\" fill=\"var(--panel,#101827)\"/>","plus":"<path d=\"M12 5v14M5 12h14\"/>","play":"<path d=\"m8 5 12 7-12 7z\" fill=\"currentColor\" stroke=\"none\"/>","layers":"<path d=\"m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5\"/>","sport":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m12 7 5 4-2 6H9l-2-6zM12 3v4m9 2-4 2m1 8-3-2m-9 2 3-2M3 9l4 2\"/>","film":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M7 4v16M17 4v16M3 10h4m-4 4h4m10-4h4m-4 4h4\"/>","music":"<path d=\"M4 14a8 8 0 0 1 16 0v3\"/><rect x=\"3\" y=\"13\" width=\"4\" height=\"7\" rx=\"2\"/><rect x=\"17\" y=\"13\" width=\"4\" height=\"7\" rx=\"2\"/><path d=\"M17 21h-5\"/>","media":"<path d=\"M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m10 11 5 3-5 3z\"/>","news":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M7 8h10M7 12h10M7 16h6\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4\" ry=\"9\"/><path d=\"M3 12h18\"/>","arrow":"<path d=\"M4 12h15m-6-6 6 6-6 6\"/>","download":"<path d=\"M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3\"/>","back":"<path d=\"m15 5-7 7 7 7\"/>","close":"<path d=\"m6 6 12 12M18 6 6 18\"/>","channels":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M8 4v16m4-11h5m-5 3h5m-5 3h5\"/>","last":"<path d=\"M4 10h10a5 5 0 0 1 0 10M9 5l-5 5 5 5\"/>","full":"<path d=\"M9 3H5a2 2 0 0 0-2 2v4m12-6h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m12-6v4a2 2 0 0 1-2 2h-4\"/>","shrink":"<path d=\"M3 9h6V3m6 0v6h6M3 15h6v6m12-6h-6v6\"/>","one":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/>","two":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M12 5v14\"/>","four":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M12 4v16M3 12h18\"/>","retry":"<path d=\"M20 10a8 8 0 1 0-2 8M20 4v6h-6\"/>","volume":"<path d=\"M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12\"/>","muted":"<path d=\"M4 9h4l5-4v14l-5-4H4zM16 9l5 6m0-6-5 6\"/>","next":"<path d=\"m9 5 7 7-7 7\"/>","more":"<circle cx=\"5\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"19\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/>","shield":"<path d=\"M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6z\"/><path d=\"m9 12 2 2 4-4\"/>","palette":"<path d=\"M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.3 1.3 0 0 1 .7-2.3H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9z\"/><path d=\"M7 10h.01M11 7h.01M16 8h.01M7 15h.01\" stroke-width=\"3\"/>"};
const I = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.tv}</svg>`;
const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const blank = () => ({ version: 1, channels: [], sources: [], favorites: [], recent: [], hidden: [], epgUrl: '' });
let cfg = blank(), savedDevice = null, deviceReadFailed = false;
try {
    if(native?.loadLibrary){const raw=native.loadLibrary();if(raw===null||raw===undefined)deviceReadFailed=true;else if(raw){savedDevice=JSON.parse(raw);cfg=C.cleanConfig(savedDevice.cfg);}}
    if(!savedDevice){const raw=localStorage.getItem('zapnoria-v1');if(raw)cfg=C.cleanConfig(JSON.parse(raw));}
}catch{if(native?.loadLibrary)deviceReadFailed=true;}
;
let privateSources = new Set([...cfg.sources.filter(s => s.type !== 'm3u' || C.hasCredentials(s.url)).map(s => s.id), ...cfg.channels.filter(c => C.hasCredentials(c.url) || C.hasCredentials(c.logo)).map(c => c.source)]), basicAuth = new Map(), xtreamSessions = new Map(), privateEpg = C.hasCredentials(cfg.epgUrl), demoMode = false, showcaseMode = false, localVideoUrl = null, realConfig = null, realEpg = null;
if(savedDevice){for(const id of savedDevice.privateSources||[])privateSources.add(id);basicAuth=new Map((savedDevice.basic||[]).filter(x=>Array.isArray(x)&&x.length===2&&privateSources.has(x[0])));xtreamSessions=new Map((savedDevice.xtream||[]).filter(x=>Array.isArray(x)&&x.length===2&&privateSources.has(x[0])));privateEpg=!!savedDevice.privateEpg;}
let prefs = { theme: 'aurora', sound: false, layout: tvMode?'list':'grid', sort: 'provider' };
try {
    prefs = { ...prefs, ...JSON.parse(localStorage.getItem('zapnoria-prefs') || '{}') };
}
catch { }
;
let rememberPrivate=!!savedDevice?.rememberPrivate, rememberedM3u=new Set(savedDevice?.rememberedM3u||[]), recentSaveTimer;
let settingsTab='sources',pinRecord=null,pinUnlocked=false,pinFailures=0,pinRetryAt=0;
try{pinRecord=JSON.parse(localStorage.getItem('zapnoria-settings-pin')||'null');pinRetryAt=Number(localStorage.getItem('zapnoria-pin-retry')||0);}catch{}
let audioCtx;
let page = tvMode?'live':'home', query = '', group = '', offset = 0, epg = new Map(), busy = false, playing = [], pi = -1, hls = null, activeBefore = null, toastTimer;
const makeNavs = () => [['home', t("Home"), 'home'], ['live', t("Live TV"), 'tv'], ['radio', t('Radio'), 'music'], ['media', t('Local media'), 'media'], ['guide', t('Guide TV'), 'guide'], ['movies', t("Movies"), 'film'], ['favorites', t("Favorites"), 'star'], ['search', t("Search"), 'search'], ['settings', t("Settings"), 'settings']];
let navs = makeNavs();
const mobilePrimary=['live','radio','media','favorites','settings'];
const mobileProfile=deviceProfile==='mobile';
function navigationItems(){return mobileProfile?navs.filter(([p])=>mobilePrimary.includes(p)):navs;}
function moreNav(){if(!mobileProfile)return '';return `<button class="navbtn ${mobilePrimary.includes(page)?'':'active'}" data-action="more" aria-label="${e(t('More'))}" aria-haspopup="dialog">${I('more')}${e(t('More'))}</button>`;}
const palettes = ['#274765', '#493669', '#1e5353', '#5a394a', '#4a4a75', '#325d4a', '#5c4b32'];
const visible = () => {const hidden=new Set(cfg.hidden);return cfg.channels.filter(c=>!hidden.has(c.id))};
const isRadio=c=>c.media!=='movie'&&c.media!=='series'&&(c.media==='radio'||/\bradio\b/i.test(c.group||'')||/\.(mp3|aac|ogg|opus|flac|m4a|wav)(?:$|[?#])/i.test(c.url||''));
const channel = id => cfg.channels.find(c => c.id === id);
const groups = () => [...new Set(visible().map(c => c.group))].sort((a, b) => a.localeCompare(b, ZI18n.language()));
function publicConfig() { const keep = cfg.channels.filter(c => !privateSources.has(c.source)); return C.cleanConfig({ ...cfg, channels: keep, sources: cfg.sources.filter(s => !privateSources.has(s.id)), epgUrl: privateEpg ? '' : cfg.epgUrl }); }
function persist() { if (demoMode)
    return true; try {
    if(native?.saveLibrary){if(deviceReadFailed)throw Error('Library could not be decrypted; existing data was not overwritten.');const retainedPrivate=new Set([...privateSources].filter(id=>rememberPrivate||rememberedM3u.has(id)));const stored=C.cleanConfig({...cfg,channels:cfg.channels.filter(c=>!privateSources.has(c.source)||retainedPrivate.has(c.source)),sources:cfg.sources.filter(x=>!privateSources.has(x.id)||retainedPrivate.has(x.id)),epgUrl:!privateEpg||rememberPrivate?cfg.epgUrl:''});const data={cfg:stored,rememberPrivate,rememberedM3u:[...rememberedM3u],privateSources:[...retainedPrivate],privateEpg:privateEpg&&rememberPrivate,basic:rememberPrivate?[...basicAuth]:[],xtream:rememberPrivate?[...xtreamSessions]:[]};if(!native.saveLibrary(JSON.stringify(data)))throw Error('Device storage unavailable');localStorage.removeItem('zapnoria-v1');}else localStorage.setItem('zapnoria-v1', JSON.stringify(publicConfig()));
    return true;
}
catch {
    toast(t(deviceReadFailed?'Saved Android library could not be read. Existing data was not overwritten.':'Local storage is full or unavailable. Export your configuration.'));
    return false;
} }
function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200); }
function nav(p, g = '') { if(p==='settings'&&pinRecord&&!pinUnlocked){pinPrompt('unlock');return;}if(page==='settings'&&p!=='settings')pinUnlocked=false;if(p==='settings'&&page!=='settings')settingsTab='sources';chime('nav'); page = p; group = g; query = ''; offset = 0; render(); window.scrollTo(0, 0); const initialFocus=document.activeElement;requestAnimationFrame(() => { if(page!==p||(document.activeElement!==initialFocus&&document.activeElement!==document.body))return;if (p === 'search')
    $('#searchInput')?.focus();
else
    ($('.main [data-autofocus]')||(tvMode?$('.main .tile, .main .primary, .main .settings-tab'):null))?.focus({ preventScroll: true }); }); }
const btn = (txt, action, icon = '', cls = 'secondary', extra = '') => `<button class="${cls}" data-action="${action}" ${extra}>${icon ? I(icon) : ''}${e(txt)}</button>`;
function head(k, title, subtitle) { return `<header class="pagehead"><small>${e(k)}</small><h1>${e(title)}</h1><p>${e(subtitle)}</p></header>`; }
function section(k, t, body, link = '') { return `<section class="section"><div class="sectionhead"><div><small>${e(k)}</small><h2>${e(t)}</h2></div>${link}</div>${body}</section>`; }
function empty(msg, cta = true) { return `<div class="empty">${e(msg)}${cta ? '<br>' + btn(t("Configure my sources"), 'settings', 'plus', 'primary') : ''}</div>`; }
function time(n) { return Number.isFinite(n) ? new Date(n).toLocaleTimeString(ZI18n.language() === 'fr' ? 'fr-CH' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'; }
function program(c) { return C.current(epg.get(c.tvgId) || epg.get(c.name)); }
function tile(c, i) { const p = program(c), initials = c.name.split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase(); return `<div class="tilewrap"><button class="tile" data-action="play" data-id="${e(c.id)}" style="--tilecolor:${palettes[i % palettes.length]}${t("\" aria-label=\"Watch ")}${e(c.name)}"><span class="tile-index">${String(i + 1).padStart(2, '0')}</span><span class="tilelogo"><span class="channel-initials">${e(initials)}</span>${c.logo ? `<img src="${e(c.logo)}" alt="" loading="${i<6?'eager':'lazy'}" decoding="async" fetchpriority="${i<6?'auto':'low'}" referrerpolicy="no-referrer">` : ""}</span><span class="tiletitle">${e(c.name)}</span><span class="tilemeta">${e(p ? p.title : c.group)}</span>${p ? `<span class="tileprogress"><i style="width:${Math.max(0, Math.min(100, (Date.now() - p.start) / (p.stop - p.start) * 100))}%"></i></span>` : ''}</button><button class="favbtn ${cfg.favorites.includes(c.id) ? 'on' : ''}" data-action="favorite" data-id="${e(c.id)}" aria-label="${cfg.favorites.includes(c.id) ? t("Remove from") : t("Add to")}${t(" favorites: ")}${e(c.name)}" aria-pressed="${cfg.favorites.includes(c.id)}">${I('star')}</button></div>`; }
function shelf(cs) { return cs.length ? `<div class="shelf ${prefs.layout === 'list' ? 'listview' : ''}">${cs.map(tile).join('')}</div>` : empty(t("No channels available."), false); }
function catIcon(g) { return /sport/i.test(g) ? 'sport' : /film|cin[eé]|movie/i.test(g) ? 'film' : /music/i.test(g) ? 'music' : /info|news/i.test(g) ? 'news' : 'layers'; }
function home() { const cs = visible(), recent = cfg.recent.map(channel).filter(c => c && !cfg.hidden.includes(c.id)), fav = cs.filter(c => cfg.favorites.includes(c.id)), gs = groups(); return `<div class="hero"><div class="heroart" aria-hidden="true"><div class="orbit"></div><div class="orbit two"></div><div class="orbit three"></div><div class="prism"><div class="prism-inner"></div><div class="prism-mark">Z</div></div><div class="art-caption">ZAPNORIA / AURORA ENGINE<span>01 — INFINITE VISION</span></div></div><div class="herocontent"><span class="pill"><span class="dot"></span> ${demoMode ? (showcaseMode ? t('REAL MEDIA SHOWCASE') : t("INTERACTIVE PREVIEW · FICTIONAL")) : cs.length ? t("YOUR TV UNIVERSE") : t("YOUR TV, YOUR RULES")}</span><h1>${cs.length ? t("The world is<br><em>live.</em>") : t("Television.<br><em>Reimagined.</em>")}</h1><p>${cs.length ? `${cs.length}${t(" channels in your universe. Find your favorites, explore the guide and keep watching.")}` : t("Your channels, movies and programs. An immersive, free and ad-free experience.")}</p><div class="actions">${cs.length ? btn(t("Watch now"), 'play', 'play', 'primary', `data-id="${e((recent[0] || cs[0]).id)}" data-autofocus`) : btn(t("Add my playlist"), 'settings', 'plus', 'primary', 'data-autofocus')}${btn(cs.length ? 'Guide TV' : t("Launch demo"), cs.length ? 'guide' : 'demo', 'guide')}${t("</div></div><div class=\"hero-spec\"><span>01 / AURORA</span><span>TV · CINEMA · LIVE</span></div></div>")}${section(t("YOUR PICKS"), recent.length ? t("Resume live TV") : fav.length ? t("Your selection") : t("Ready to watch"), cs.length ? shelf([...new Map([...recent, ...fav, ...cs].map(c => [c.id, c])).values()].slice(0, 6)) : empty(t("Your library is waiting for its first channels. Import an authorized M3U playlist.")), cs.length ? btn(t("View all"), 'live', 'arrow', 'linkbtn') : '')}${section(t('EXPLORE'), t("TV worlds"), gs.length ? `<div class="shelf">${gs.slice(0, 12).map((g, i) => `<button class="tile category" data-action="group" data-group="${e(g)}" style="--tilecolor:${palettes[i % 7]}">${I(catIcon(g))}<strong>${e(g)}</strong><span>${cs.filter(c => c.group === g).length}${t(" channels</span></button>")}`).join('')}</div>` : `<div class="shelf demo">${[[t("Sports"), 'sport'], [t("Cinema"), 'film'], [t("News"), 'news'], [t("Music"), 'music']].map(([g, i]) => `<button class="tile category" data-action="settings">${I(i)}<strong>${g}${t("</strong><span>Example category</span></button>")}`).join('')}</div>`)}${quickActions()}`; }
function filtered() { let cs = visible(); if (page === 'movies')
    cs = cs.filter(c => c.media === 'movie'); if (page === 'live')
    cs = cs.filter(c => c.media !== 'movie'&&!isRadio(c)); if(page==='radio')cs=cs.filter(isRadio); if (page === 'favorites')
    cs = cs.filter(c => cfg.favorites.includes(c.id)); if (group)
    cs = cs.filter(c => c.group === group); if (query) {
    const q = query.toLocaleLowerCase();
    cs = cs.filter(c => (c.name + ' ' + c.group).toLocaleLowerCase().includes(q));
} if (prefs.sort === 'az')
    cs = [...cs].sort((a, b) => a.name.localeCompare(b.name, ZI18n.language())); return cs; }
function results() { const cs = filtered(), n = tvMode?24:48; offset = Math.min(offset, Math.max(0, Math.floor((cs.length - 1) / n) * n)); return `<div id="results">${shelf(cs.slice(offset, offset + n))}${cs.length > n ? `<div class="pagination"><button class="secondary" data-action="pagePrev" ${offset === 0 ? 'disabled' : ''}>‹</button>${offset + 1}–${Math.min(offset + n, cs.length)} / ${cs.length}<button class="secondary" data-action="pageNext" ${offset + n >= cs.length ? 'disabled' : ''}>›</button></div>` : ''}</div>`; }
function library() { const last=cfg.recent.map(channel).find(c=>c&&c.media!=='movie'&&!isRadio(c)&&!cfg.hidden.includes(c.id));const resume=page==='live'&&last?`<div class="resume-strip"><span class="resume-live"><i></i>${e(t('Last channel'))}</span><strong>${e(last.name)}</strong>${btn(t('Resume'),'play','play','primary',`data-id="${e(last.id)}"`)}</div>`:'';const names = { radio:[t('AUDIO'),t('Radio'),t('Listen to your radio stations.')], live: [t("LIVE NOW"), t("All channels"), t("Explore your library by category.")], movies: [t("YOUR CINEMA"), t("Movies"), t("Movies available in your subscription.")], favorites: [t("YOUR COLLECTION"), t("Favorites"), t("Your favorite channels, just a remote click away.")], search: [t("DISCOVER"), t("Search"), t("Search for a channel or category.")] }; return head(...names[page]) + resume + (tvMode?channelSpotlight():'') + `<div class="library-toolbar"><div class="searchbox">${I('search')}${t("<input id=\"searchInput\" aria-label=\"Search channels\" placeholder=\"Search channels…\" value=\"")}${e(query)}" autocomplete="off"></div>` + `<div class="filters"><button class="chip ${!group ? 'on' : ''}${t("\" data-action=\"filter\" data-group=\"\">All</button>")}${groups().map(g => `<button class="chip ${group === g ? 'on' : ''}" data-action="filter" data-group="${e(g)}">${e(g)}</button>`).join('')}</div>` + `<div class="viewtools">${btn(prefs.layout === 'grid' ? t("List view") : t("Grid view"), 'layout', 'layers')}${btn(prefs.sort === 'az' ? t("Provider order") : t("Sort A–Z"), 'sort', 'arrow')}</div>` + '</div>' + results(); }
function channelSpotlight(){const candidates=filtered(),c=candidates.find(x=>x.id===cfg.recent[0])||candidates[0];if(!c)return '';return '<aside class="channel-spotlight" aria-hidden="true"><div class="spot-art"><span id="spotInitials"></span><img id="spotImage" alt="" hidden></div><div class="spot-copy"><small id="spotGroup"></small><h2 id="spotName"></h2><p id="spotProgramme"></p></div><div class="spot-count"><strong>'+candidates.length+'</strong><small>'+e(t('Channels'))+'</small></div></aside>';}
function refreshSpotlight(c){if(!c||!$('#spotName'))return;$('#spotName').textContent=c.name;$('#spotGroup').textContent=c.group||t('Channels');$('#spotProgramme').textContent=program(c)?.title||t('No program information');$('#spotInitials').textContent=c.name.trim().slice(0,3).toUpperCase();const img=$('#spotImage');img.hidden=true;img.removeAttribute('src');if(c.logo&&/^https:\/\//i.test(c.logo)){const requested=c.logo;img.onload=()=>{if(img.getAttribute('src')===requested)img.hidden=false;};img.onerror=()=>{img.hidden=true;};img.referrerPolicy='no-referrer';img.src=requested;}}
app.addEventListener('focusin',ev=>{const tile=ev.target.closest?.('.tile[data-action=play]');if(tile&&tvMode)refreshSpotlight(channel(tile.dataset.id));});
app.addEventListener('error',ev=>{const img=ev.target;if(img.matches?.('.tilelogo img'))img.hidden=true;},true);
function guide() { const cs = visible().filter(c => c.media !== 'movie'); return head(t("PROGRAMS"), 'Guide TV', t("Current and upcoming programs from your XMLTV source.")) + (!epg.size ? empty(t("No XMLTV guide loaded. Configure a program source.")) : btn(t("Refresh guide"), 'epgRefresh', 'guide')) + (cs.length ? `${t("<div class=\"section guide\"><div class=\"guide-row header\"><div>CHANNEL</div><div>NOW</div><div>UP NEXT</div></div>")}${cs.slice(offset, offset + 80).map(c => { const ps = epg.get(c.tvgId) || epg.get(c.name) || [], now = Date.now(), p = C.current(ps, now), next = ps.find(x => x.start > now); const cell = (x, cls) => `<div class="${cls}">${x ? `<small>${time(x.start)} — ${time(x.stop)}</small><strong>${e(x.title)}</strong>${cls === 'current' ? `<div class="progress"><i style="width:${Math.max(0, Math.min(100, (now - x.start) / (x.stop - x.start) * 100))}%"></i></div>` : ''}` : t("<small>Not available</small>")}</div>`; return `<div class="guide-row"><button data-action="play" data-id="${e(c.id)}">${e(c.name)}</button>${cell(p, 'current')}${cell(next, '')}</div>`; }).join('')}</div>${cs.length > 80 ? `<div class="pagination"><button class="secondary" data-action="guidePrev" ${offset === 0 ? 'disabled' : ''}>‹</button>${offset + 1}–${Math.min(offset + 80, cs.length)} / ${cs.length}<button class="secondary" data-action="guideNext" ${offset + 80 >= cs.length ? 'disabled' : ''}>›</button></div>` : ''}` : ''); }
function settings() { return head(t("CONTROL CENTER"), t("Your TV universe"), t("Import, customize and transfer configurations without an account.")) + `<div class="stats"><div class="stat"><b>${cfg.channels.length}${t("</b><small>Channels</small></div><div class=\"stat\"><b>")}${cfg.sources.length}</b><small>Sources</small></div><div class="stat"><b>${groups().length}${t("</b><small>Worlds</small></div><div class=\"stat\"><b>")}${cfg.favorites.length}${t("</b><small>Favorites</small></div></div><section class=\"section settingsgrid\">")}${discoveryPanel()}${authPanel()}<div class="panel"><h2>${I('plus')}${t(" New source</h2><p>Your provider’s HTTP(S) URL or a local M3U file. Links stay on this device.</p><form id=\"sourceForm\"><label for=\"sourceName\">Name</label><input id=\"sourceName\" placeholder=\"My television\" maxlength=\"80\"><label for=\"sourceUrl\">URL M3U / M3U8</label><input id=\"sourceUrl\" type=\"password\" autocomplete=\"off\" placeholder=\"https://…\" required><label class=\"checkline\"><input type=\"checkbox\" id=\"sourceRemember\"> Remember URLs on this device (unencrypted)</label><div class=\"actions\"><button class=\"primary\" type=\"submit\">Import playlist</button></div></form><label for=\"m3uFile\">Or M3U / M3U8 file</label><input type=\"file\" id=\"m3uFile\" accept=\".m3u,.m3u8,.txt\"><label for=\"m3uText\">Or paste M3U content</label><textarea id=\"m3uText\" placeholder=\"#EXTM3U\"></textarea>")}${btn(t("Import text"), 'pasteM3u')}</div><div class="panel"><h2>${I('guide')}${t(" XMLTV programs</h2><p>Match by tvg-id, with channel name fallback. No program data is invented.</p><form id=\"epgForm\"><label for=\"epgUrl\">XMLTV URL (uncompressed XML)</label><input id=\"epgUrl\" type=\"password\" autocomplete=\"off\" value=\"")}${e(cfg.epgUrl)}${t("\" placeholder=\"https://…\" required><div class=\"actions\"><button class=\"primary\" type=\"submit\">Load guide</button></div></form><label for=\"epgFile\">Or XML file</label><input type=\"file\" id=\"epgFile\" accept=\".xml\"><p>")}${epg.size ? epg.size + t(" program identifiers loaded") : t("No guide loaded in memory")}${t("</p><hr style=\"border:0;border-top:1px solid var(--line);margin:22px 0\"><h2>Transfer to TV</h2><p>Export JSON, then import it on Android. This file may contain IPTV credentials: never publish it on GitHub.</p><div class=\"actions\">")}${btn(t("Export JSON"), 'export', 'download')}${btn(t("Copy JSON"), 'copy')}${t("</div><label for=\"configFile\">Import JSON configuration</label><input type=\"file\" id=\"configFile\" accept=\".json\"><label for=\"configText\">Or paste JSON configuration</label><textarea id=\"configText\" placeholder=\"{…}\"></textarea>")}${btn(t("Restore"), 'restore')}${t("<form id=\"configUrlForm\"><label for=\"configUrl\">Or trusted JSON URL (optional)</label><input id=\"configUrl\" type=\"url\" placeholder=\"https://…\" required><div class=\"actions\"><button class=\"secondary\" type=\"submit\">Import from URL</button></div></form></div></section>")}${languagePanel()}${appearancePanel()}${vaultPanel()}${section(t("LIBRARY"), t("My sources"), `<div class="panel">${cfg.sources.length ? cfg.sources.map(s => `<div class="source-row"><div><strong>${e(s.name)}</strong><small>${cfg.channels.filter(c => c.source === s.id).length}${t(" channels · ")}${privateSources.has(s.id) ? t("Private session") : s.type === 'xtream' ? 'Xtream' : s.url ? t("Remote URL") : t("Local import")}</small></div><div class="actions">${(s.url || xtreamSessions.has(s.id) || basicAuth.has(s.id)) ? btn(t("Refresh"), 'refreshSource', '', 'secondary', `data-id="${e(s.id)}"`) : ''}${btn(t("Delete"), 'removeSource', '', 'danger', `data-id="${e(s.id)}"`)}</div></div>`).join('') : t("<p>No sources configured.</p>")}</div>`)}${section(t("CUSTOMIZATION"), t("Manage channels"), `${t("<div class=\"panel\"><label for=\"manageSearch\">Filter by name</label><input id=\"manageSearch\" placeholder=\"Search…\"><div id=\"manageResults\">")}${manageRows('')}</div></div>`)}${t("<p class=\"footnote\">Private sources remain in memory for the session and are excluded from plain exports. Remembered sources are not encrypted. Web: HTTPS and CORS depend on the provider. Android: native network playback, formats depend on device codecs.</p>")}`; }
function manageRows(q) { const rows = cfg.channels.filter(c => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 60); return rows.length ? rows.map(c => `<div class="source-row"><div><strong>${e(c.name)}</strong><small>${e(c.group)}${cfg.hidden.includes(c.id) ? t(" · HIDDEN") : ''}</small></div><div class="actions">${btn(t("Edit"), 'edit', '', 'secondary', `data-id="${e(c.id)}"`)}${btn(cfg.hidden.includes(c.id) ? t("Show") : t("Hide"), 'hide', '', 'secondary', `data-id="${e(c.id)}"`)}</div></div>`).join('') : t("<p>No channels.</p>"); }
function clock() { const el = $('#clock'); if (el)
    el.textContent = time(Date.now()); }
setInterval(clock, 10000);
let remoteLibraryKey='',desktopPairActive=false;
function publishRemoteLibrary(){if(!(native?.remoteLibrary&&tvMode)&&!desktopPairActive)return;const rows=demoMode?[]:visible().filter(c=>c.media!=='movie'&&c.media!=='series').slice(0,20000).map(c=>({id:c.id,name:c.name,group:c.group,kind:isRadio(c)?'radio':'tv'}));const raw=JSON.stringify(rows);if(raw!==remoteLibraryKey){remoteLibraryKey=raw;if(tvMode)native?.remoteLibrary?.(raw);}if(desktopPairActive)desktop.remoteCatalog(rows,dialog.open?playing[activeWallIndex()]?.id||'':'');}
function render() { publishRemoteLibrary();const priorFocus=document.activeElement;const focusKey=priorFocus?.dataset?.action?{action:priorFocus.dataset.action,id:priorFocus.dataset.id,tab:priorFocus.dataset.tab,lang:priorFocus.dataset.lang,group:priorFocus.dataset.group}:null;document.documentElement.lang = ZI18n.language(); ZI18n.applyStatic();if(typeof refreshCommandIcons==='function')refreshCommandIcons(); native?.setLanguage?.(ZI18n.language());native?.setNavigationSounds?.(!!prefs.sound); desktop?.setLanguage?.(ZI18n.language()); document.documentElement.dataset.theme = ['aurora', 'violet', 'oled', 'amber'].includes(prefs.theme) ? prefs.theme : 'aurora'; native?.setTheme?.(document.documentElement.dataset.theme); app.innerHTML = `${t("<div class=\"shell\"><nav class=\"rail\" aria-label=\"Main navigation\"><svg class=\"brand\" viewBox=\"0 0 128 128\" role=\"img\" aria-label=\"Zapnoria\"><rect width=\"128\" height=\"128\" rx=\"30\" fill=\"#101a2e\"/><path d=\"M30 31h68L32 97h67\" stroke=\"currentColor\" stroke-width=\"16\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/></svg>")}${navigationItems().map(([p, t, i]) => `<button class="navbtn ${page === p ? 'active' : ''}" data-action="${p}" ${page === p ? 'aria-current="page"' : ''}>${I(i)}${t}</button>`).join('')}${moreNav()}</nav><main class="main"><header class="topbar"><div class="wordmark">ZAP<span>NORIA</span></div><span class="version">0.1.3</span><button class="by-aio about-link aio-label" data-action="about" aria-label="${e(t("About Zapnoria"))} — AIO">${aioSignature()}</button><div class="spacer"></div><span class="status"><span class="dot"></span>${native ? 'ANDROID' : desktop ? 'WINDOWS' : t("WEB MODE")}</span><span class="clock" id="clock"></span>${btn(ZI18n.language() === 'fr' ? 'EN' : 'FR', 'language', '', 'secondary', `data-lang="${ZI18n.language() === 'fr' ? 'en' : 'fr'}" aria-label="${ZI18n.language() === 'fr' ? 'English' : 'Français'}"`)}${btn(prefs.sound ? t("Sound on") : t("Sound off"), 'sound', 'music', 'soundbtn')}${demoMode ? btn(t("Exit demo"), 'exitDemo', '', 'secondary') : ''}${t("<button class=\"iconbtn\" aria-label=\"Settings\" data-action=\"settings\">")}${I('settings')}</button></header>${page === 'home' ? home() : page === 'settings' ? settings() : page === 'guide' ? guide() : page==='media'?mediaPage():library()}${signatureFooter()}</main></div>`; const brand=$('.brand path');if(brand){brand.setAttribute('d','M24 27H104V44L51 83H104V101H24V84L78 45H24Z');brand.setAttribute('fill','currentColor');brand.removeAttribute('stroke');}clock();if(tvMode&&$('#spotName'))refreshSpotlight(filtered().find(c=>c.id===cfg.recent[0])||filtered()[0]); const guideFile=$('#epgFile');if(guideFile)guideFile.accept='.xml,.gz,application/gzip';const guideLabel=app.querySelector('label[for="epgUrl"]');if(guideLabel)guideLabel.textContent=t('XMLTV URL (.xml / .xml.gz)'); if(page==='settings'){const remember=$('#sourceRemember');if(remember)remember.checked=true;const label=remember?.parentElement;if(label&&native?.saveLibrary)label.lastChild.textContent=' '+t('Save this playlist on this Android device (encrypted)');applySettingsTabs();} if(tvMode&&focusKey){const matching=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusKey.action&&el.dataset.id===focusKey.id&&el.dataset.tab===focusKey.tab&&el.dataset.lang===focusKey.lang&&el.dataset.group===focusKey.group&&el.getClientRects().length);if(matching)matching.focus({preventScroll:true});} }
let req = 0;
const pending = new Map();
window.zapNativeResult = (id, ok, text) => { const p = pending.get(String(id)); if (p) {
    pending.delete(String(id));
    clearTimeout(p.timer);
    ok ? p.resolve(text) : p.reject(Error(text));
} };
async function fetchText(url, authorization = '') { const u = C.allowed(url, undefined, ['http:', 'https:']); if (!u)
    throw Error(t("Invalid HTTP(S) URL")); if (desktop?.fetchText) {
        const result = await desktop.fetchText(u, authorization);
        if (!result?.ok) throw Error(t(result?.error || "Connection failed"));
        return result.text;
    } if (native?.fetchText)
    return new Promise((resolve, reject) => { const id = String(++req), timer = setTimeout(() => { pending.delete(id); reject(Error(t("Network timeout"))); }, 45000); pending.set(id, { resolve, reject, timer }); if (authorization) {
        if (native.fetchTextAuth)
            native.fetchTextAuth(id, u, authorization);
        else {
            pending.delete(id);
            clearTimeout(timer);
            reject(Error(t("Android version does not support Basic authentication")));
        }
    }
    else
        native.fetchText(id, u); }); if (location.protocol === 'https:' && u.startsWith('http:'))
    throw Error(t("HTTP blocked on HTTPS. Use Android or an HTTPS source.")); const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 30000); try {
    const r = await fetch(u, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', ...(authorization ? { headers: { Authorization: authorization }, redirect: 'error' } : {}) });
    if (!r.ok)
        throw Error('HTTP ' + r.status);
    const reader = r.body?.getReader();
    if (!reader)
        return await r.text();
    const dec = new TextDecoder();
    let str = '', total = 0;
    while (true) {
        const { done, value } = await reader.read();
        if (done)
            break;
        total += value.byteLength;
        if (total > 15 * 1024 * 1024) {
            await reader.cancel();
            throw Error(t("File exceeds 15 MB"));
        }
        str += dec.decode(value, { stream: true });
    }
    return str + dec.decode();
}
finally {
    clearTimeout(timeout);
} }
async function task(fn) { if (busy) {
    toast(t("An operation is already in progress"));
    return;
} busy = true; app.setAttribute('aria-busy', 'true'); try {
    await fn();
}
catch (err) {
    toast((err instanceof TypeError ? t("Connection failed") : err?.name === 'AbortError' ? t("Network timeout") : err?.message || t("Error")) + (!native && !desktop && err instanceof TypeError ? t(" — Check CORS and HTTPS.") : ''));
}
finally {
    busy = false;
    app.removeAttribute('aria-busy');
} }
function addM3u(text, name, url = '', existing = '', remember = true, type = 'm3u', mediaKind = 'auto') { if (demoMode)
    exitDemo(false); const id = existing || C.hash((url || name) + '|' + (url ? 'remote' : Date.now())), parsed = C.parseM3U(text, url, id), webtv = url === ZSources.webtv, cs = webtv && !native && !desktop ? parsed.filter(c => c.url.startsWith('https:') && c.kind !== 'dash') : parsed; if (!cs.length)
    throw Error(t("No valid channel URL found")); const old = new Map(cfg.channels.filter(c => c.source === id).map(c => [c.id, c])); if (existing) {
    for (const c of cs) {
        const previous = old.get(c.id);
        if (previous) {
            c.name = previous.name;
            c.group = previous.group;
        }
    }
} if(['live','radio','movie'].includes(mediaKind)){for(const c of cs)c.media=mediaKind;}else if(/radio/i.test(name||'')||/ipradio/i.test(url))for(const c of cs)c.media='radio';else for(const c of cs)if(isRadio(c))c.media='radio'; if (!remember || type!=='m3u' || C.hasCredentials(url) || cs.some(c => C.hasCredentials(c.url) || C.hasCredentials(c.logo)))
    privateSources.add(id);
else
    privateSources.delete(id); if(native?.saveLibrary&&type==='m3u'){if(remember)rememberedM3u.add(id);else rememberedM3u.delete(id);} cfg.channels = [...cfg.channels.filter(c => c.source !== id), ...cs].slice(0, 20000); cfg.sources = [...cfg.sources.filter(s => s.id !== id), { id, name: name || t("My playlist"), url, type, mediaKind }]; cfg = C.cleanConfig(cfg); const saved=persist(); render(); if(!saved)return;toast(cs.length + t(" channels imported") + (webtv && cs.length < parsed.length ? ` · ${parsed.length-cs.length} ${t("incompatible entries filtered")}` : "")); }
function parseEpg(text) { const doc = new DOMParser().parseFromString(text, 'application/xml'); if (doc.querySelector('parsererror') || doc.documentElement.tagName !== 'tv')
    throw Error(t("Invalid XMLTV")); const next = new Map(); for (const n of Array.from(doc.querySelectorAll('programme')).slice(0, 150000)) {
    const id = n.getAttribute('channel'), start = C.xmlTime(n.getAttribute('start')), stop = C.xmlTime(n.getAttribute('stop'));
    if (!id || !Number.isFinite(start) || !Number.isFinite(stop) || stop <= start)
        continue;
    const p = { start, stop, title: n.querySelector('title')?.textContent || t("Untitled") };
    if (!next.has(id))
        next.set(id, []);
    next.get(id).push(p);
} for (const v of next.values())
    v.sort((a, b) => a.start - b.start); for (const n of doc.querySelectorAll('channel')) {
    const arr = next.get(n.getAttribute('id'));
    if (arr)
        for (const display of n.querySelectorAll('display-name'))
            if (!next.has(display.textContent))
                next.set(display.textContent, arr);
} epg = next; render(); toast(t("TV guide loaded")); }
function restore(text) { if (demoMode)
    exitDemo(false); const c = C.cleanConfig(JSON.parse(text)); if (cfg.channels.length && !confirm(t("Replace the local configuration? Private sources require encrypted storage or vault export.")))
    return; cfg = c; rememberedM3u.clear();if(native?.saveLibrary)for(const src of c.sources)if(src.type==='m3u')rememberedM3u.add(src.id); privateSources = new Set([...c.sources.filter(s=>s.type!=='m3u'||C.hasCredentials(s.url)).map(s=>s.id),...c.channels.filter(x=>C.hasCredentials(x.url)||C.hasCredentials(x.logo)).map(x=>x.source)]); xtreamSessions.clear(); basicAuth.clear(); privateEpg = C.hasCredentials(c.epgUrl); epg = new Map(); persist(); nav('home'); toast(t("Configuration restored")); }
function download() { if (demoMode) {
    toast(t("Exit the demo before exporting."));
    return;
} if (!confirm(t("Export remembered sources? URLs may contain passwords. Private sources are excluded.")))
    return; const txt = JSON.stringify(publicConfig(), null, 2); if (native?.saveConfigFile){native.saveConfigFile(txt,'zapnoria-config.json');return;}if (native?.shareText) {
    native.shareText(txt);
    return;
} const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'zapnoria-config.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
function saveRecent(c) { if (c.url?.startsWith('blob:')||c.id==='cast-session') return; cfg.recent = [c.id, ...cfg.recent.filter(id => id !== c.id)].slice(0, 24); if(!demoMode){clearTimeout(recentSaveTimer);recentSaveTimer=setTimeout(()=>persist(),600);} }
let video = $('#video');const dialog = $('#player');
let signalGraph=null,signalAudioEpoch=0,signalPicture=0,signalAudio=0,syncTimer=null,syncFrame=null;
function decorateCommands(){const map={closePlayer:'back',lastChannelBtn:'last',channelDrawerBtn:'channels',full:document.documentElement.classList.contains('unused')?'shrink':'full',retry:'retry',mute:'volume',prev:'back',next:'next',wallPrimaryPick:'channels'};for(const [id,icon] of Object.entries(map)){const el=document.getElementById(id);if(!el)continue;el.dataset.commandIcon=icon;}for(const el of document.querySelectorAll('[data-wall-count]'))el.dataset.commandIcon=({1:'one',2:'two',4:'four'})[el.dataset.wallCount];refreshCommandIcons();}
function refreshCommandIcons(){for(const el of document.querySelectorAll('[data-command-icon]')){const id=el.id;let name=el.dataset.commandIcon;if(id==='full'&&el.getAttribute('aria-pressed')==='true')name='shrink';if(id==='mute'&&el.textContent.trim()===t('Unmute'))name='muted';const old=el.querySelector('svg.command-glyph');if(old&&old.dataset.glyph===name)continue;if(old)old.remove();const markup=I(name).replace('<svg ','<svg class="command-glyph" data-glyph="'+name+'" ');el.insertAdjacentHTML('afterbegin',markup);}}
decorateCommands();
let wallSlots=[],wallActive=0,wallMuted=false,wallPreviousMute=false;
const wallStage=$('#wallStage');
for(const b of document.querySelectorAll('[data-wall-count]'))b.onclick=()=>setWall(Number(b.dataset.wallCount));
$('#wallPrimarySelect').onclick=()=>selectWall(0);$('#wallPrimaryPick').onclick=()=>{selectWall(0);openWebChannels();};
$('#channelDrawerBtn').onclick=()=>openWebChannels();
$('#lastChannelBtn').onclick=()=>{const prev=wallActive?wallSlots[wallActive-1]?.previous:previousWebChannel;if(prev>=0)changeWebChannel(prev);};
function stop() { if (hls) {
    hls.destroy();
    hls = null;
} stopSyncWatch();video.pause(); video.removeAttribute('src'); video.load(); releaseSignalAudio(); }
function startPlayer(id) { resetWall();const c = channel(id); if (!c)
    return; chime('play'); const pool = visible().filter(x=>c.media==='movie'?x.media==='movie':isRadio(c)?isRadio(x):x.media!=='movie'&&!isRadio(x)); playing = pool.some(x => x.id === id) ? pool : [c, ...pool]; pi = playing.findIndex(x => x.id === id);previousWebChannel=-1; saveRecent(c); if (native?.play && !demoMode) {
    native.play(JSON.stringify(playing.map(x => ({ id:x.id, name: x.name, url: x.url, kind: x.kind, group:x.group, media:x.media, logo:x.logo||'', program:program(x)?.title||'' }))), pi);
    return;
} activeBefore = document.activeElement; if (!dialog.open)
    dialog.showModal(); tune(); }
function tune() { const c = playing[pi]; if (!c)
    return; stop();syncRecovered=false;applyPicture(0); saveRecent(c);if(desktopPairActive)publishRemoteLibrary(); $('#playingName').textContent = c.name;updatePlayerArt(c);$('#lastChannelBtn').disabled=previousWebChannel<0;updateWallButtons(); const status = $('#playerStatus'); const fictional=demoMode&&!showcaseMode&&!localVideoUrl; $('#demoScreen').hidden = !fictional; video.hidden = fictional; video.loop=showcaseMode&&!localVideoUrl&&/\.webm$/i.test(c.url); $('#playerInfo').textContent = c.group + ' · ' + (pi + 1) + ' / ' + playing.length; $('#playerProgram').textContent = program(c)?.title || t("No program information"); if (fictional) {
    $('#demoName').textContent = c.name;
    status.textContent = t("Fictional preview · no stream");
    return;
} status.textContent = t("Connecting to stream…"); if (!/^(https?:|zapnoria:|blob:)/.test(c.url) || c.kind === 'dash') {
    status.textContent = t("This format requires the Android player.");
    return;
} if (location.protocol === 'https:' && c.url.startsWith('http:')) {
    status.textContent = t("HTTP blocked on this HTTPS portal. Use Android.");
    return;
} const isHls = c.kind === 'hls' || /\.m3u8(?:$|[?#])/i.test(c.url); if (isHls && !video.canPlayType('application/vnd.apple.mpegurl') && !window.Hls?.isSupported()) {
    status.textContent = t("HLS unavailable: install hls.js (npm run vendor) or use Android.");
    return;
} if (isHls && !video.canPlayType('application/vnd.apple.mpegurl') && window.Hls?.isSupported()) {
    hls = new Hls({ enableWorker: true, backBufferLength: 30, maxLiveSyncPlaybackRate:1.03 });
    hls.loadSource(c.url);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => { status.textContent = t("Press Play."); }));
    hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal)
        status.textContent = t("HLS stream unavailable: network, CORS or format."); });
}
else {
    video.src = c.url;
    video.play().catch(() => { status.textContent = t("Press Play or check the stream format."); });
} }
let previousWebChannel=-1;
function changeWebChannel(index){if(index<0||index>=playing.length||(wallSlots.length&&!wallCompatible(playing[index])))return;if(wallActive>0){const slot=wallSlots[wallActive-1];if(!slot||slot.index===index)return;slot.previous=slot.index;loadWallSlot(slot,index);syncWallHeader();return;}if(index===pi)return;previousWebChannel=pi;pi=index;tune();if(wallSlots.length)syncWallHeader();}
function zap(step) { if (!playing.length)
    return; chime('nav'); changeWebChannel((activeWallIndex() + step + playing.length) % playing.length); }
function bindPrimary(v){v.addEventListener('playing',()=>{if(wallActive===0)$('#playerStatus').textContent=t('Playing');startSyncWatch();});v.addEventListener('error',()=>{if(wallActive===0)$('#playerStatus').textContent=t('Stream unavailable or format incompatible with this browser.');});v.addEventListener('waiting',()=>{if(wallActive===0)$('#playerStatus').textContent=t('Buffering…');});v.addEventListener('volumechange',()=>{if(wallSlots.length&&wallActive!==0&&!v.muted)v.muted=true;});v.addEventListener('pause',()=>{if(v===video)stopSyncWatch();});}
bindPrimary(video);
function releaseSignalAudio(){signalAudioEpoch++;signalAudio=0;if(!signalGraph)return;const old=video,graph=signalGraph;signalGraph=null;try{graph.source.disconnect();graph.context.close().catch(()=>{});}catch{}const fresh=old.cloneNode(false);fresh.removeAttribute('src');fresh.volume=old.volume;fresh.muted=old.muted;fresh.loop=old.loop;old.replaceWith(fresh);video=fresh;bindPrimary(fresh);}
function signalAllowed(){// MediaElementSource must never intercept unverified cross-origin media.
 const src=video.currentSrc||video.src||'';return !wallSlots.length&&video.readyState>=1&&src.startsWith('blob:');
}
function applyPicture(mode){signalPicture=mode;video.style.filter=mode===1?'contrast(1.08) saturate(1.06)':mode===2?'brightness(1.08) contrast(.95)':'';for(const s of wallSlots)s.video.style.filter='';}
async function applyAudio(mode){const ticket=++signalAudioEpoch;if(mode===0&&!signalGraph){signalAudio=0;return true;}if(mode!==0&&!signalAllowed())return false;if(!signalGraph){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;let ctx=null;try{ctx=new AC();await ctx.resume();if(ticket!==signalAudioEpoch||!signalAllowed()){await ctx.close();return false;}if(ctx.state!=='running'){await ctx.close();return false;}const low=ctx.createBiquadFilter(),voice=ctx.createBiquadFilter(),comp=ctx.createDynamicsCompressor(),gain=ctx.createGain();low.type='lowshelf';low.frequency.value=180;voice.type='peaking';voice.frequency.value=1800;voice.Q.value=.85;comp.threshold.value=-20;comp.knee.value=15;comp.ratio.value=3;comp.attack.value=.008;comp.release.value=.15;const source=ctx.createMediaElementSource(video);signalGraph={context:ctx,source,low,voice,comp,gain};}catch{if(ctx)ctx.close().catch(()=>{});return false;}}
 const g=signalGraph;if(!g||ticket!==signalAudioEpoch)return false;g.source.disconnect();for(const node of [g.low,g.voice,g.comp,g.gain])node.disconnect();if(mode===0){g.source.connect(g.context.destination);}else if(mode===1){g.low.gain.value=-3;g.voice.gain.value=2.5;g.gain.gain.value=.82;g.source.connect(g.low).connect(g.voice).connect(g.gain).connect(g.context.destination);}else{g.gain.gain.value=.85;g.source.connect(g.comp).connect(g.gain).connect(g.context.destination);}signalAudio=mode;return true;}
function stopSyncWatch(){if(syncTimer!==null)clearInterval(syncTimer);syncTimer=null;if(syncFrame!==null)video.cancelVideoFrameCallback?.(syncFrame);syncFrame=null;}
let syncRecovered=false;
function startSyncWatch(){if(!signalPicture&&!signalAudio)return;if(syncTimer!==null||syncRecovered||wallSlots.length||!video.requestVideoFrameCallback||!video.videoWidth)return;const v=video;let lastFrame=performance.now(),lastMedia=v.currentTime,advancing=0,frameWindow=performance.now(),frameStats=v.getVideoPlaybackQuality?.();const frame=()=>{if(v!==video||syncTimer===null)return;lastFrame=performance.now();syncFrame=v.requestVideoFrameCallback(frame);};syncFrame=v.requestVideoFrameCallback(frame);syncTimer=setInterval(()=>{if(v!==video||!dialog.open||wallSlots.length){stopSyncWatch();return;}const now=performance.now(),delta=v.currentTime-lastMedia;lastMedia=v.currentTime;if(document.hidden||v.paused||v.seeking||v.readyState<3||!v.videoWidth){advancing=0;lastFrame=now;return;}advancing=delta>.2?advancing+delta:0;if(now-frameWindow>=5000){const q=v.getVideoPlaybackQuality?.();if(signalPicture&&q&&frameStats){const total=q.totalVideoFrames-frameStats.totalVideoFrames,dropped=q.droppedVideoFrames-frameStats.droppedVideoFrames;if(total>=40&&dropped/total>.2){applyPicture(0);$('#playerStatus').textContent=t('Picture enhancement disabled to protect playback');}}frameWindow=now;frameStats=q;}if(now-lastFrame>5500&&advancing>3&&!syncRecovered){const pos=v.currentTime;let seekable=false;for(let i=0;i<v.seekable.length;i++)if(pos>=v.seekable.start(i)&&pos<v.seekable.end(i))seekable=true;if(seekable){syncRecovered=true;stopSyncWatch();try{v.currentTime=pos;}catch{}$('#playerStatus').textContent=t('Playback resynchronized');}}},1000);}
function openEnhancement(){if(!dialog.open)return;const d=ensureDialog('enhancementDialog');if(d.open)return;const origin=document.activeElement;d.setAttribute('aria-labelledby','enhanceTitle');d.innerHTML='<header class="drawer-heading"><h2 id="enhanceTitle">'+e(t('Signal enhancement'))+'</h2><button type="button" id="enhanceClose" class="iconbtn" aria-label="'+e(t('Close'))+'">×</button></header><p class="signal-note">'+e(t('Optional processing · original by default'))+'</p><fieldset><legend>'+e(t('Picture processing'))+'</legend><div id="pictureProfiles"></div></fieldset><fieldset><legend>'+e(t('Audio processing'))+'</legend><div id="audioProfiles"></div></fieldset><p id="enhanceStatus" role="status" class="signal-note"></p><button type="button" id="resyncBtn" class="secondary">'+e(t('Resynchronize playback'))+'</button>';const status=d.querySelector('#enhanceStatus');const draw=()=>{for(const [id,labels,selected,fn] of [['pictureProfiles',['Original','Cinema','Dark scenes'],signalPicture,i=>{if(wallSlots.length&&i){status.textContent=t('Single view required');return;}applyPicture(i);if(i)startSyncWatch();draw();}],['audioProfiles',['Original','Voice clarity','Night audio'],signalAudio,async i=>{try{if(!await applyAudio(i))status.textContent=t('Audio processing unavailable for this source');else{status.textContent='';if(i)startSyncWatch();}}catch{status.textContent=t('Audio processing unavailable for this source');}if(d.open)draw();}]]){const row=d.querySelector('#'+id);row.replaceChildren();labels.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=t(label);b.setAttribute('aria-pressed',String(selected===i));b.onclick=()=>fn(i);row.append(b);});}};draw();d.querySelector('#resyncBtn').onclick=()=>{const v=wallActive?wallSlots[wallActive-1]?.video:video;if(!v)return;const pos=v.currentTime;for(let i=0;i<v.seekable.length;i++)if(pos>=v.seekable.start(i)&&pos<v.seekable.end(i)){try{v.currentTime=pos;status.textContent=t('Playback resynchronized');return;}catch{}}status.textContent=t('Resynchronization unavailable');};d.showModal();d.addEventListener('close',()=>{if(origin?.isConnected)origin.focus({preventScroll:true});},{once:true});d.querySelector('#enhanceClose').onclick=()=>d.close();d.querySelector('#enhanceClose').focus();}
$('#enhanceBtn').onclick=openEnhancement;
function signalValues(){const v=wallActive?wallSlots[wallActive-1]?.video:video;if(!v)return [];let ahead=0;for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=v.currentTime&&v.buffered.end(i)>=v.currentTime){ahead=v.buffered.end(i)-v.currentTime;break;}const quality=v.getVideoPlaybackQuality?.();const engine=wallActive?wallSlots[wallActive-1]?.hls:hls;const level=engine?.levels?.[engine.currentLevel];return [[t('Resolution'),v.videoWidth&&v.videoHeight?v.videoWidth+' × '+v.videoHeight:'—'],[t('Buffered ahead'),ahead.toFixed(1)+' s'],[t('Declared video bitrate'),level?.bitrate>0?(level.bitrate/1000000).toFixed(2)+' Mbit/s':'—'],[t('Dropped frames'),quality?String(quality.droppedVideoFrames)+' / '+quality.totalVideoFrames:'—'],[t('Playback state'),v.error?t('Stream unavailable'):v.paused?t('Paused'):v.readyState<3?t('Buffering…'):t('Playing')]];}
function openSignal(){if(!dialog.open)return;const d=ensureDialog('signalDialog');if(d.open)return;const origin=document.activeElement;d.setAttribute('aria-labelledby','signalTitle');d.innerHTML='<header class="drawer-heading"><h2 id="signalTitle">'+e(t('Stream diagnostics'))+'</h2><button type="button" id="signalClose" class="iconbtn" aria-label="'+e(t('Close'))+'">×</button></header><p class="signal-note">'+e(t('Local measurements · no data is sent'))+'</p><dl class="signal-metrics"></dl>';const draw=()=>{const list=d.querySelector('.signal-metrics');list.replaceChildren();for(const [name,value] of signalValues()){const cell=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;cell.append(dt,dd);list.append(cell);}};draw();d.showModal();const timer=setInterval(()=>{if(d.open&&dialog.open)draw();else{clearInterval(timer);if(d.open)d.close();}},1000);d.addEventListener('close',()=>{clearInterval(timer);if(origin?.isConnected&&dialog.open)origin.focus({preventScroll:true});},{once:true});d.querySelector('#signalClose').onclick=()=>d.close();d.querySelector('#signalClose').focus();}
$('#signalBtn').onclick=openSignal;
$('#retry').onclick = () => {if(wallActive){const s=wallSlots[wallActive-1];loadWallSlot(s,s.index);syncWallHeader();}else tune();};
$('#mute').onclick = () => {if(wallSlots.length){wallMuted=!wallMuted;applyWallAudio();}else{video.muted=!video.muted;$('#mute').textContent=video.muted?t('Unmute'):t('Mute');refreshCommandIcons();}};
function closeWebPlayer(){leavePlayerFullscreen();resetWall();applyPicture(0);stop();dialog.close();if(playing[pi]?.id==='cast-session'){playing=[];pi=0;}if(desktopPairActive)publishRemoteLibrary();}
$('#closePlayer').onclick = closeWebPlayer;
$('#next').onclick = () => zap(1);
$('#prev').onclick = () => zap(-1);
$('#playerAbout').innerHTML = aioSignature();$('#playerAbout').setAttribute('aria-label',t('About Zapnoria')+' — AIO');$('#playerAbout').title='AIO';
$('#playerAbout').onclick = openAbout;
let playerFullscreen=false,ownsFullscreen=false;
function syncFullscreen(){dialog.classList.toggle('player-expanded',playerFullscreen);$('#full').setAttribute('aria-pressed',String(playerFullscreen));$('#full').setAttribute('aria-label',t(playerFullscreen?'Exit full screen':'Full screen'));refreshCommandIcons();}
function leavePlayerFullscreen(){playerFullscreen=false;syncFullscreen();if(ownsFullscreen&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});ownsFullscreen=false;}
$('#full').onclick=async()=>{if(playerFullscreen){leavePlayerFullscreen();return;}playerFullscreen=true;syncFullscreen();if(document.fullscreenElement)return;try{if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();if(!playerFullscreen||!dialog.open){await document.exitFullscreen?.();return;}ownsFullscreen=true;}}catch{/* CSS viewport fallback for unsupported or denied browser fullscreen */}};
document.addEventListener('fullscreenchange',()=>{if(ownsFullscreen&&!document.fullscreenElement){ownsFullscreen=false;playerFullscreen=false;syncFullscreen();}});

dialog.addEventListener('close', () => { if(dialog.open)return;leavePlayerFullscreen();resetWall();if(hls||video.hasAttribute('src')||!video.paused)stop(); if(localVideoUrl){URL.revokeObjectURL(localVideoUrl);localVideoUrl=null;playing=[];pi=-1;} render(); if (activeBefore?.dataset.id)
    Array.from(app.querySelectorAll('[data-action=play]')).find(x => x.dataset.id === activeBefore.dataset.id)?.focus(); });
function edit(id) { const c = channel(id); if (!c)
    return; const d = $('#editDialog'); d.innerHTML = `${t("<h2>Edit channel</h2><form id=\"editForm\"><label for=\"editName\">Name</label><input id=\"editName\" required maxlength=\"250\" value=\"")}${e(c.name)}${t("\"><label for=\"editGroup\">Category</label><input id=\"editGroup\" required maxlength=\"250\" value=\"")}${e(c.group)}${t("\"><div class=\"actions\"><button class=\"primary\" type=\"submit\">Save</button><button type=\"button\" class=\"secondary\" id=\"cancelEdit\">Cancel</button></div></form>")}`; d.showModal(); $('#cancelEdit').onclick = () => d.close(); $('#editForm').onsubmit = ev => { ev.preventDefault(); c.name = $('#editName').value.trim() || c.name; c.group = $('#editGroup').value.trim() || c.group; persist(); d.close(); render(); toast(t("Channel updated")); }; }
app.addEventListener('click', ev => { const b = ev.target.closest('[data-action]'); if (!b)
    return; const a = b.dataset.action, id = b.dataset.id, g = b.dataset.group; if (a !== 'sound')
    chime('tap'); if (navs.some(x => x[0] === a))
    return nav(a); switch (a) {
    case 'more':openMoreNavigation();break;
    case 'settingsTab':
        settingsTab=b.dataset.tab;activateSettingsTab();break;
    case 'pinSet':pinPrompt('set');break;
    case 'pinDisable':pinPrompt('disable');break;
    case 'pinLock':pinUnlocked=false;nav(tvMode?'live':'home');break;
    case 'remotePair':if(desktop?.pairRemote)openDesktopPair();else native?.remotePairing?.();break;
    case 'nativeMedia':native?.openMedia?.();break;
    case 'about':
        openAbout();
        break;
    case 'language':
        ZI18n.setLanguage(b.dataset.lang);
        navs = makeNavs();
        if (demoMode) {
            const previousShowcase = showcaseMode, previousPage = page, previousFavorites = [...cfg.favorites], previousRecent = [...cfg.recent];
            exitDemo(false);
            if (previousShowcase) startShowcase(); else startDemo();
            cfg.favorites = previousFavorites;
            cfg.recent = previousRecent;
            nav(previousPage);
        }
        else
            render();
        $('#app [data-action=language][data-lang="' + ZI18n.language() + '"]')?.focus();
        break;
    case 'vaultSave':
        task(() => saveVault(false));
        break;
    case 'vaultExport':
        task(() => saveVault(true));
        break;
    case 'vaultUnlock':
        task(() => unlockVault());
        break;
    case 'vaultDelete':
        if (confirm(t("Delete the encrypted vault stored on this device?"))) {
            try {
                localStorage.removeItem('zapnoria-vault');
            }
            catch { }
            render();
            toast(t("Vault deleted"));
        }
        break;
    case 'sound':
        prefs.sound = !prefs.sound;
        savePrefs();
        if (prefs.sound)
            chime('play');
        render();
        break;
    case 'theme':
        prefs.theme = b.dataset.theme;
        savePrefs();
        render();
        break;
    case 'layout':
        prefs.layout = prefs.layout === 'grid' ? 'list' : 'grid';
        savePrefs();
        render();
        break;
    case 'sort':
        prefs.sort = prefs.sort === 'az' ? 'provider' : 'az';
        savePrefs();
        render();
        break;
    case 'showcase':
        startShowcase();
        break;
    case 'publicHls':
        startShowcase(true);
        break;
    case 'demo':
        startDemo();
        break;
    case 'exitDemo':
        exitDemo();
        break;
    case 'group': return nav('live', g);
    case 'filter':
        group = g;
        offset = 0;
        render();
        Array.from(app.querySelectorAll('[data-action=filter]')).find(x => x.dataset.group === g)?.focus();
        break;
    case 'play':
        startPlayer(id);
        break;
    case 'favorite':
        cfg.favorites = cfg.favorites.includes(id) ? cfg.favorites.filter(x => x !== id) : [...cfg.favorites, id];
        persist();
        render();
        Array.from(app.querySelectorAll('[data-action=favorite]')).find(x => x.dataset.id === id)?.focus();
        break;
    case 'pageNext':
        offset += tvMode?24:48;
        render();
        break;
    case 'pagePrev':
        offset -= tvMode?24:48;
        render();
        break;
    case 'guideNext':
        offset += 80;
        render();
        break;
    case 'guidePrev':
        offset = Math.max(0, offset - 80);
        render();
        break;
    case 'pasteM3u':
        task(() => addM3u($('#m3uText').value, t("Pasted playlist"), '', '', $('#sourceRemember')?.checked || false,'m3u',$('#sourceMediaKind')?.value||'auto'));
        break;
    case 'refreshSource': {
        if (demoMode)
            break;
        const s = cfg.sources.find(x => x.id === id);
        if (s)
            task(async () => { if (xtreamSessions.has(id))
                return connectXtream(xtreamSessions.get(id), id); const auth = basicAuth.get(id); if (s.type === 'basic' && !auth)
                throw Error(t("Reconnect this Basic source.")); return addM3u(await fetchText(s.url, auth || ''), s.name, s.url, id, rememberedM3u.has(id)||!privateSources.has(id), s.type, s.mediaKind||'auto'); });
        break;
    }
    case 'removeSource':
        if (demoMode) {
            toast(t("Exit the demo to manage sources"));
            break;
        }
        if (confirm(t("Delete this source and its channels?"))) {
            privateSources.delete(id);rememberedM3u.delete(id);
            xtreamSessions.delete(id);
            basicAuth.delete(id);
            cfg.sources = cfg.sources.filter(s => s.id !== id);
            cfg.channels = cfg.channels.filter(c => c.source !== id);
            cfg = C.cleanConfig(cfg);
            persist();
            render();
        }
        break;
    case 'epgRefresh':
        if (demoMode) {
            toast(t("Fictional demonstration programs"));
            break;
        }
        if (cfg.epgUrl)
            task(async () => loadGuide(cfg.epgUrl));
        else
            nav('settings');
        break;
    case 'export':
        download();
        break;
    case 'copy': {
        if (demoMode || !confirm(t("Copy remembered sources, potentially including credentials?")))
            break;
        const txt = JSON.stringify(publicConfig());
        if (native?.copyText) {
            native.copyText(txt);
            toast(t("Configuration copied"));
        }
        else if (navigator.clipboard)
            navigator.clipboard.writeText(txt).then(() => toast(t("Configuration copied"))).catch(() => toast(t("Copy denied. Use Export JSON.")));
        else
            toast(t("Clipboard unavailable. Use Export JSON."));
        break;
    }
    case 'restore':
        task(() => restore($('#configText').value));
        break;
    case 'edit':
        edit(id);
        break;
    case 'hide':
        cfg.hidden = cfg.hidden.includes(id) ? cfg.hidden.filter(x => x !== id) : [...cfg.hidden, id];
        persist();
        render();
        break;
} });
app.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.id === 'sourceForm') {
    const name = $('#sourceName').value, url = $('#sourceUrl').value, remember = $('#sourceRemember').checked, mediaKind=$('#sourceMediaKind')?.value||'auto';
    task(async () => { checkTransport(url); addM3u(await fetchText(url), name, url, '', remember,'m3u',mediaKind); });
} if(ev.target.id==='directSourceForm'){const name=$('#directName').value, raw=$('#directUrl').value, kind=$('#directMediaKind').value,remember=$('#directRemember').checked;task(()=>{const url=mediaAddress(raw);const safe=name.trim().replace(/[\r\n,]/g,' ').slice(0,80)||t('Media');addM3u('#EXTM3U\n#EXTINF:-1,'+safe+'\n'+url,safe,'','',remember,'m3u',kind);});}if(ev.target.id==='mediaAddressForm'){const raw=$('#mediaAddress').value;task(()=>playMediaAddress(raw));}if (ev.target.id === 'xtreamForm') {
    const info = { server: $('#xcServer').value.trim(), user: $('#xcUser').value, password: $('#xcPass').value, output: $('#xcOutput').value, name: $('#xcName').value.trim() || t("IPTV subscription"), movies: $('#xcMovies').checked };
    task(() => connectXtream(info));
} if (ev.target.id === 'basicForm') {
    const url = $('#basicUrl').value, user = $('#basicUser').value, pw = $('#basicPass').value;
    task(async () => { checkTransport(url); if (user.includes(':'))
        throw Error(t("Invalid Basic username")); const auth = 'Basic ' + btoa(String.fromCharCode(...new TextEncoder().encode(user + ':' + pw))); const text = await fetchText(url, auth); const id = C.hash(url + '|basic|' + user); addM3u(text, t("HTTP Basic source"), url, id, false, 'basic'); basicAuth.set(id, auth);persist(); });
} if (ev.target.id === 'epgForm') {
    const url = $('#epgUrl').value;
    if (demoMode) exitDemo(false);
    task(async () => { await loadGuide(url); cfg.epgUrl = C.allowed(url, undefined, ['http:', 'https:']); privateEpg = C.hasCredentials(url); persist(); render(); });
} if (ev.target.id === 'configUrlForm') {
    const url = $('#configUrl').value;
    task(async () => restore(await fetchText(url)));
} });
app.addEventListener('input', ev => { if (ev.target.id === 'searchInput') {
    query = ev.target.value;
    offset = 0;
    $('#results').outerHTML = results();
} if (ev.target.id === 'manageSearch')
    $('#manageResults').innerHTML = manageRows(ev.target.value); });
app.addEventListener('change', ev => { if(ev.target.id==='rememberPrivate'){rememberPrivate=ev.target.checked;if(!persist()){rememberPrivate=!rememberPrivate;ev.target.checked=rememberPrivate;}return;} if (ev.target.id === 'swissPreset' && ev.target.value !== '') { const item=ZSources.ch[Number(ev.target.value)]; if(item){$('#sourceName').value=item[0];$('#sourceUrl').value=item[1];if($('#sourceMediaKind'))$('#sourceMediaKind').value='auto';$('#presetInfo').textContent=item[2];} return; } if(ev.target.id==='radioPreset'&&ev.target.value){$('#sourceName').value=t('Swiss radio');$('#sourceUrl').value=ev.target.value;$('#sourceMediaKind').value='radio';return;}if (ev.target.id === 'guidePreset' && ev.target.value) { $('#epgUrl').value=ZSources.url(ev.target.value); $('#guideHint').textContent='Selected — click Load guide to download.'; return; } const f = ev.target.files?.[0]; if (!f)
    return; if (ev.target.id === 'localVideoFile') { openLocalVideo(f); return; } if (ev.target.id === 'epgFile') { task(async()=>{if(demoMode)exitDemo(false); await loadGuideFile(f);}); return; } task(async () => { if (f.size > (ev.target.id === 'vaultFile' ? 22 : 15) * 1024 * 1024)
    throw Error(t("File exceeds 15 MB")); const txt = await f.text(); if (ev.target.id === 'm3uFile')
    addM3u(txt, f.name, '', '', $('#sourceRemember')?.checked || false,'m3u',$('#sourceMediaKind')?.value||'auto'); if (ev.target.id === 'epgFile') {
    if (demoMode)
        exitDemo(false);
    parseEpg(txt);
} ; if (ev.target.id === 'configFile')
    restore(txt); if (ev.target.id === 'vaultFile') {
    const pass = $('#vaultPass').value;
    await restoreVault(await C.openVault(JSON.parse(txt), pass));
} }); });
// Spatial focus for TV remotes, gamepads exposed as keyboard, and keyboards.
function moveFocus(key) { const root = $('#browserAddDialog')?.open ? $('#browserAddDialog') : $('#desktopPairDialog')?.open ? $('#desktopPairDialog') : $('#castConfirmDialog')?.open ? $('#castConfirmDialog') : $('#enhancementDialog')?.open ? $('#enhancementDialog') : $('#signalDialog')?.open ? $('#signalDialog') : $('#moreNavigation')?.open ? $('#moreNavigation') : $('#webChannelsDialog')?.open ? $('#webChannelsDialog') : $('#pinDialog')?.open ? $('#pinDialog') : $('#tvPicker')?.open ? $('#tvPicker') : $('#aboutDialog').open ? $('#aboutDialog') : dialog.open ? dialog : $('#editDialog').open ? $('#editDialog') : app; const els = Array.from(root.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea,select,a[href]')).filter(x => x.getClientRects().length && x.tabIndex >= 0 && !x.closest('[hidden],[inert]') && getComputedStyle(x).visibility === 'visible'); const cur = document.activeElement;
    // In settings, a vertical form is traversed in reading order rather than jumping columns.
    if(tvMode && page==='settings' && root===app && ['ArrowUp','ArrowDown'].includes(key)){
        // Explicit field-to-action navigation for the M3U editor, independent of panel geometry.
        const pair=key==='ArrowDown'&&cur?.id==='m3uText'?'[data-action="pasteM3u"]':key==='ArrowUp'&&cur?.dataset?.action==='pasteM3u'?'#m3uText':key==='ArrowDown'&&cur?.id==='sourceRemember'?'#sourceForm button[type="submit"]':null;
        const target=pair&&root.querySelector(pair);
        if(target&&els.includes(target)){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest'});return;}

        const scope=cur?.closest('form')||cur?.closest('.panel');
        const local=scope?els.filter(x=>scope.contains(x)):[];
        const i=local.indexOf(cur), step=key==='ArrowDown'?1:-1;
        const next=i>=0?local[i+step]:null;
        if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'});return;}
        const panel=cur?.closest('.panel'), inside=panel?els.filter(x=>panel.contains(x)):[];
        const j=inside.indexOf(cur), nextPanel=j>=0?inside[j+step]:null;
        if(nextPanel){nextPanel.focus({preventScroll:true});nextPanel.scrollIntoView({block:'nearest',inline:'nearest'});return;}
    }
    if (!els.includes(cur)) {
    els[0]?.focus();
    return;
} const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best, score = Infinity; for (const x of els) {
    if (x === cur)
        continue;
    const b = x.getBoundingClientRect(), dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy;
    const main = key === 'ArrowLeft' ? -dx : key === 'ArrowRight' ? dx : key === 'ArrowUp' ? -dy : dy, side = Math.abs(key === 'ArrowLeft' || key === 'ArrowRight' ? dy : dx);
    if (main <= 5)
        continue;
    const s = main + side * 3 + side * side / (main + 1);
    if (s < score) {
        score = s;
        best = x;
    }
} if (best) {
    best.focus({ preventScroll: true });
    best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
} }
window.zapBack = () => { if($('#browserAddDialog')?.open)$('#browserAddDialog').close();else if($('#desktopPairDialog')?.open)$('#desktopPairDialog').close();else if($('#castConfirmDialog')?.open)$('#castConfirmDialog').close();else if($('#enhancementDialog')?.open)$('#enhancementDialog').close();else if($('#signalDialog')?.open)$('#signalDialog').close();else if($('#moreNavigation')?.open)$('#moreNavigation').close();else if($('#webChannelsDialog')?.open)$('#webChannelsDialog').close();else if($('#pinDialog')?.open)$('#pinDialog').close();else if($('#tvPicker')?.open)$('#tvPicker').close();else if ($('#aboutDialog').open) $('#aboutDialog').close();
else if (dialog.open){if(playerFullscreen)leavePlayerFullscreen();else closeWebPlayer();}
else if ($('#editDialog').open)
    $('#editDialog').close();
else if (page !== (tvMode?'live':'home'))
    nav(tvMode?'live':'home');
else
    return false; return true; };
document.addEventListener('keydown', ev => { if(tvMode&&['Enter',' ','Select'].includes(ev.key)&&document.activeElement?.tagName==='SELECT'){ev.preventDefault();openTvPicker(document.activeElement);return;}if (ev.key === 'Escape' || ev.key === 'BrowserBack' || ev.key === 'GoBack') {
    if (window.zapBack())
        ev.preventDefault();
    return;
} if (!$('#enhancementDialog')?.open && !$('#signalDialog')?.open && !$('#aboutDialog').open && !$('#webChannelsDialog')?.open && dialog.open && ['PageUp', 'PageDown', 'ChannelUp', 'ChannelDown'].includes(ev.key)) {
    ev.preventDefault();
    zap(['PageUp', 'ChannelUp'].includes(ev.key) ? -1 : 1);
    return;
} if(!ev.key.startsWith('Arrow'))return;if(tvMode&&pickerDirection(ev.key)){ev.preventDefault();return;}const tag=document.activeElement?.tagName;const textField=/INPUT|TEXTAREA/.test(tag||'');if(tag==='VIDEO'||(!tvMode&&/INPUT|TEXTAREA|SELECT/.test(tag||''))||(tvMode&&textField&&['ArrowLeft','ArrowRight'].includes(ev.key)&&document.activeElement?.type!=='checkbox'))return;ev.preventDefault();moveFocus(ev.key); });
app.addEventListener('error', ev => { if (ev.target.tagName === 'IMG' && ev.target.closest('.tilelogo')) {
    const logo=ev.target.parentElement;const name=logo.closest('.tile')?.querySelector('.tiletitle')?.textContent||'TV';logo.textContent=name.split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
} }, true);
desktop?.onCommand?.(command => { if (['home', 'settings', 'search'].includes(command)) { if (dialog.open) closeWebPlayer(); nav(command); } });
performance.mark?.('zapnoria:render-start');
render();
requestAnimationFrame(()=>requestAnimationFrame(()=>{performance.mark?.('zapnoria:ui-ready');performance.measure?.('zapnoria:first-render','zapnoria:render-start','zapnoria:ui-ready');document.documentElement.dataset.ready='true';const splash=$('#startup');if(splash){splash.classList.add('startup-exit');setTimeout(()=>splash.remove(),180);}native?.uiReady?.();}));
// Do not rewrite an existing encrypted library during the critical first paint.
if(!savedDevice&&!deviceReadFailed){const saveInitial=()=>persist();if(window.requestIdleCallback)requestIdleCallback(saveInitial,{timeout:1500});else setTimeout(saveInitial,50);}
if(tvMode)requestAnimationFrame(()=>($('.main .tile, .main .primary')||$('.navbtn.active'))?.focus());
if (new URLSearchParams(location.search).get('showcase') === '1') startShowcase();
else if (new URLSearchParams(location.search).get('demo') === '1') startDemo();
// Saved guide URLs are never auto-fetched; user refreshes on demand.
function savePrefs() { try {
    localStorage.setItem('zapnoria-prefs', JSON.stringify(prefs));
}
catch { } }
function chime(kind) { if (!prefs.sound)
    return; try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC)
        return;
    audioCtx ||= new AC();
    if (audioCtx.state === 'suspended')
        audioCtx.resume().catch(() => { });
    const now = audioCtx.currentTime;
    const notes = kind === 'play' ? [392, 587, 784] : kind === 'nav' ? [440] : [330];
    notes.forEach((f, i) => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = now + i * .045; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + .13); });
}
catch { } }
function checkTransport(url) { if (!C.allowed(url, undefined, ['http:', 'https:']))
    throw Error(t("Invalid HTTP(S) URL")); if (/^http:/i.test(url) && !confirm(t("This server uses unencrypted HTTP. Your credentials may be exposed on the network. Continue?")))
    throw Error(t("Connection canceled")); }
function authPanel() { return `<div class="panel authpanel"><small class="eyebrow">CONNECT / 01</small><h2>${I('globe')}${t(" IPTV subscription</h2><p>Credentials from your provider (Xtream compatible). No Zapnoria registration.</p><form id=\"xtreamForm\" autocomplete=\"off\"><label for=\"xcName\">Connection name</label><input id=\"xcName\" placeholder=\"My subscription\"><label for=\"xcServer\">Server and port</label><input id=\"xcServer\" type=\"url\" required placeholder=\"https://server.example:443\"><label for=\"xcUser\">Username</label><input id=\"xcUser\" required autocomplete=\"off\" placeholder=\"Your username\"><label for=\"xcPass\">Password</label><input id=\"xcPass\" type=\"password\" autocomplete=\"off\" required placeholder=\"••••••••\"><label for=\"xcOutput\">Live format</label><select id=\"xcOutput\"><option value=\"m3u8\">HLS · M3U8</option><option value=\"ts\">MPEG-TS · Android</option></select><label class=\"checkline\"><input type=\"checkbox\" id=\"xcMovies\" checked> Also import movies if available</label><p class=\"privacyline\">Private session: credentials and channels are not exported in plain text and are cleared on restart.</p><button class=\"primary\" type=\"submit\">")}${I('arrow')}${t(" Connect my subscription</button></form></div><div class=\"panel\"><small>CONNECT / 02</small><h2>")}${I('globe')}${t(" Playlist HTTP Basic</h2><p>For a playlist protected by an Authorization header. Playback of streams that also require this header is not supported yet.</p><form id=\"basicForm\" autocomplete=\"off\"><label for=\"basicUrl\">Playlist URL</label><input id=\"basicUrl\" type=\"password\" autocomplete=\"off\" required placeholder=\"https://…\"><label for=\"basicUser\">Username</label><input id=\"basicUser\" required autocomplete=\"off\"><label for=\"basicPass\">Password</label><input id=\"basicPass\" type=\"password\" required autocomplete=\"off\"><button class=\"primary\" type=\"submit\">Import in private session</button></form></div>")}`; }
function languagePanel() { const langs=[['en','English'],['fr','Français'],['de','Deutsch'],['es','Español'],['pt','Português'],['it','Italiano'],['ar','عربي'],['zh','中文'],['hi','हिन्दी'],['ja','日本語'],['ru','Русский']]; return section(t('LANGUAGE'), t('Interface language'), `<div class="panel"><div class="actions language-grid">${langs.map(([code,label])=>btn(label,'language','','secondary',`data-lang="${code}" aria-pressed="${ZI18n.language()===code}"`)).join('')}</div><p>${e(t('English and French are the primary translations. Other languages currently translate core controls; English fallback applies.'))}</p></div>`); }
function appearancePanel() { return section('DESIGN LAB', t("Personalize your experience"), `<div class="panel"><div class="themegrid">${[['aurora', 'Aurora', '#72f5d9'], ['violet', 'Nebula', '#c9a6ff'], ['oled', 'Pure OLED', '#e0e8ff'], ['amber', 'Solar', '#ffd08c']].map(([id, n, col]) => `<button class="themechoice ${prefs.theme === id ? 'selected' : ''}" data-action="theme" data-theme="${id}" style="--swatch:${col}"><span></span>${n}</button>`).join('')}</div><div class="actions">${btn(prefs.sound ? t("Disable sound") : t("Enable sound"), 'sound', 'music')}${btn(prefs.layout === 'grid' ? t("List view") : t("Grid view"), 'layout', 'layers')}${btn(demoMode ? t("Exit demo") : t("Interactive preview"), demoMode ? 'exitDemo' : 'demo', 'play')}${t("</div><p>Animations respect system reduced-motion preferences. Local synthesized sounds, disabled by default.</p></div>")}`); }
async function connectXtream(info, existing = '') {
    if (demoMode)
        exitDemo(false);
    let u;
    try {
        u = C.xtreamUrls(info.server, info.user, info.password, info.output);
    }
    catch {
        throw Error(t("Invalid server address, username or password"));
    }
    ;
    checkTransport(u.base);
    const id = existing || C.hash(u.base + '|' + info.user + '|xtream');
    let channels = [], moviesUnavailable = false, account;
    try {
        account = JSON.parse(await fetchText(u.api));
    }
    catch (err) {
        if (/^HTTP (401|403)$/.test(err.message))
            throw Error(t("Credentials rejected"));
        const text = await fetchText(u.m3u);
        addM3u(text, info.name, u.m3u, id, false, 'xtream');
        xtreamSessions.set(id, info);
        cfg.epgUrl = u.epg;
        privateEpg = true;
        render();
        toast(t("Xtream playlist imported · catalog API unavailable"));
        return;
    }
    if (String(account?.user_info?.auth) !== '1')
        throw Error(t("Credentials rejected by provider"));
    if (account.user_info.status && String(account.user_info.status).toLowerCase() !== 'active')
        throw Error(t("Subscription is not active"));
    const get = async (a) => JSON.parse(await fetchText(u.action(a)));
    try {
        const [rows, groups] = await Promise.all([get('get_live_streams'), get('get_live_categories').catch(() => [])]);
        channels = C.xtreamChannels(rows, groups, u, id, 'live', info.output);
    }
    catch {
        const text = await fetchText(u.m3u);
        addM3u(text, info.name, u.m3u, id, false, 'xtream');
        xtreamSessions.set(id, info);
        cfg.epgUrl = u.epg;
        privateEpg = true;
        render();
        toast(t("Xtream playlist imported · API catalog unavailable"));
        return;
    }
    if (info.movies) {
        try {
            const [rows, groups] = await Promise.all([get('get_vod_streams'), get('get_vod_categories').catch(() => [])]);
            channels.push(...C.xtreamChannels(rows, groups, u, id, 'movie'));
        }
        catch {
            moviesUnavailable = true;
        }
    }
    if (!channels.length)
        throw Error(t("No content available for this subscription"));
    privateSources.add(id);
    xtreamSessions.set(id, info);
    cfg.channels = [...cfg.channels.filter(c => c.source !== id), ...channels].slice(0, 20000);
    cfg.sources = [...cfg.sources.filter(s => s.id !== id), { id, name: info.name, url: u.m3u, type: 'xtream' }];
    cfg.epgUrl = u.epg;
    privateEpg = true;
    cfg = C.cleanConfig(cfg);
    epg = new Map();
    persist();
    render();
    toast(channels.length + t(" items imported") + (moviesUnavailable ? t(" · movie catalog unavailable") : ''));
}
function startDemo() { if (demoMode)
    return; realConfig = cfg; realEpg = epg; demoMode = true; cfg = blank(); epg = new Map(); const names = [['AURA ONE', t("General"), t("The evening show")], ['VELOCITY', t("Sports"), t("World champions")], ['NOVA CINÉ', t("Cinema"), t("Beyond the stars")], ['PULSE', t("Music"), 'Live Sessions'], ['WORLD 360', t("News"), t("The world in perspective")], ['TERRA', t("Documentaries"), t("Ocean planet")], ['STUDIO 8', 'Culture', t("Design of tomorrow")], ['LUMEN', t("Entertainment"), t("Night of ideas")], ['MOTION', t("Sports"), 'Arena Live'], ['KIDS ORBIT', t("Kids"), t("Little explorers")], ['SPECTRA', t("Cinema"), 'Horizons'], ['ATLAS', t("Documentaries"), t("Unknown lands")]]; const now = Date.now(); cfg.channels = names.map(([name, group, title], i) => { const id = 'demo' + i; epg.set(id, [{ start: now - 1200000, stop: now + 2400000 + i * 200000, title }, { start: now + 2400000 + i * 200000, stop: now + 6000000, title: t("Next program (demo)") }]); return { id, name, group, tvgId: id, logo: '', source: 'demo', url: 'https://example.invalid/demo/' + i, kind: 'auto', media: i === 10 ? 'movie' : 'live' }; }); cfg.favorites = ['demo0', 'demo2']; nav('home'); toast(t("Interactive preview: fictional channels and programs")); }
function exitDemo(go = true) { if (!demoMode)
    return; demoMode = false; showcaseMode = false; cfg = realConfig; epg = realEpg; realConfig = null; realEpg = null; if (go)
    nav('home'); }
function vaultPanel() { let has = false; try {
    has = !!localStorage.getItem('zapnoria-vault');
}
catch { } return section('PRIVACY / VAULT', t("Private vault"), `<div class="panel vaultpanel"><h2>${I('layers')}${t(" Your credentials, under lock</h2><p>Save private subscriptions and transfer them to another installation using an AES-GCM encrypted vault. The passphrase is never stored. Backups are manual.</p><label for=\"vaultPass\">Passphrase (at least 12 characters)</label><input id=\"vaultPass\" type=\"password\" autocomplete=\"off\" placeholder=\"Your passphrase\"><div class=\"actions\">")}${btn(t("Save vault"), 'vaultSave', 'star', 'primary')}${btn(t("Export encrypted"), 'vaultExport', 'download')}${has ? btn(t("Unlock"), 'vaultUnlock', 'play') : ''}${has ? btn(t("Delete vault"), 'vaultDelete', '', 'danger') : ''}${t("</div><label for=\"vaultFile\">Restore an encrypted vault (JSON file)</label><input id=\"vaultFile\" type=\"file\" accept=\".json\"><p>Warning: losing the passphrase means losing access to the vault. Do not reuse your IPTV password.</p></div>")}`); }
async function saveVault(exportFile) { if (demoMode)
    throw Error(t("Exit demo before saving")); const pass = $('#vaultPass').value; const vault = await C.sealVault({ cfg, privateSources: [...privateSources], privateEpg, xtream: [...xtreamSessions], basic: [...basicAuth] }, pass); const txt = JSON.stringify(vault); if (exportFile) {
    if (native?.saveConfigFile){native.saveConfigFile(txt,'zapnoria-vault.json');return;}if (native?.shareText) {
        native.shareText(txt);
        toast(t("Encrypted vault share requested"));
        return;
    }
    const url = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapnoria-vault.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
else {
    try {
        localStorage.setItem('zapnoria-vault', txt);
    }
    catch {
        throw Error(t("Vault too large for this device: use Export encrypted"));
    }
} render(); toast(exportFile ? t("Encrypted vault exported") : t("Encrypted vault saved")); }
async function unlockVault() { let txt; try {
    txt = localStorage.getItem('zapnoria-vault');
}
catch { } if (!txt)
    throw Error(t("No local vault")); await restoreVault(await C.openVault(JSON.parse(txt), $('#vaultPass').value)); }
async function restoreVault(payload) { if (!payload?.cfg)
    throw Error(t("Incomplete vault")); const next = C.cleanConfig(payload.cfg), ids = new Set([...next.sources.map(s => s.id), ...next.channels.map(c => c.source)]); if (!confirm(t("Restore this vault and replace the active configuration?")))
    return; if (demoMode)
    exitDemo(false); cfg = next; rememberedM3u.clear();privateSources = ids; privateEpg = !!next.epgUrl; const pairs = (x) => Array.isArray(x) ? x.filter(p => Array.isArray(p) && p.length === 2 && privateSources.has(p[0])) : []; xtreamSessions = new Map(pairs(payload.xtream).filter(p => p[1] && typeof p[1].server === 'string' && typeof p[1].user === 'string' && typeof p[1].password === 'string')); basicAuth = new Map(pairs(payload.basic).filter(p => typeof p[1] === 'string' && /^Basic [A-Za-z0-9+/=]+$/.test(p[1]))); epg = new Map(); persist(); nav('home'); toast(t("Vault unlocked")); }

function mediaPage(){return head('MEDIA',t('Local media'),t('Open a video or audio file stored on this device.'))+`<div class="panel">${native?.openMedia?btn(t('Browse files'),'nativeMedia','film','primary','data-autofocus'):`<label class="secondary file-action">${e(t('Open video file'))}<input id="localVideoFile" type="file" accept="video/*,audio/*,.mkv,.webm,.mp4"></label>`}<p>${e(t('Media stays on this device. Supported formats depend on the player and device.'))}</p></div><div class="panel"><h2>${e(t('Direct media address'))}</h2><form id="mediaAddressForm"><label for="mediaAddress">${e(t('Media URL'))}</label><input id="mediaAddress" type="password" autocomplete="off" required placeholder="https://…"><button class="primary" type="submit">${e(t('Play'))}</button></form><p>${e(t('HTTP(S) and native RTSP. Shared network folders require a compatible system file provider.'))}</p></div>`}
function quickActions(){return `<div class="nova-actions"><div><small>01 / PLAY</small><h3>${e(t('Play real demo'))}</h3><p>${e(t('Original sample videos. No subscription or external TV streams.'))}</p>${btn(t('Play real demo'),'showcase','play','primary')}</div><div><small>02 / DISCOVER</small><h3>${e(t('Source discovery'))}</h3><p>${e(t('Swiss playlists and optional country guides.'))}</p>${btn(t('Configure my sources'),'settings','plus')}</div><div><small>03 / MEDIA</small><h3>${e(t('Open video file'))}</h3><p>${e(t('Play a compatible local video without uploading it.'))}</p><label class="secondary file-action">${e(t('Open video file'))}<input id="localVideoFile" type="file" accept="video/*,audio/*,.mkv,.webm,.mp4"></label></div></div>`}
function discoveryPanel(){let regions;try{regions=new Intl.DisplayNames([ZI18n.language()],{type:'region'})}catch{};const region=c=>c==='US2'?'US — Cable & satellite':c==='US_SPORTS'?'US — Sports teams':regions?.of(c)||c;return `<div class="panel discovery"><div class="discovery-top"><span class="discovery-glyph">✦</span><div><small>SWITZERLAND / EPG DIRECTORY</small><h2>${e(t('Source discovery'))}</h2></div></div><p>${e(t('Choose a source you are authorized to use. Nothing is loaded automatically.'))}</p><label for="swissPreset">${e(t('Swiss playlist directory'))}</label><select id="swissPreset"><option value="">${e(t('Choose a playlist…'))}</option>${ZSources.ch.map((x,i)=>`<option value="${i}">${e(x[0])}</option>`).join('')}</select><p id="presetInfo">${e(t('Provider networks, rights, multicast, codecs and Web CORS restrictions may apply.'))}</p><a href="https://github.com/iptv-ch/iptv-ch.github.io" target="_blank" rel="noopener noreferrer">${e(t('Upstream Swiss catalog'))} ↗</a><hr><label for="guidePreset">${e(t('Country guide (XMLTV GZIP)'))}</label><select id="guidePreset"><option value="">${e(t('Choose a country…'))}</option>${ZSources.epg.map(c=>`<option value="${c}">${e(region(c))} (${c})</option>`).join('')}</select><p id="guideHint">${e(t('One country at a time. Guide is downloaded only after clicking Load guide.'))}</p><a href="https://ge.m3uiptv.com/epg-tv-xml/" target="_blank" rel="noopener noreferrer">${e(t('Upstream guide directory'))} ↗</a><hr><p>${e(t('Optional public HLS test from Mux. This is a test video, not a TV channel. Network availability may vary.'))}</p>${btn(t('Public HLS test'),'publicHls','play')}</div>`}
function aioSignature(){return `<svg class="aio-signature" viewBox="0 0 250 162" fill="currentColor" aria-hidden="true" focusable="false"><g transform="translate(0 162) scale(.1 -.1)"><path d="M1648 1600 c-109 -19 -274 -96 -297 -137 -8 -16 -5 -110 5 -161 5 -23 6 -23 52 15 103 84 211 123 342 123 156 0 274 -51 390 -169 99 -100 160 -215 185 -351 23 -125 8 -269 -37 -375 -108 -248 -369 -403 -621 -367 -96 14 -219 69 -282 127 -35 33 -40 35 -47 18 -4 -10 -4 -56 -1 -103 4 -70 9 -88 27 -103 73 -61 257 -117 386 -117 158 0 354 80 478 195 68 62 165 200 206 290 84 186 90 421 14 615 -88 229 -254 392 -478 471 -87 31 -238 45 -322 29z"/><path d="M617 1558 c-54 -150 -148 -392 -222 -568 -12 -30 -42 -104 -65 -165 -24 -60 -51 -129 -61 -152 -11 -24 -19 -48 -19 -54 0 -10 -26 -77 -61 -156 -11 -24 -19 -46 -19 -50 0 -5 -17 -51 -39 -103 -97 -237 -119 -301 -107 -306 7 -3 48 -4 91 -2 l79 3 8 38 c4 21 15 48 23 60 8 12 15 28 15 37 0 8 7 29 16 45 9 17 31 70 51 120 19 50 38 95 42 100 4 6 20 43 36 83 l28 72 252 0 c190 0 255 3 263 12 5 7 18 39 28 71 16 51 16 65 6 120 -22 105 -52 206 -104 347 -28 74 -68 185 -90 245 -21 61 -45 124 -52 140 -8 17 -17 47 -20 68 -6 32 -10 37 -35 37 -25 0 -31 -6 -44 -42z m55 -431 c9 -18 28 -64 43 -102 14 -39 44 -115 66 -170 21 -55 39 -103 39 -107 0 -5 -79 -8 -176 -8 -171 0 -175 1 -170 20 3 11 9 30 12 43 15 57 149 357 159 357 6 0 18 -15 27 -33z"/><path d="M1061 800 l1 -800 78 0 c72 0 78 2 84 22 3 13 6 373 6 801 l0 777 -85 0 -85 0 1 -800z"/><path d="M1723 900 c-44 -18 -66 -51 -71 -104 -5 -63 20 -100 78 -117 34 -10 46 -9 78 5 44 20 82 71 82 110 0 38 -36 95 -67 107 -30 11 -71 11 -100 -1z"/></g></svg>`}
function signatureFooter(){return `<footer class="signature-footer"><small>ZAPNORIA · 0.1.3 · OPEN SOURCE</small><button type="button" class="about-link" data-action="about">${aioSignature()}</button></footer>`}
function openAbout(){const d=$('#aboutDialog');if(d.open)return;d.innerHTML=`<div class="credits-watermark" aria-hidden="true">${aioSignature()}</div><header class="credits-head"><div><small>ZAPNORIA · 0.1.3</small><h2 id="aboutTitle">${e(t('About Zapnoria'))}</h2></div><button type="button" id="closeAbout" class="iconbtn" aria-label="${e(t('Close'))}">×</button></header><div class="credits-body"><p>${e(t('AIO · AI-assisted design and software engineering in Switzerland. Human-directed open-source development.'))}</p><a class="creator-link" href="https://aio.sdev.ch" target="_blank" rel="noopener noreferrer">${aioSignature()} AIO · aio.sdev.ch ↗</a><h3>${e(t('Technology'))}</h3><p>HTML · CSS · JavaScript · Electron · NSIS · Android Media3 · HLS.js · XMLTV · Web Crypto</p><h3>${e(t('Resources and acknowledgements'))}</h3><p><a href="https://github.com/iptv-ch/iptv-ch.github.io" target="_blank" rel="noopener noreferrer">IPTV-CH / WebTV</a> · <a href="https://ge.m3uiptv.com/epg-tv-xml/" target="_blank" rel="noopener noreferrer">XMLTV directory</a> · <a href="https://test-streams.mux.dev/" target="_blank" rel="noopener noreferrer">Mux HLS test</a></p><p>${e(t('Thanks to GitHub for hosting the source code, builds and website, and to the open-source communities behind these tools.'))}</p><p>${e(t('External catalogs are optional; rights, subscriptions and network restrictions apply. No provider affiliation is claimed.'))}</p><a href="https://github.com/sdev-ch/zapnoria" target="_blank" rel="noopener noreferrer">GitHub · Apache-2.0 ↗</a></div>`;const origin=document.activeElement;d.showModal();d.addEventListener("close",()=>{if(origin?.isConnected)origin.focus({preventScroll:true});},{once:true});$('#closeAbout').onclick=()=>d.close();$('#closeAbout').focus();}
async function loadGuideFile(file){const next=await ZGuide.parse(file,visible());epg=next;render();toast(t('TV guide loaded'));}
async function loadGuide(url){if(!visible().length)throw Error(t('Import channels before loading a guide'));const u=C.allowed(url,undefined,['http:','https:']);if(!u)throw Error(t('Invalid HTTP(S) URL'));if(/\.gz(?:$|[?#])/i.test(u)){if(location.protocol==='https:'&&u.startsWith('http:'))throw Error(t('HTTP blocked on HTTPS. Use Android or an HTTPS source.'));const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),60000);try{const r=await fetch(u,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('HTTP '+r.status);await loadGuideFile(await ZGuide.boundedBlob(r));}finally{clearTimeout(timer)}}else{const txt=await fetchText(u);await loadGuideFile(new Blob([txt]))}}
function startShowcase(external=false){if(demoMode)exitDemo(false);if(!/^(https?:|zapnoria:)$/.test(location.protocol)&&!external){toast(t('Open the hosted Web player for real demo media.'));return;}realConfig=cfg;realEpg=epg;demoMode=true;showcaseMode=true;cfg=blank();epg=new Map();const clips=external?[['Big Buck Bunny — Mux HLS test',ZSources.publicHls,'hls']]:[['Aurora — Original visual loop',new URL('demo/aurora.webm',location.href).href,'auto'],['Horizon — Original visual loop',new URL('demo/horizon.webm',location.href).href,'auto'],['Aurora — Replay view',new URL('demo/aurora.webm',location.href).href,'auto'],['Horizon — Replay view',new URL('demo/horizon.webm',location.href).href,'auto']];cfg.channels=clips.map(([name,url,kind],i)=>({id:'showcase'+i,name,url,kind,group:'Media showcase',media:'live',source:'showcase',logo:'',tvgId:''}));nav('home');toast(t('Real media showcase — press Watch now'));}
function openLocalVideo(file){if(!file||dialog.open)return;resetWall();if(localVideoUrl)URL.revokeObjectURL(localVideoUrl);localVideoUrl=URL.createObjectURL(file);playing=[{id:'local',name:file.name,url:localVideoUrl,group:'Local media',kind:'auto'}];pi=0;activeBefore=document.activeElement;dialog.showModal();tune();}

/* Device-specific settings navigation. Keep inactive forms mounted so changing tabs does not erase input. */
function mediaOptions(selected,auto=true){return (auto?['auto','live','radio','movie']:['live','radio','movie']).map(k=>'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+e(t(({auto:'Automatic',live:'TV',radio:'Radio',movie:'Movies'})[k]))+'</option>').join('');}
function mediaAddress(raw){const url=C.allowed(String(raw||'').trim(),undefined,native?['http:','https:','rtsp:']:['http:','https:']);if(!url)throw Error(t('Unsupported media address'));if(/^http:/i.test(url))checkTransport(url);return url;}
function playMediaAddress(raw){const url=mediaAddress(raw),row={id:'temporary-media',name:t('Media'),url,group:t('Local media'),kind:/\.m3u8(?:$|[?#])/i.test(url)?'hls':/\.mpd(?:$|[?#])/i.test(url)?'dash':'auto',media:'movie'};if(native?.play){native.play(JSON.stringify([row]),0);return;}resetWall();playing=[row];pi=0;previousWebChannel=-1;activeBefore=document.activeElement;dialog.showModal();tune();}
function applySettingsTabs(){
 const main=$('.main'),grid=main.querySelector('.settingsgrid');if(!grid)return;
 const groupsByTab={sources:[],accounts:[],guide:[],appearance:[],security:[],channels:[],transfer:[]};
 const src=$('#sourceForm')?.closest('.panel'),disc=grid.querySelector('.discovery'),gp=$('#epgForm')?.closest('.panel');
 if(disc){const label=disc.querySelector('label[for="guidePreset"]'),select=disc.querySelector('#guidePreset'),hint=disc.querySelector('#guideHint');if(label&&select&&hint&&gp){const link=hint.nextElementSibling;const box=document.createElement('div');box.className='guide-picker';for(const el of [label,select,hint,link])if(el)box.append(el);gp.insertBefore(box,gp.querySelector('form'));}groupsByTab.sources.push(disc);}
 if(src){const form=src.querySelector('#sourceForm');const category=document.createElement('div');category.innerHTML='<label for="sourceMediaKind">'+e(t('Library type'))+'</label><select id="sourceMediaKind">'+mediaOptions('auto')+'</select>';form.prepend(category);groupsByTab.sources.push(src);}
 const direct=document.createElement('div');direct.className='panel';direct.innerHTML='<h2>'+e(t('Direct media address'))+'</h2><p>'+e(t('Add an authorized video, radio or TV stream by URL.'))+'</p><form id="directSourceForm"><label for="directMediaKind">'+e(t('Library type'))+'</label><select id="directMediaKind">'+mediaOptions('movie',false)+'</select><label for="directName">'+e(t('Name'))+'</label><input id="directName" maxlength="80"><label for="directUrl">'+e(t('Media URL'))+'</label><input id="directUrl" type="password" required autocomplete="off" placeholder="https://…"><label class="checkline"><input id="directRemember" type="checkbox" '+(native?'checked':'')+'>'+e(t('Remember on this device'))+'</label><button class="primary" type="submit">'+e(t('Add media'))+'</button></form>';groupsByTab.sources.push(direct);
 if(disc){const radio=document.createElement('div');radio.innerHTML='<label for="radioPreset">'+e(t('Radio playlists'))+'</label><select id="radioPreset"><option value="">'+e(t('Choose a playlist…'))+'</option><option value="https://iptv-ch.github.io/ipradioch.m3u">'+e(t('Swiss radio'))+'</option></select>';disc.append(radio);const list=disc.querySelector('#swissPreset');if(list){for(const option of [...list.options])if(/radio/i.test(option.textContent))option.remove();}}
 for(const panel of [...grid.querySelectorAll(':scope > .panel')])if(panel!==src&&panel!==disc&&panel!==gp)groupsByTab.accounts.push(panel);
 if(gp){const hr=gp.querySelector('hr');if(hr){const transfer=document.createElement('div');transfer.className='panel';while(hr.nextSibling)transfer.append(hr.nextSibling);hr.remove();groupsByTab.transfer.push(transfer);}groupsByTab.guide.push(gp);}
 for(const sec of [...main.querySelectorAll(':scope > .section')]){if(sec===grid)continue;
  if(sec.querySelector('.language-grid,.themegrid'))groupsByTab.appearance.push(sec);
  else if(sec.querySelector('.vaultpanel'))groupsByTab.security.push(sec);
  else if(sec.querySelector('#manageSearch'))groupsByTab.channels.push(sec);
  else groupsByTab.sources.push(sec);
 }
 const controls=document.createElement('div');controls.className='panel';controls.innerHTML='<h2>'+e(t('Settings lock'))+'</h2><p>'+e(t('Protect configuration changes with a six-digit PIN. This is a local parental guard, not a system security boundary.'))+'</p><div class="actions">'+(pinRecord?btn(t('Change PIN'),'pinSet')+btn(t('Disable PIN'),'pinDisable')+btn(t('Lock now'),'pinLock'):btn(t('Set PIN'),'pinSet','settings','primary'))+'</div>'+(native?.saveLibrary?'<label class="checkline"><input id="rememberPrivate" type="checkbox" '+(rememberPrivate?'checked':'')+'>'+e(t('Save private subscriptions encrypted on this Android device'))+'</label><p>'+e(t('Playlists marked Save are kept encrypted. Xtream and Basic credentials stay in memory unless you enable this option.'))+'</p>':'<p>'+e(t('Public playlists are saved automatically. For private subscriptions, use the encrypted vault below.'))+'</p>');
 groupsByTab.security.unshift(controls);if(tvMode&&native?.remotePairing||desktop?.pairRemote){const remote=document.createElement('div');remote.className='panel';remote.innerHTML='<h2>'+e(t('Zapnoria Remote'))+'</h2><p>'+e(t('Use your phone as a remote on the same Wi-Fi network. Enable or revoke the session on this TV.'))+'</p>'+btn(t('Pair remote'),'remotePair','tv','primary');groupsByTab.security.push(remote);}
 const tabs=document.createElement('div');tabs.className='settings-tabs';tabs.setAttribute('role','tablist');
 const labels={sources:'Sources',accounts:'Subscriptions',guide:'TV guide',appearance:'Appearance',security:'Security',channels:'Manage channels',transfer:'Transfer'};
 const tabIcons={sources:'layers',accounts:'globe',guide:'guide',appearance:'settings',security:'lock',channels:'tv',transfer:'arrow'};tabs.innerHTML=Object.entries(labels).map(([id,label])=>btn(t(label),'settingsTab',tabIcons[id],'settings-tab','id="settings-tab-'+id+'" data-tab="'+id+'" role="tab" aria-controls="settings-'+id+'"')).join('');
 const wrap=document.createElement('div');wrap.className='settings-pages';
 for(const [id,els] of Object.entries(groupsByTab)){const panel=document.createElement('section');panel.id='settings-'+id;panel.dataset.settingsPage=id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','settings-tab-'+id);for(const el of els)panel.append(el);wrap.append(panel);}
 const workspace=document.createElement('div');workspace.className='settings-workspace';workspace.append(tabs,wrap);grid.replaceWith(workspace);activateSettingsTab();
}
function activateSettingsTab(){for(const el of app.querySelectorAll('[data-settings-page]')){const active=el.dataset.settingsPage===settingsTab;el.hidden=!active;if(active&&!tvMode&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&el.animate)el.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:150,easing:'cubic-bezier(.2,.8,.2,1)'});}for(const el of app.querySelectorAll('.settings-tab'))el.setAttribute('aria-selected',String(el.dataset.tab===settingsTab));if(!tvMode){const active=app.querySelector('.settings-tab[aria-selected=true]');active?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}}
async function openDesktopPair(){
 const d=ensureDialog('desktopPairDialog');if(d.open)return;d.innerHTML='<h2>'+e(t('Zapnoria Remote'))+'</h2><p>'+e(t('Scan with Remote or paste the pairing code into the extension.'))+'</p><p role="status" id="pairStatus">'+e(t('Connecting to stream…'))+'</p><canvas id="pairCanvas" hidden></canvas><textarea id="pairText" readonly hidden aria-label="Pairing code"></textarea><button id="pairStop" class="secondary">'+e(t('Revoke pairing'))+'</button><button id="pairClose" class="secondary">'+e(t('Close'))+'</button>';
 d.querySelector('#pairStop').onclick=()=>{desktop.stopRemote();desktopPairActive=false;d.close();};d.querySelector('#pairClose').onclick=()=>d.close();d.showModal();try{const r=await desktop.pairRemote();if(!r||!Array.isArray(r.matrix))throw Error('pair');desktopPairActive=true;publishRemoteLibrary();if(!d.open)return;const canvas=d.querySelector('#pairCanvas'),n=r.matrix.length,scale=5;canvas.width=canvas.height=(n+8)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';r.matrix.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);}));canvas.hidden=false;const input=d.querySelector('#pairText');input.hidden=false;input.value=r.payload;d.querySelector('#pairStatus').textContent=t('Pairing code expires in two minutes unless Remote connects.');
 }catch{if(d.open)d.querySelector('#pairStatus').textContent=t('Local network unavailable. Check network and firewall.');}}
function receiveDesktopRemote(cmd){if(demoMode)return;if(cmd&&typeof cmd==='object'&&cmd.library){window.zapBrowserAdd(cmd.library,cmd.url);return;}const modal=[...document.querySelectorAll('dialog[open]')].find(d=>d!==dialog);
 if(typeof cmd==='object'&&cmd?.tune){if(modal||cfg.hidden.includes(cmd.tune))return;const c=channel(cmd.tune);if(!c)return;if(dialog.open){const i=playing.findIndex(x=>x.id===cmd.tune);if(i>=0){changeWebChannel(i);return;}closeWebPlayer();}startPlayer(cmd.tune);return;}
 if(typeof cmd!=='string')return;
 if(cmd==='BACK'){window.zapBack();return;}
 if(['UP','DOWN','LEFT','RIGHT','OK'].includes(cmd)){window.zapRemoteKey({UP:'ArrowUp',DOWN:'ArrowDown',LEFT:'ArrowLeft',RIGHT:'ArrowRight',OK:'Enter'}[cmd]);return;}
 if(modal)return;
 const pages={NAV_TV:'live',NAV_RADIO:'radio',NAV_MEDIA:'media',NAV_GUIDE:'guide',NAV_SETTINGS:'settings',NAV_FAVORITES:'favorites'};
 if(pages[cmd]){if(dialog.open)closeWebPlayer();nav(pages[cmd]);return;}
 if(!dialog.open)return;const v=wallActive?wallSlots[wallActive-1]?.video:video;if(!v)return;
 switch(cmd){case 'CHANNEL_UP':zap(1);break;case 'CHANNEL_DOWN':zap(-1);break;case 'PLAY_PAUSE':if(v.paused)v.play().catch(()=>{});else v.pause();break;case 'MENU':openWebChannels();break;case 'INFO':openSignal();break;case 'SINGLE':setWall(1);break;case 'DUAL':setWall(2);break;case 'QUAD':setWall(4);break;case 'VOL_UP':v.volume=Math.min(1,v.volume+.05);break;case 'VOL_DOWN':v.volume=Math.max(0,v.volume-.05);break;case 'MUTE':$('#mute').click();break;case 'LAST':$('#lastChannelBtn').click();break;case 'LIVE':if(v.seekable.length){try{v.currentTime=Math.max(v.seekable.start(v.seekable.length-1),v.seekable.end(v.seekable.length-1)-2);}catch{}}break;}
}
function receiveDesktopCast(value){if(demoMode||[...document.querySelectorAll('dialog[open]')].some(d=>d!==dialog))return;let u;try{u=new URL(value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.hash)return;}catch{return;}
 const d=ensureDialog('castConfirmDialog');d.replaceChildren();const h=document.createElement('h2'),p=document.createElement('p'),yes=document.createElement('button'),no=document.createElement('button');h.textContent=t('Zapnoria Cast');p.textContent=t('Play authorized media link from')+' '+u.hostname+'?';yes.textContent=t('Play');no.textContent=t('Close');yes.onclick=()=>{d.close();if(dialog.open)closeWebPlayer();if(localVideoUrl){URL.revokeObjectURL(localVideoUrl);localVideoUrl=null;}resetWall();playing=[{id:'cast-session',name:'Zapnoria Cast',url:value,group:'Cast',kind:/\.m3u8$/i.test(u.pathname)?'hls':/\.mpd$/i.test(u.pathname)?'dash':'auto'}];pi=0;dialog.showModal();tune();};no.onclick=()=>d.close();d.append(h,p,yes,no);d.showModal();}
desktop?.onRemote?.(receiveDesktopRemote);desktop?.onCast?.(receiveDesktopCast);
function ensureDialog(id){let d=document.getElementById(id);if(!d){d=document.createElement('dialog');d.id=id;document.body.append(d);}return d;}
async function pinDigest(value,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(value),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt),iterations:210000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits)).map(x=>x.toString(16).padStart(2,'0')).join('');}
function pinPrompt(mode){
 if(!globalThis.crypto?.subtle){toast(t('PIN protection requires a secure local or HTTPS context.'));return;}
 const d=ensureDialog('pinDialog');if(d.open)return;
 const setup=mode==='set',changing=setup&&!!pinRecord,existing=mode!=='set'||changing;
 d.innerHTML='<form id="pinForm"><h2>'+e(t(setup?'Set PIN':mode==='disable'?'Disable PIN':'Unlock settings'))+'</h2><p>'+e(t('Enter six digits.'))+'</p>'+(existing?'<label>'+e(t('Current PIN'))+'<input id="pinOld" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label>':'')+(setup?'<label>'+e(t('New PIN'))+'<input id="pinNew" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label><label>'+e(t('Confirm PIN'))+'<input id="pinConfirm" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label>':'')+'<div class="pin-keys">'+['1','2','3','4','5','6','7','8','9','0','⌫'].map(n=>'<button type="button" data-digit="'+n+'">'+n+'</button>').join('')+'<button type="button" id="pinNext">'+e(t('Next field'))+'</button></div><p id="pinMessage" role="status"></p><div class="actions"><button type="submit" class="primary">'+e(t('Confirm'))+'</button><button id="pinCancel" type="button" class="secondary">'+e(t('Cancel'))+'</button></div></form>';
 let active=d.querySelector('input');const inputs=[...d.querySelectorAll('input')];inputs.forEach(i=>i.onfocus=()=>active=i);d.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>{if(b.dataset.digit==='⌫')active.value=active.value.slice(0,-1);else if(active.value.length<6)active.value+=b.dataset.digit;});d.querySelector('#pinNext').onclick=()=>{active=inputs[(inputs.indexOf(active)+1)%inputs.length];if(tvMode){inputs.forEach(i=>i.classList.toggle('pin-active',i===active));}else active.focus();};d.querySelector('#pinCancel').onclick=()=>d.close();
 d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const submit=d.querySelector('[type=submit]');if(submit.disabled)return;submit.disabled=true;const msg=d.querySelector('#pinMessage');try{if(existing){if(Date.now()<pinRetryAt)throw Error(t('Too many attempts. Try again later.'));const old=d.querySelector('#pinOld').value;if(!/^\d{6}$/.test(old)||await pinDigest(old,pinRecord.salt)!==pinRecord.hash){if(++pinFailures>=3){pinRetryAt=Date.now()+60000;localStorage.setItem('zapnoria-pin-retry',String(pinRetryAt));pinFailures=0;}throw Error(t('Incorrect PIN'));}pinFailures=0;pinRetryAt=0;localStorage.removeItem('zapnoria-pin-retry');}
 if(setup){const value=d.querySelector('#pinNew').value;if(!/^\d{6}$/.test(value)||value!==d.querySelector('#pinConfirm').value)throw Error(t('PINs must match and contain six digits.'));const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));const next={salt,hash:await pinDigest(value,salt)};localStorage.setItem('zapnoria-settings-pin',JSON.stringify(next));pinRecord=next;pinUnlocked=true;d.close();render();}
 else if(mode==='disable'){localStorage.removeItem('zapnoria-settings-pin');pinRecord=null;pinUnlocked=false;d.close();render();}
 else{pinUnlocked=true;d.close();nav('settings');}
 }catch(err){msg.textContent=err.message;}finally{submit.disabled=false;}};
 d.showModal();if(tvMode){active.classList.add('pin-active');d.querySelector('[data-digit]').focus();}else active.focus();
}
function openTvPicker(select){if(!select||select.disabled)return;const d=ensureDialog('tvPicker');if(d.open)return;d.innerHTML='<header class="drawer-heading"><h2>'+e(select.labels?.[0]?.textContent||t('Select an option'))+'</h2><button type="button" class="secondary picker-close">'+e(t('Close'))+'</button></header><div class="tv-picker-list">'+[...select.options].map((o,i)=>'<button type="button" class="picker-choice" data-index="'+i+'" '+(o.disabled?'disabled':'')+' aria-selected="'+(select.selectedIndex===i)+'">'+e(o.textContent)+'</button>').join('')+'</div>';
 const focusOrigin=()=>{if(select.isConnected)select.focus({preventScroll:true});};d.onclose=()=>{const active=document.activeElement;if(!d.open&&(!active||active===document.body||active===d||d.contains(active)))focusOrigin();};d.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{select.selectedIndex=Number(b.dataset.index);select.dispatchEvent(new Event('change',{bubbles:true}));d.close();focusOrigin();});d.querySelector('.picker-close').onclick=()=>d.close();d.showModal();const focused=d.querySelector('[aria-selected=true]:not([disabled])')||d.querySelector('.picker-choice:not([disabled])')||d.querySelector('.picker-close');focused?.focus();focused?.scrollIntoView({block:'nearest'});
}
function pickerDirection(key){const d=$('#tvPicker');if(!d?.open)return false;const choices=[...d.querySelectorAll('.picker-choice:not([disabled])')],close=d.querySelector('.picker-close'),cur=document.activeElement,i=choices.indexOf(cur);if(key==='ArrowLeft'||key==='ArrowRight'){close.focus();return true;}if(key==='ArrowUp'||key==='ArrowDown'){const next=cur===close?(key==='ArrowDown'?choices[0]:choices.at(-1)):choices[i+(key==='ArrowDown'?1:-1)]||close;next?.focus();next?.scrollIntoView({block:'nearest'});return true;}return false;}
window.zapRemoteKey=key=>{const el=document.activeElement;if(key==='Enter'){if(el?.tagName==='SELECT'){openTvPicker(el);return true;}if(el?.matches('button,a[href],input[type=checkbox]')){el.click();return true;}return false;}if(pickerDirection(key))return true;if(el?.matches('textarea,input:not([type=checkbox]):not([type=file])')&&['ArrowLeft','ArrowRight'].includes(key))return false;moveFocus(key);return true;};
if(tvMode){document.addEventListener('mousedown',ev=>{if(ev.target.tagName==='SELECT'){ev.preventDefault();openTvPicker(ev.target);}},true);document.addEventListener('click',ev=>{if(ev.target.tagName==='SELECT'){ev.preventDefault();openTvPicker(ev.target);}},true);}
window.zapTVFocus=()=>{if(tvMode&&!$('#pinDialog')?.open&&!$('#tvPicker')?.open){const last=[...document.querySelectorAll('.main .tile')].find(x=>x.dataset.id===cfg.recent[0]);(last||$('.main .tile,.main .primary')||$('.navbtn.active'))?.focus();}};
window.zapBrowserAdd=(cmd,value)=>{if(demoMode||document.querySelector('dialog[open]'))return;if(pinRecord&&!pinUnlocked){toast(t('Unlock settings before adding media'));return;}let u;try{u=new URL(value);if(!['ADD_TV','ADD_RADIO'].includes(cmd)||u.protocol!=='https:'||u.username||u.password||u.search||u.hash||value.length>4096)return;}catch{return;}if(cfg.channels.some(c=>c.url===u.href)){toast(t('Media already in library'));return;}if(cfg.channels.length>=20000){toast(t('Library full'));return;}const d=ensureDialog('browserAddDialog');d.replaceChildren();const h=document.createElement('h2'),p=document.createElement('p'),name=document.createElement('input'),yes=document.createElement('button'),no=document.createElement('button');h.textContent=t(cmd==='ADD_RADIO'?'Add radio from Browser':'Add TV from Browser');p.textContent=u.hostname;name.value=u.hostname;name.maxLength=100;name.setAttribute('aria-label',t('Name'));yes.textContent=t('Confirm');no.textContent=t('Cancel');no.onclick=()=>d.close();yes.onclick=()=>{if(pinRecord&&!pinUnlocked){d.close();return;}const title=name.value.replace(/[\r\n,]/g,' ').trim()||u.hostname;d.close();try{addM3u('#EXTM3U\n#EXTINF:-1 group-title="Browser",'+title+'\n'+u.href,title,'', '',true,'m3u',cmd==='ADD_RADIO'?'radio':'live');}catch{toast(t('No valid channel URL found'));}};d.append(h,p,name,yes,no);d.showModal();};
window.zapRemoteNav=p=>{if(!['live','radio','media','guide','settings','favorites'].includes(p)||document.querySelector('dialog[open]'))return;nav(p);};
window.zapRemoteTune=id=>{if(demoMode||document.querySelector('dialog[open]'))return;const c=channel(id);if(c&&c.media!=='movie'&&c.media!=='series')startPlayer(id);};
window.zapNativeTuned=id=>{const c=channel(id);if(c&&!demoMode)saveRecent(c);};window.addEventListener('pagehide',()=>{if(recentSaveTimer){clearTimeout(recentSaveTimer);persist();}});

function openMoreNavigation(){const d=ensureDialog('moreNavigation');if(d.open)return;d.innerHTML='<header class="drawer-heading"><h2>'+e(t('More'))+'</h2><button class="iconbtn" id="moreClose" aria-label="'+e(t('Close'))+'">×</button></header><div class="more-links">'+navs.filter(([p])=>!mobilePrimary.includes(p)).map(([p,label,icon])=>'<button class="secondary" data-more-page="'+p+'">'+I(icon)+e(label)+'</button>').join('')+'</div>';d.querySelector('#moreClose').onclick=()=>d.close();d.querySelectorAll('[data-more-page]').forEach(b=>b.onclick=()=>{d.close();nav(b.dataset.morePage);});d.showModal();d.querySelector('[data-more-page]')?.focus();}
function openWebChannels(){
 if(!playing.length)return;const d=ensureDialog('webChannelsDialog');if(d.open)return;
 let start=0,search='',groupFilter='';const groupNames=[...new Set(playing.map(c=>c.group||''))].filter(Boolean).sort();
 d.innerHTML='<header class="drawer-heading"><h2>'+e(t('Channels'))+(wallSlots.length?' · '+e(t('Screen'))+' '+(wallActive+1):'')+'</h2><button type="button" class="iconbtn" id="webDrawerClose" aria-label="'+e(t('Close'))+'">×</button></header><input type="search" id="drawerSearch" aria-label="'+e(t('Search channels'))+'" placeholder="'+e(t('Search channels…'))+'"><label for="drawerGroup">'+e(t('Categories'))+'</label><select id="drawerGroup"><option value="">'+e(t('All'))+'</option>'+groupNames.map(g=>'<option value="'+e(g)+'">'+e(g)+'</option>').join('')+'</select><div id="webDrawerRows"></div><div class="pagination"><button type="button" id="drawerPrev" class="secondary">‹</button><span id="drawerCount"></span><button type="button" id="drawerNext" class="secondary">›</button></div>';
 function rows(){const found=playing.map((c,i)=>({c,i})).filter(({c})=>(!wallSlots.length||wallCompatible(c))&&(!groupFilter||c.group===groupFilter)&&(!search||(c.name+' '+c.group).toLowerCase().includes(search)));start=Math.min(start,Math.max(0,Math.floor((found.length-1)/40)*40));d.querySelector('#webDrawerRows').innerHTML=found.slice(start,start+40).map(({c,i})=>'<button type="button" class="drawer-channel" data-pick="'+i+'" aria-current="'+(i===activeWallIndex()?'true':'false')+'"><span>'+String(i+1).padStart(3,'0')+'</span><span class="drawer-art" aria-hidden="true">'+(c.logo&&/^https:\/\//i.test(c.logo)?'<img src="'+e(c.logo)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'')+'<span>'+e(c.name.slice(0,2).toUpperCase())+'</span></span><strong>'+e(c.name)+'</strong><small>'+e(c.group)+'</small></button>').join('');d.querySelectorAll('.drawer-art img').forEach(img=>{img.addEventListener('error',()=>img.remove(),{once:true});if(img.complete&&!img.naturalWidth)img.remove();});d.querySelector('#drawerCount').textContent=found.length?(start+1)+'–'+Math.min(start+40,found.length)+' / '+found.length:'0';d.querySelector('#drawerPrev').disabled=start===0;d.querySelector('#drawerNext').disabled=start+40>=found.length;d.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{d.close();changeWebChannel(Number(b.dataset.pick));});}
 d.querySelector('#drawerSearch').oninput=ev=>{search=ev.target.value.toLowerCase();start=0;rows();};d.querySelector('#drawerGroup').onchange=ev=>{groupFilter=ev.target.value;start=0;rows();};d.querySelector('#drawerPrev').onclick=()=>{start=Math.max(0,start-40);rows();};d.querySelector('#drawerNext').onclick=()=>{start+=40;rows();};d.querySelector('#webDrawerClose').onclick=()=>d.close();start=Math.floor(activeWallIndex()/40)*40;rows();d.querySelector('#webDrawerClose').innerHTML=I('close');d.showModal();(d.querySelector('[aria-current=true]')||d.querySelector('#webDrawerClose')).focus();
}

/* 0.1.3 PRISM — independent video sessions; secondary streams capped and disposed on close. */
function activeWallIndex(){return wallActive?wallSlots[wallActive-1]?.index??pi:pi;}
function wallCompatible(c){return !!c&&!isRadio(c)&&c.kind!=='dash'&&/^(https?:|zapnoria:)/.test(c.url)&&!(location.protocol==='https:'&&c.url.startsWith('http:'));}
function wallChoices(){return playing.map((c,i)=>i).filter(i=>wallCompatible(playing[i]));}
function updateWallButtons(){const count=wallChoices().length,allowed=!(demoMode&&!showcaseMode)&&!localVideoUrl&&wallCompatible(playing[pi]);for(const b of document.querySelectorAll('[data-wall-count]')){const n=Number(b.dataset.wallCount);b.disabled=n>1&&(!allowed||count<n);b.setAttribute('aria-pressed',String(n===wallSlots.length+1));}$('#wallPrimaryName').textContent=playing[pi]?.name||'';$('#wallPrimaryPick').setAttribute('aria-label',t('Choose channel')+' 1');}
function disposeWallSlot(s){s.generation=(s.generation||0)+1;if(s.hls){s.hls.destroy();s.hls=null;}s.video.pause();s.video.removeAttribute('src');s.video.load();}
function resetWall(){const was=wallSlots.length>0;for(const s of wallSlots){disposeWallSlot(s);s.el.remove();}wallSlots=[];wallActive=0;wallStage.dataset.count='1';if(was)video.muted=wallMuted;$('#wallPrimary').removeAttribute('data-selected');updateWallButtons();}
function loadWallSlot(s,index){disposeWallSlot(s);s.index=index;const c=playing[index],v=s.video,gen=s.generation;s.label.textContent=c?.name||'';s.status.textContent=t('Connecting to stream…');s.button.setAttribute('aria-label',t('Select screen')+' '+s.number+' — '+(c?.name||''));v.loop=showcaseMode&&/\.webm$/i.test(c?.url||'');if(!wallCompatible(c)){s.status.textContent=t('Stream incompatible with this browser');return;}
 const status=msg=>{if(s.generation===gen){s.status.textContent=t(msg);if(wallActive===s.number-1)$('#playerStatus').textContent=s.status.textContent;}};
 const play=()=>{if(s.generation===gen)v.play().catch(()=>status('Press Play.'));};
 v.onplaying=()=>status('Playing');v.onwaiting=()=>status('Buffering…');v.onerror=()=>status('Stream incompatible with this browser');
 const isHls=c.kind==='hls'||/\.m3u8(?:$|[?#])/i.test(c.url);
 if(isHls&&!v.canPlayType('application/vnd.apple.mpegurl')){if(!window.Hls?.isSupported()){status('HLS unavailable');return;}s.hls=new Hls({enableWorker:true,capLevelToPlayerSize:true,maxBufferLength:12,maxMaxBufferLength:20,backBufferLength:0});s.hls.on(Hls.Events.MANIFEST_PARSED,play);s.hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)status('HLS stream unavailable: network, CORS or format.');});s.hls.loadSource(c.url);s.hls.attachMedia(v);}else{v.src=c.url;play();}
}
function applyWallAudio(){const all=[video,...wallSlots.map(s=>s.video)];all.forEach(v=>v.muted=true);if(!wallMuted&&all[wallActive])all[wallActive].muted=false;$('#mute').textContent=wallMuted?t('Unmute'):t('Mute');refreshCommandIcons();}
function syncWallHeader(){const c=playing[activeWallIndex()];if(!c)return;if(desktopPairActive)publishRemoteLibrary();$('#playingName').textContent=c.name;updatePlayerArt(c);$('#playerInfo').textContent=c.group+' · '+(activeWallIndex()+1)+' / '+playing.length;$('#playerProgram').textContent=program(c)?.title||t('No program information');$('#lastChannelBtn').disabled=(wallActive?wallSlots[wallActive-1]?.previous:previousWebChannel)<0;$('#playerStatus').textContent=wallActive?wallSlots[wallActive-1].status.textContent:video.paused?t('Press Play.'):t('Playing');}
function selectWall(n){if(n<0||n>wallSlots.length)return;wallActive=n;$('#wallPrimary').dataset.selected=String(n===0);$('#wallPrimarySelect').setAttribute('aria-pressed',String(n===0));for(const s of wallSlots){s.el.dataset.selected=String(n===s.number-1);s.button.setAttribute('aria-pressed',String(n===s.number-1));}if(wallSlots.length)applyWallAudio();syncWallHeader();}
function setWall(count){if(![1,2,4].includes(count)||count===wallSlots.length+1)return;if(count>1){applyPicture(0);if(signalGraph)applyAudio(0).catch(()=>{});stopSyncWatch();}if(count===1){const active=activeWallIndex();resetWall();if(active!==pi){previousWebChannel=pi;pi=active;tune();}else syncWallHeader();return;}const candidates=wallChoices();if(candidates.length<count||!wallCompatible(playing[pi])||localVideoUrl||(demoMode&&!showcaseMode))return;
 const active=activeWallIndex();const oldMute=wallSlots.length?wallMuted:video.muted;resetWall();if(active!==pi){pi=active;tune();}wallPreviousMute=oldMute;wallMuted=oldMute;wallStage.dataset.count=String(count);
 const start=candidates.indexOf(pi);for(let i=1;i<count;i++){const el=document.createElement('section');el.className='wall-pane';el.innerHTML='<video controls playsinline muted preload="metadata"></video><div class="wall-meta"><button type="button" class="wall-select"></button><span class="wall-state" role="status"></span><button type="button" class="wall-pick" aria-label="'+e(t('Choose channel'))+'" title="'+e(t('Choose channel'))+'">☷</button></div>';wallStage.append(el);const s={el,video:el.querySelector('video'),button:el.querySelector('button'),status:el.querySelector('.wall-state'),number:i+1,previous:-1,hls:null,generation:0};s.label=s.button;s.button.onclick=()=>selectWall(i);el.querySelector('.wall-pick').dataset.commandIcon='channels';refreshCommandIcons();el.querySelector('.wall-pick').onclick=()=>{selectWall(i);openWebChannels();};s.video.addEventListener('pointerdown',()=>selectWall(i));s.video.addEventListener('volumechange',()=>{if(wallActive!==i&&!s.video.muted)s.video.muted=true;});wallSlots.push(s);loadWallSlot(s,candidates[(start+i)%candidates.length]);}selectWall(0);updateWallButtons();
}

document.addEventListener('visibilitychange',()=>{if(document.hidden&&wallSlots.length){video.pause();for(const s of wallSlots)s.video.pause();}});

function updatePlayerArt(c){const art=$('#playerArt');if(!art)return;art.replaceChildren();const label=document.createElement('span');label.textContent=c.name.trim().slice(0,3).toUpperCase();art.append(label);if(c.logo&&/^https:\/\//i.test(c.logo)){const img=new Image();img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.onload=()=>{if(img.parentNode===art)label.hidden=true;};img.onerror=()=>img.remove();art.append(img);img.src=c.logo;}}
