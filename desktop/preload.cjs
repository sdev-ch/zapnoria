/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ZapnoriaDesktop', Object.freeze({
    fetchText: (url, auth = '') => ipcRenderer.invoke('zap:fetch-text', url, auth),
    setLanguage: lang => ipcRenderer.send('zap:language', lang),
    onCommand: callback => { if (typeof callback === 'function') ipcRenderer.on('zap:command', (_, command) => callback(command)); }
}));
