/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ZapnoriaDesktop', Object.freeze({
    pairRemote:()=>ipcRenderer.invoke('zap:remote-pair'),
    remoteCatalog:(rows,current)=>ipcRenderer.send('zap:remote-catalog',rows,current),
    stopRemote:()=>ipcRenderer.send('zap:remote-stop'),
    onRemote:fn=>{if(typeof fn==='function')ipcRenderer.on('zap:remote-command',(_,value)=>fn(value));},
    onCast:fn=>{if(typeof fn==='function')ipcRenderer.on('zap:cast-request',(_,url)=>fn(url));},
    fetchText: (url, auth = '') => ipcRenderer.invoke('zap:fetch-text', url, auth),
    setLanguage: lang => ipcRenderer.send('zap:language', lang),
    onCommand: callback => { if (typeof callback === 'function') ipcRenderer.on('zap:command', (_, command) => callback(command)); }
}));
