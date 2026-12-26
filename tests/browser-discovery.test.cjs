'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const script=fs.readFileSync('android/browser/src/main/assets/discover.js','utf8');
const node=(tag,url,extra={})=>({tagName:tag,currentSrc:url,getAttribute:key=>key==='src'?url:null,querySelectorAll:()=>[],...extra});
test('only public direct candidates, no DRM or credential URLs',()=>{const media=[node('VIDEO','https://media.example/a.m3u8'),node('AUDIO','https://media.example/radio.mp3'),node('VIDEO','https://media.example/protected.mp4',{mediaKeys:{}}),node('VIDEO','blob:https://media.example/a'),node('VIDEO','https://user:pass@media.example/a.mp4')];const links=[{href:'https://media.example/a.m3u8',textContent:'duplicate'},{href:'https://media.example/b.webm',textContent:'public'},{href:'https://media.example/watch',textContent:'page'}];const document={baseURI:'https://media.example/',title:'Fixture',querySelectorAll:s=>s==='video,audio'?media:links};const rows=vm.runInNewContext(script,{document,URL});assert.deepEqual(Array.from(rows,r=>r.url),['https://media.example/a.m3u8','https://media.example/radio.mp3','https://media.example/b.webm']);assert.equal(rows[1].kind,'radio');});
test('bounded discovery',()=>{const document={baseURI:'https://media.example/',title:'Fixture',querySelectorAll:s=>s==='video,audio'?[]:Array.from({length:100},(_,i)=>({href:'https://media.example/'+i+'.mp4'}))};assert.equal(vm.runInNewContext(script,{document,URL}).length,60);});

test('exact selected player URL takes precedence over declared and unrelated links',()=>{
 const video=node('VIDEO','https://media.example/selected.m3u8',{paused:false,getAttribute:k=>k==='src'?'https://media.example/other.mp4':null,querySelectorAll:()=>[{src:'https://media.example/alternative.mp4'}]});
 const declared=node('VIDEO','',{getAttribute:k=>k==='src'?'https://media.example/declared.mp4':null});
 const blob=node('VIDEO','blob:https://media.example/x',{getAttribute:k=>k==='src'?'https://media.example/not-selected.mp4':null});
 const document={baseURI:'https://media.example/',title:'Fixture',querySelectorAll:s=>s==='video,audio'?[declared,blob,video]:[{href:'https://media.example/trailer.mp4'}]};
 const rows=vm.runInNewContext(script,{document,URL});
 assert.deepEqual(Array.from(rows,r=>r.url),['https://media.example/selected.m3u8','https://media.example/declared.mp4','https://media.example/trailer.mp4']);
 assert.equal(rows[0].origin,'player');assert.equal(rows[0].selected,true);assert.equal(rows[1].selected,false);
});
test('multiple selected players stay distinguishable',()=>{const document={baseURI:'https://media.example/',title:'Fixture',querySelectorAll:s=>s==='video,audio'?[node('VIDEO','https://media.example/one.mp4'),node('VIDEO','https://media.example/two.mp4')]:[]};assert.equal(vm.runInNewContext(script,{document,URL}).filter(r=>r.selected&&r.kind==='video').length,2);});
