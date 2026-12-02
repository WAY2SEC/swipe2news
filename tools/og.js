/* Swipe2News link-preview picture (1200x630) for one story or job.
   Loaded by tools/build_previews.py into index.html, so it can use ART, COLS, wrap, rrect, loadImg, teDate. */
window.ogImage = async function(s){
  const W=1200, H=630, L=460, P=44;
  const TE="'Noto Sans Telugu',sans-serif", DI="'Archivo Black',sans-serif";
  const col = COLS[s.col] || COLS['--c-gov'];
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  x.fillStyle='#FFFDF5'; x.fillRect(0,0,W,H);

  // left colour panel
  x.fillStyle=col; x.fillRect(0,0,L,H);
  let hasPh=await drawStoryPhoto(x,s,0,0,L,H);
  // owner 26 Nov 2026: the link preview shows the card's picture too (leader photo, logo, illustration) – not just a colour panel
  if(!hasPh){ try{ const ap=artPlan(s); if(ap&&ap.m!=='logo'&&ap.bg&&await drawArtPlan(x,s,0,0,L,H,1)){ hasPh=true;
    const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(20,4,17,.45)'); g.addColorStop(.18,'rgba(20,4,17,0)'); g.addColorStop(.6,'rgba(20,4,17,0)'); g.addColorStop(1,'rgba(20,4,17,.85)'); x.fillStyle=g; x.fillRect(0,0,L,H);
    try{ if(!/^e\/(logo|photo|party)-/.test(ap.bg)){ x.font=`600 20px 'Noto Sans Telugu',sans-serif`; x.fillStyle='rgba(255,253,245,.85)'; x.fillText(typeof artDisc==='function'?artDisc(s):'AI చిత్రణ',24,H-16); } }catch(e){} } }catch(e){} }
  // owner 1 Dec 2026: no text on the picture – only the photo (AI pictures keep their * label)
  if(!hasPh){ try{ const a=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sceneSVG(s,'og'))); x.globalAlpha=.55; x.drawImage(a,-40,H-420,L+80,380); x.globalAlpha=1; }catch(e){} }

  // right: brand bar
  const R=L, RW=W-L;
  x.fillStyle='#2E0827'; x.fillRect(R,0,RW,92);
  let bx=R+P;
  try{ const lg=await loadImg('logo-light.png'); const lh=50, lw=lg.width*lh/lg.height; x.drawImage(lg,bx,(92-lh)/2,lw,lh); bx+=lw+30;
       x.strokeStyle='rgba(255,255,255,.25)'; x.lineWidth=2; x.beginPath(); x.moveTo(bx-15,22); x.lineTo(bx-15,70); x.stroke(); }catch(e){}
  x.font=`800 30px ${TE}`; x.fillStyle='#F5A23A'; x.textBaseline='middle'; x.fillText(s.kind==='job'?'జాబ్స్ – ఉద్యోగ సమాచారం':'ఒక్క స్వైప్‌లో వార్తలు!',bx,48); x.textBaseline='alphabetic';

  // owner 1 Dec 2026: only one heading – big, easy to read, centred in the free space (no date/source/body lines)
  const top=92, bot=H-P-58-24, RWp=RW-2*P;
  let hs=64, hl; do{ x.font=`800 ${hs}px ${TE}`; hl=wrap(x,s.h||'',RWp); if(hl.length<=3 || (hs<=50&&hl.length<=4)) break; hs-=4; }while(hs>40);
  hl=hl.slice(0,4); const lh=Math.round(hs*1.5), blockH=hl.length*lh;
  x.fillStyle=col; let hy=top+Math.max(20,(bot-top-blockH)/2)+Math.round(hs*1.05);
  hl.forEach(t=>{ x.fillText(t,R+P,hy); hy+=lh; });

  // footer: site pill + call to action
  x.font=`800 26px ${TE}`; const site='swipe2news.com', pw=x.measureText(site).width+40;
  x.fillStyle='#4A0E3F'; rrect(x,R+P,H-P-58,pw,52,26); x.fill(); x.fillStyle='#fff'; x.textBaseline='middle'; x.fillText(site,R+P+20,H-P-31);
  x.fillStyle='#2E0827'; x.font=`800 26px ${TE}`; x.fillText(s.kind==='job'?'వివరాలు చూడండి →':'పూర్తి వార్త చదవండి →',R+P+pw+22,H-P-31);
  x.textBaseline='alphabetic';
  const g=x.createLinearGradient(0,0,W,0); g.addColorStop(0,'#4A0E3F'); g.addColorStop(.6,'#FF6A3D'); g.addColorStop(1,'#F5A23A');
  x.fillStyle=g; x.fillRect(0,H-8,W,8);
  return c.toDataURL('image/jpeg',0.78);
};
