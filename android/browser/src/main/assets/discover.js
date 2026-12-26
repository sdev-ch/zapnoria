(() => {
 const rows=[], seen=new Set();
 const add=(raw,kind,label,explicit=false)=>{
  if(!raw||rows.length>=60)return;
  try{const u=new URL(raw,document.baseURI);
   if(u.protocol!=='https:'||u.username||u.password||u.hash||u.href.length>4096||seen.has(u.href))return;
   if(!explicit&&!/\.(m3u8|mpd|mp4|webm|m4v|mp3|aac|ogg|opus|flac)$/i.test(u.pathname))return;
   seen.add(u.href);rows.push({url:u.href,kind:/\.(mp3|aac|ogg|opus|flac)$/i.test(u.pathname)?'radio':kind,name:String(label||document.title||u.hostname).slice(0,100)});
  }catch{}
 };
 for(const v of document.querySelectorAll('video,audio')){
  if(v.mediaKeys)continue;
  const k=v.tagName==='AUDIO'?'radio':'video';
  add(v.currentSrc,k,v.getAttribute('aria-label'),true);
  add(v.getAttribute('src'),k,v.getAttribute('aria-label'),true);
  for(const s of v.querySelectorAll('source[src]'))add(s.src,k,v.getAttribute('aria-label'),true);
 }
 for(const a of document.querySelectorAll('a[href]'))add(a.href,'video',a.textContent);
 return rows;
})()