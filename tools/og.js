/* Swipe2News link-preview picture (1200x630) for one story or job.
   Loaded by tools/build_previews.py into index.html, so it can use ART, COLS, wrap, rrect, loadImg, teDate.
   owner 3 Dec 2026 (Navadisha WhatsApp reference): the preview is the story picture itself, full width, with no heading on it.
   The headline and one line of the news come from the page title/description; only a small brand badge sits in the corner. */
window.ogImage = async function(s){
  const W=1200, H=630;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  x.fillStyle='#2E0827'; x.fillRect(0,0,W,H);
  let hasPh=false, ai=false;
  try{ hasPh=await drawStoryPhoto(x,s,0,0,W,H,true); }catch(e){}
  if(!hasPh){ try{ const ap=artPlan(s); if(ap&&ap.m!=='logo'&&ap.bg&&await drawArtPlan(x,s,0,0,W,H,2)){ hasPh=true; ai=!/^e\/(logo|photo|party)-/.test(ap.bg); } }catch(e){} }
  if(!hasPh){ // no picture: plum with the official app icon in the middle
    try{ const ic=await loadImg('brand/app-icon-glow-tm.png'); const sz=420; x.drawImage(ic,(W-sz)/2,(H-sz)/2,sz,sz); }catch(e){} }
  // AI pictures keep their label
  if(ai){ try{ const t=(typeof artDisc==='function'?artDisc(s):'* AI చిత్రణ'); x.font=`600 22px 'Noto Sans Telugu',sans-serif`; const tw=x.measureText(t).width+28;
    x.fillStyle='rgba(20,4,17,.62)'; rrect(x,20,H-58,tw,38,19); x.fill(); x.fillStyle='rgba(255,253,245,.95)'; x.textBaseline='middle'; x.fillText(t,34,H-39); x.textBaseline='alphabetic'; }catch(e){} }
  // small brand badge, bottom-right: official icon + "swipe2news."
  try{ const ic=await loadImg('brand/app-icon-glow-tm-96.png'); const bh=52; x.font=`800 30px 'Outfit','Noto Sans Telugu',sans-serif`; const tw=x.measureText('swipe2news').width, dw=x.measureText('.').width;
    const bw=bh+12+tw+dw+22, bx=W-20-bw, by=H-20-bh; x.fillStyle='rgba(255,253,245,.94)'; rrect(x,bx,by,bw,bh,bh/2); x.fill();
    x.save(); rrect(x,bx+4,by+4,bh-8,bh-8,10); x.clip(); x.drawImage(ic,bx+4,by+4,bh-8,bh-8); x.restore();
    x.textBaseline='middle'; x.fillStyle='#4A0E3F'; x.fillText('swipe2news',bx+bh+8,by+bh/2+1); x.fillStyle='#F5A23A'; x.fillText('.',bx+bh+8+tw,by+bh/2+1); x.textBaseline='alphabetic'; }catch(e){}
  return c.toDataURL('image/jpeg',0.84);
};
