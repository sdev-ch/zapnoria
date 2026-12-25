/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const web = path.join(root, 'web');
for (const file of ['vendor/hls.min.js', 'vendor/HLS-LICENSE']) {
    if (!fs.existsSync(path.join(web, file))) throw Error('Missing bundled HLS runtime. Run npm install --ignore-scripts and npm run vendor at repository root.');
}
fs.rmSync(path.join(__dirname, 'web'), { recursive: true, force: true });
fs.cpSync(web, path.join(__dirname, 'web'), { recursive: true });
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(__dirname, 'LICENSE'));
console.log('Staged shared web assets and license for desktop packaging.');
