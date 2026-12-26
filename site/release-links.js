/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
// Only complete, published releases. Offline fallback links stay on the last known public version.
(async()=>{
 const current='0.1.4',owner='sdev-ch/zapnoria',root='https://github.com/'+owner+'/releases/download/';
 const tagPattern=/^v(\d+)\.(\d+)\.(\d+)(?:-preview\.(\d+)(?:\.(\d+))?)?$/;
 const suffixes=['Android-Preview.apk','Windows-x64-Setup.exe','Windows-x64-Portable.exe','Remote-Preview.apk','Browser-Preview.apk','Chrome-Extension.zip'];
 const fixed=['SHA256SUMS-ANDROID.txt','SHA256SUMS-WINDOWS.txt','WINDOWS-SIGNATURES.txt','SHA256SUMS-REMOTE.txt','SHA256SUMS-BROWSER.txt','SHA256SUMS-EXTENSION.txt'];
 const parse=r=>{const m=tagPattern.exec(r?.tag_name||'');return m?{r,version:m.slice(1,4).join('.'),rank:[...m.slice(1,4).map(Number),m[4]===undefined?Number.MAX_SAFE_INTEGER:Number(m[4]),Number(m[5]||0)]}:null;};
 const cmp=(a,b)=>{for(let i=0;i<5;i++)if(a.rank[i]!==b.rank[i])return b.rank[i]-a.rank[i];return 0;};
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4000);
 try{
  const response=await fetch('https://api.github.com/repos/'+owner+'/releases?per_page=30',{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)return;const data=await response.json();if(!Array.isArray(data))return;
  const candidates=data.filter(r=>!r.draft&&Array.isArray(r.assets)).map(parse).filter(x=>x&&x.version===current).sort(cmp);
  const latest=candidates.find(({r,version})=>[...suffixes.map(s=>'Zapnoria-'+version+'-'+s),...fixed].every(name=>r.assets.some(a=>a.name===name&&a.state==='uploaded'&&a.size>0&&a.browser_download_url===root+r.tag_name+'/'+name)));
  if(!latest)return;
  for(const a of document.querySelectorAll('a[data-asset-suffix]')){
    const old=a.dataset.assetSuffix,suffix=suffixes.find(s=>old===s),name=suffix?'Zapnoria-'+latest.version+'-'+suffix:old;
    if(suffix||fixed.includes(name))a.href=root+latest.r.tag_name+'/'+name;
  }
  for(const el of document.querySelectorAll('[data-release-tag]'))el.textContent=latest.r.tag_name;
 }catch{}finally{clearTimeout(timer);}
})();
