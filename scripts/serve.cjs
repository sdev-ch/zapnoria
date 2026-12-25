/* SPDX-License-Identifier: Apache-2.0 */
// Local development only: loopback interface, read-only static files.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../web');
const port = Number(process.env.PORT || 8080);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.webm':'video/webm'};
http.createServer((req,res) => {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    fs.stat(file,(error,stat) => {
        if (error || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
        if (req.method==='HEAD') return res.end();
        fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    });
}).listen(port,'127.0.0.1',()=>console.log(`Zapnoria: http://127.0.0.1:${port}`));
