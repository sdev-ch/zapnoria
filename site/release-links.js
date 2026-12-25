/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
// Never point to draft or missing assets. Offline/API-rate-limit fallback is the known published Preview 2.
(async()=>{
 const owner='sdev-ch/zapnoria',root='https://github.com/'+owner+'/releases/download/';
 const required=['Zapnoria-0.1.0-Android-Preview.apk','Zapnoria-0.1.0-Windows-x64-Setup.exe','Zapnoria-0.1.0-Windows-x64-Portable.exe','SHA256SUMS-ANDROID.txt','SHA256SUMS-WINDOWS.txt','WINDOWS-SIGNATURES.txt'];
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4000);
 try{
  const response=await fetch('https://api.github.com/repos/'+owner+'/releases?per_page=30',{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)return;
  const data=await response.json();if(!Array.isArray(data))return;
  const list=data.filter(r=>!r.draft&&/^v0\.1\.0-preview\.\d+$/.test(r.tag_name||'')&&Array.isArray(r.assets))
   .sort((a,b)=>Number(b.tag_name.split('.').at(-1))-Number(a.tag_name.split('.').at(-1)));
  const latest=list.find(r=>required.every(name=>r.assets.some(a=>a.name===name&&a.state==='uploaded'&&a.size>0&&a.browser_download_url===root+r.tag_name+'/'+name)));
  if(!latest)return;
  for(const a of document.querySelectorAll('a[href^="'+root+'"]')){
   const name=a.href.split('/').at(-1);if(required.includes(name))a.href=root+latest.tag_name+'/'+name;
  }
  for(const el of document.querySelectorAll('[data-release-tag]'))el.textContent=latest.tag_name;
 }catch{}finally{clearTimeout(timer);}
})();
