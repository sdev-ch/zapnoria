'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchText, MAX_BYTES } = require('../transport.cjs');
const text = value => new Response(value);
test('fetches playlist and uses GET without cookies', async () => {
  assert.equal(await fetchText('https://example.test/list', '', async (u,o)=> { assert.equal(o.method,'GET'); assert.equal(o.credentials,'omit'); assert.equal(o.redirect,'manual'); return text('#EXTM3U'); }), '#EXTM3U');
});
test('Basic credentials are sent only over HTTPS', async () => {
  assert.equal(await fetchText('https://example.test/list','Basic dTpw',async (u,o)=> {assert.equal(o.headers.Authorization,'Basic dTpw'); return text('ok');}), 'ok');
  await assert.rejects(fetchText('http://example.test/list','Basic dTpw'), /requires HTTPS/);
  await assert.rejects(fetchText('https://example.test/list','Bearer test'), /Invalid authentication/);
});
test('rejects filesystem, embedded credentials and other schemes', async () => {
  for (const u of ['file:///etc/passwd','ftp://example.test','https://a:b@example.test','not a url']) await assert.rejects(fetchText(u), /Invalid HTTP/);
});
test('allows same-origin redirect but blocks cross-origin and downgrade', async () => {
  let n=0; assert.equal(await fetchText('https://example.test/a','',async u=> {n++;return n===1?Response.redirect('https://example.test/b'):text('ok');}),'ok');
  for (const u of ['https://other.test/b','http://example.test/b']) await assert.rejects(fetchText('https://example.test/a','',async()=>Response.redirect(u)),/Unsafe redirect/);
});
test('limits redirect count',async()=>{await assert.rejects(fetchText('https://example.test/a','',async()=>Response.redirect('https://example.test/a')),/Too many redirects/);});
test('does not expose provider URL or response on HTTP or connection errors',async()=>{
  await assert.rejects(fetchText('https://example.test/a?password=secret','',async()=>new Response('secret',{status:401})),{message:'HTTP 401'});
  await assert.rejects(fetchText('https://example.test/a?password=secret','',async()=>{throw Error('secret')}),{message:'Connection failed'});
});
test('limits response size while reading',async()=>{await assert.rejects(fetchText('https://example.test/a','',async()=>new Response(new Uint8Array(MAX_BYTES+1))),/File exceeds/);});
