const fs = require('node:fs'), crypto = require('node:crypto'), path = require('node:path');
const web = path.resolve(__dirname, '../web');
let html = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
const scripts = ['locales/fr.js', 'locales/global.js', 'i18n.js', 'core.js', 'guide-loader.js', 'sources.js', 'app.js'];
if (fs.existsSync(path.join(web, 'vendor/hls.min.js')))
    scripts.unshift('vendor/hls.min.js');
const contents = scripts.map(f => fs.readFileSync(path.join(web, f), 'utf8').replace(/<\/script/gi, '<\\/script'));
const hashes = contents.map(s => "'sha256-" + crypto.createHash('sha256').update(s).digest('base64') + "'").join(' ');
html = html.replace("script-src 'self'", 'script-src ' + hashes).replace(/<script defer src="[^"]+"><\/script>/g, '').replace('<link rel="stylesheet" href="style.css">', `<style>${fs.readFileSync(path.join(web, 'style.css'), 'utf8')}</style>`);
const icon = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(web, 'icon.svg')).toString('base64');
html = html.replace('href="icon.svg"', `href="${icon}"`);
const aio = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(web, 'aio-logo.svg')).toString('base64');
const js = contents.map(s => s.replaceAll('src="aio-logo.svg"', `src="${aio}"`)).map(s => s.replaceAll('src="icon.svg"', `src="${icon}"`).replaceAll('src=\\"icon.svg\\"', `src=\\"${icon}\\"`));
const newHashes = js.map(s => "'sha256-" + crypto.createHash('sha256').update(s).digest('base64') + "'").join(' ');
html = html.replace(hashes, newHashes);
html = html.replace('</body>', js.map(s => `<script>${s}</script>`).join('') + '</body>');
fs.writeFileSync(process.argv[2] || path.resolve(__dirname, '../Zapnoria-Web.html'), html);
