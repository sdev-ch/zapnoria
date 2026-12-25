'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const desktop = require('../package.json');
const root = require('../../package.json');
test('version, offline installer, portable and bilingual wizard',()=>{
  assert.equal(desktop.version,root.version); assert.deepEqual(desktop.build.win.target,['nsis','portable']);
  assert.equal(desktop.build.nsis.oneClick,false); assert.equal(desktop.build.nsis.perMachine,false);
  assert.equal(desktop.build.nsis.runAfterFinish,true); assert.equal(desktop.build.nsis.deleteAppDataOnUninstall,false);
  assert.deepEqual(desktop.build.nsis.installerLanguages,['en_US','fr_FR']);
  assert.notEqual(desktop.build.nsis.artifactName,desktop.build.portable.artifactName);
  for(const file of ['assets/icon.ico','assets/icon.png','main.cjs','preload.cjs','transport.cjs']) assert.ok(fs.existsSync(path.join(__dirname,'..',file)));
});
test('desktop shell isolation is not disabled',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../main.cjs'),'utf8');
  for(const token of ['nodeIntegration: false','contextIsolation: true','sandbox: true','webSecurity: true','webviewTag: false','will-navigate','setWindowOpenHandler']) assert.ok(src.includes(token));
});
