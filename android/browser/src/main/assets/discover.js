(() => {
 const rows=new Map();
 const add=(raw,kind,label,origin,score,selected=false)=>{
  if(!raw)return;
  try{const u=new URL(raw,document.baseURI);
   if(u.protocol!=='https:'||u.username||u.password||u.hash||u.href.length>4096)return;
   if(origin==='link'&&!/\.(m3u8|mpd|mp4|webm|m4v|mp3|aac|ogg|opus|flac)$/i.test(u.pathname))return;
   const old=rows.get(u.href);if(old&&old.score>=score)return;
   if(!old&&rows.size>=60)return;
   rows.set(u.href,{url:u.href,kind:/\.(mp3|aac|ogg|opus|flac)$/i.test(u.pathname)?'radio':kind,name:String(label||document.title||u.hostname).slice(0,100),origin,score,selected});
  }catch{}
 };
 for(const v of document.querySelectorAll('video,audio')){
  // Do not extract a protected player's alternatives or a browser-only media provider.
  if(v.mediaKeys||v.srcObject||v.error)continue;
  const k=v.tagName==='AUDIO'?'radio':'video',label=v.getAttribute('aria-label');
  let visible=false;try{const r=v.getBoundingClientRect();visible=r.width>=80&&r.height>=45&&r.bottom>0&&r.right>0&&r.top<window.innerHeight&&r.left<window.innerWidth&&getComputedStyle(v).visibility!=='hidden'&&getComputedStyle(v).display!=='none';}catch{}
  const active=v.paused===false&&!v.ended,score=100+(k==='video'?20:0)+(visible?15:0)+(active?30:0);
  if(v.currentSrc){
   // A selected blob/data/DRM resource is not a transferable URL. Do not try to reconstruct it.
   add(v.currentSrc,k,label,'player',score,true);
   continue;
  }
  add(v.getAttribute('src'),k,label,'declared',50);
  for(const s of v.querySelectorAll('source[src]'))add(s.src,k,label,'declared',45);
 }
 for(const a of document.querySelectorAll('a[href]'))add(a.href,'video',a.textContent,'link',10);
 return [...rows.values()].sort((a,b)=>b.score-a.score).map(({score,...r})=>r);
})()