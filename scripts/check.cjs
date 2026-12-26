/* SPDX-License-Identifier: Apache-2.0 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const version = require('../package.json').version;
for (const f of ['web/core.js', 'web/i18n.js', 'web/locales/fr.js', 'web/locales/global.js','web/locales/de.js','web/locales/es.js','web/locales/pt.js','web/locales/it.js','web/locales/ar.js','web/locales/zh.js','web/locales/hi.js','web/locales/ja.js','web/locales/ru.js', 'web/guide-loader.js', 'web/sources.js', 'site/launch.js', 'site/release-links.js', 'scripts/site.cjs', 'web/app.js', 'scripts/serve.cjs', 'scripts/standalone.cjs', 'scripts/vendor.cjs', 'scripts/downloads.cjs', 'desktop/main.cjs', 'desktop/preload.cjs', 'desktop/transport.cjs', 'desktop/stage.cjs'])
    cp.execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'inherit' });
assert.match(fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8'), new RegExp("versionName '" + version.replaceAll('.', '\\.') + "'"));
assert.ok(fs.readFileSync(path.join(root, 'web/app.js'), 'utf8').includes('class="version">' + version + '<'));
assert.ok(fs.readFileSync(path.join(root, 'web/index.html'), 'utf8').includes('lang="en"'));
const vm = require('node:vm');
const ctx = { window: {}, localStorage: { getItem: () => null } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'web/locales/fr.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'web/i18n.js'), 'utf8'), ctx);
assert.equal(ctx.window.ZI18n.t('Settings'), 'Settings');
ctx.window.ZI18n.setLanguage('fr');
assert.equal(ctx.window.ZI18n.t('Settings'), 'Réglages');
for(const lang of ["de","es","pt","it","ar","zh","hi","ja","ru"]){vm.runInContext(fs.readFileSync(path.join(root,'web/locales',lang+'.js'),'utf8'),ctx);ctx.window.ZI18n.setLanguage(lang);assert.equal(ctx.window.ZI18n.t('Radio'),ctx.window.ZGlobal[lang].Radio);assert.ok(ctx.window.ZGlobal[lang]['Settings lock']);}
const required = ['README.md', 'docs/README.fr.md', 'docs/AUDIT.md', 'docs/LOCAL-TEST.md', 'docs/RELEASE.md', 'LICENSE', 'CONTRIBUTING.md', 'SECURITY.md'];
for (const f of required)
    assert.ok(fs.existsSync(path.join(root, f)), f + ' missing');
assert.equal(require('../desktop/package.json').version, version);
assert.ok(fs.readFileSync(path.join(root, 'android/remote/build.gradle'), 'utf8').includes("versionName '"+version+"'"));
console.log('PASS: syntax, version consistency, language switch and required repository files');
