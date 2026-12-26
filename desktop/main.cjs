/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const { app, BrowserWindow, Menu, protocol, session, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const fsSync = require('node:fs');
const { fetchText } = require('./transport.cjs');
const {startCompanion,privateIp}=require('./companion.cjs');const qr=require('./qrcode.cjs');let companion=null,pairing=false;
const HOME = 'zapnoria://app/index.html';
const WEB = path.join(__dirname, 'web');
const FILES = new Set(['index.html','app.js','core.js','i18n.js','style.css','icon.svg','aio-logo.svg','locales/fr.js','locales/global.js','locales/de.js','locales/es.js','locales/pt.js','locales/it.js','locales/ar.js','locales/zh.js','locales/hi.js','locales/ja.js','locales/ru.js','guide-loader.js','sources.js','demo/aurora.webm','demo/horizon.webm','vendor/hls.min.js','vendor/HLS-LICENSE']);
const smoke = process.argv.includes('--smoke-test');
protocol.registerSchemesAsPrivileged([{ scheme: 'zapnoria', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
if (smoke) app.setPath('userData', fsSync.mkdtempSync(path.join(os.tmpdir(), 'zapnoria-smoke-')));
app.setAppUserModelId('org.zapnoria.player');
let win, fetching = 0, language = 'en';
const trusted = event => !!win && event.sender === win.webContents && event.senderFrame === win.webContents.mainFrame && event.senderFrame.url === HOME;
function command(value) { if (win && !win.isDestroyed()) win.webContents.send('zap:command', value); }
function setupMenu(lang) {
    const fr = lang === 'fr';
    Menu.setApplicationMenu(Menu.buildFromTemplate([
        { label: 'Zapnoria', submenu: [
            { label: fr ? 'Ajouter une source' : 'Add a source', accelerator: 'Ctrl+O', click: () => command('settings') },
            { label: fr ? 'Accueil' : 'Home', accelerator: 'Ctrl+H', click: () => command('home') },
            { label: fr ? 'Rechercher' : 'Search', accelerator: 'Ctrl+F', click: () => command('search') },
            { type: 'separator' }, { label: fr ? 'Quitter' : 'Quit', accelerator: 'Alt+F4', role: 'quit' }
        ] },
        { label: fr ? 'Affichage' : 'View', submenu: [
            { label: fr ? 'Plein écran' : 'Full screen', accelerator: 'F11', click: () => { if (win) win.setFullScreen(!win.isFullScreen()); } },
            { label: fr ? 'Zoom avant' : 'Zoom in', role: 'zoomIn' },
            { label: fr ? 'Zoom arrière' : 'Zoom out', role: 'zoomOut' },
            { label: fr ? 'Zoom normal' : 'Reset zoom', role: 'resetZoom' }
        ] }
    ]));
}
async function createWindow() {
    win = new BrowserWindow({ width: 1440, height: 900, minWidth: 640, minHeight: 480, show: false, backgroundColor: '#080d18', title: 'Zapnoria', icon: path.join(__dirname, 'assets/icon.png'), autoHideMenuBar: true,
        webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true, webviewTag: false, devTools: !app.isPackaged } });
    win.webContents.setWindowOpenHandler(({url}) => { if (['https://aio.sdev.ch/','https://github.com/sdev-ch/zapnoria','https://github.com/iptv-ch/iptv-ch.github.io','https://ge.m3uiptv.com/epg-tv-xml/','https://test-streams.mux.dev/'].includes(url)) void shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', event => event.preventDefault());
    win.webContents.on('will-frame-navigate', event => event.preventDefault());
    win.webContents.on('will-attach-webview', event => event.preventDefault());
    win.on('closed', () => { companion?.close();companion=null;win = null; });
    win.once('ready-to-show', () => { if (!smoke && win) win.show(); });
    await win.loadURL(HOME);
    if (smoke) {
        // A fixed, non-network packaged smoke scenario, never executed on remote content.
        const checks = await win.webContents.executeJavaScript(`(async()=>{const expected=${JSON.stringify(app.getVersion())};const end=Date.now()+8000;while(document.documentElement.dataset.ready!=='true'&&Date.now()<end)await new Promise(r=>setTimeout(r,50));const checks={ready:document.documentElement.dataset.ready==='true',ui:document.querySelector('.version')?.textContent.trim()===expected,hls:typeof Hls==='function',bridge:!!window.ZapnoriaDesktop,isolation:typeof require==='undefined',english:document.documentElement.lang==='en'};document.querySelector('.navbtn[data-action=settings]')?.click();document.querySelector('[data-tab=appearance]')?.click();document.querySelector('[data-action=language][data-lang=fr]')?.click();checks.french=document.documentElement.lang==='fr';document.querySelector('[data-action=language][data-lang=en]')?.click();checks.englishRestored=document.documentElement.lang==='en';return checks})()`);
        const result = Object.values(checks).every(Boolean);
        if (process.env.ZAP_SMOKE_RESULT) await fs.writeFile(process.env.ZAP_SMOKE_RESULT, JSON.stringify({ passed: result, version: app.getVersion(), checks }));
        app.exit(result ? 0 : 2);
    }
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
    app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
    app.whenReady().then(async () => {
        protocol.handle('zapnoria', async request => {
            const url = new URL(request.url);
            const file = url.pathname.slice(1);
            if (request.method !== 'GET' || url.host !== 'app' || url.search || !FILES.has(file)) return new Response('Not found', { status: 404 });
            const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webm':'video/webm'};
            try { return new Response(await fs.readFile(path.join(WEB, file)), {headers: {'Content-Type': types[path.extname(file)] || 'text/plain', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer'}}); } catch { return new Response('Not found', {status:404}); }
        });
        const allowedPermission = (wc, permission) => wc === win?.webContents && wc.getURL() === HOME && ['fullscreen','clipboard-sanitized-write'].includes(permission);
        session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => callback(allowedPermission(wc, permission)));
        session.defaultSession.setPermissionCheckHandler((wc, permission) => allowedPermission(wc, permission));
        ipcMain.handle('zap:fetch-text', async (event, url, authorization) => {
            if (!trusted(event) || typeof url !== 'string' || url.length > 16384 || fetching >= 4) return { ok: false, error: 'Request rejected' };
            fetching++;
            try { return { ok: true, text: await fetchText(url, authorization) }; }
            catch (err) { return { ok: false, error: typeof err.message === 'string' && /^(Invalid HTTP|Invalid authentication|Basic authentication requires|Connection failed|Unsafe redirect blocked|HTTP \d{3}$|File exceeds|Too many redirects)/.test(err.message) ? err.message : 'Connection failed' }; }
            finally { fetching--; }
        });
        ipcMain.on('zap:language', (event, value) => { if (trusted(event) && ['en','fr'].includes(value) && value !== language) { language = value; setupMenu(language); } });
        ipcMain.handle('zap:remote-pair',async event=>{if(!trusted(event)||pairing)return null;pairing=true;try{companion?.close();companion=null;const addresses=Object.values(os.networkInterfaces()).flat().filter(x=>x&&!x.internal&&privateIp(x.address)).map(x=>x.address);if(!addresses.length)return null;const target=addresses[0];companion=await startCompanion(target,value=>{if(win?.webContents.getURL()===HOME)win.webContents.send('zap:remote-command',value);},url=>{if(win?.webContents.getURL()===HOME)win.webContents.send('zap:cast-request',url);});const code=qr(0,'M');code.addData(companion.payload);code.make();const size=code.getModuleCount(),matrix=Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>code.isDark(r,c)));return {payload:companion.payload,matrix};}catch{return null;}finally{pairing=false;}});
        ipcMain.on('zap:remote-catalog',(event,rows,current)=>{if(trusted(event))companion?.catalog(rows,current);});
        ipcMain.on('zap:remote-stop',event=>{if(trusted(event)){companion?.close();companion=null;}});
        setupMenu(language);
        await createWindow();
    }).catch(() => app.exit(1));
    app.on('window-all-closed', () => app.quit());
}
