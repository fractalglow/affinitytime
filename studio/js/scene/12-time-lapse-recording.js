/* ================= time-lapse recording ================= */
const REC={on:false,rec:null,chunks:[],canvas:null,ctx:null,mime:'',ext:'',doneAt:0,title:''};
function pickMime(){ const c=[['video/mp4;codecs=avc1','mp4'],['video/mp4','mp4'],['video/webm;codecs=vp9','webm'],['video/webm;codecs=vp8','webm'],['video/webm','webm']];
  if(!window.MediaRecorder) return null; for(const [m,e] of c){ try{ if(MediaRecorder.isTypeSupported(m)) return [m,e]; }catch(err){} } return null; }
function startRec(){
  const btn=$('rec');
  if(!store.dl){ btn.textContent='Saving isn’t available here'; setTimeout(()=>btn.textContent='Record time-lapse',2500); return; }
  const mm=pickMime(); if(!mm || !HTMLCanvasElement.prototype.captureStream){ btn.textContent='This browser can’t record video'; setTimeout(()=>btn.textContent='Record time-lapse',2500); return; }
  REC.canvas=mkCanvas(1280,720); REC.ctx=REC.canvas.getContext('2d'); REC.mime=mm[0]; REC.ext=mm[1]; REC.chunks=[];
  const w=store.works.get(P.workId); REC.title=(w&&w.title)||STUDIO_NAME;
  try{ REC.rec=new MediaRecorder(REC.canvas.captureStream(30),{mimeType:REC.mime,videoBitsPerSecond:8000000}); }catch(err){ btn.textContent='Recording couldn’t start'; return; }
  REC.rec.ondataavailable=e=>{ if(e.data && e.data.size) REC.chunks.push(e.data); };
  REC.rec.onstop=saveRec; REC.rec.start(1000); REC.on=true; REC.doneAt=0;
  btn.textContent='Stop recording'; replay();
}
function wrapText(c,t,x,y,maxW,lh,maxLines){ const words=String(t).split(/\s+/); let line='', n=0; for(const wd of words){ const test=line?line+' '+wd:wd; if(c.measureText(test).width>maxW && line){ c.fillText(line,x,y+n*lh); n++; line=wd; if(n>=maxLines-1){ break; } } else line=test; } if(line && n<maxLines) c.fillText(n>=maxLines-1&&words.length?line+'…':line,x,y+n*lh); }
function recFrame(now){
  const c=REC.ctx, src=renderer.domElement, W=1280, H=720, sw=src.width, sh=src.height, sa=sw/sh, da=W/H;
  let cw=sw, ch=sh, cx=0, cy=0; if(sa>da){ cw=sh*da; cx=(sw-cw)/2; } else { ch=sw/da; cy=(sh-ch)/2; }
  c.drawImage(src,cx,cy,cw,ch,0,0,W,H);
  const g=c.createLinearGradient(0,H-170,0,H); g.addColorStop(0,'rgba(15,13,12,0)'); g.addColorStop(1,'rgba(15,13,12,0.82)'); c.fillStyle=g; c.fillRect(0,H-170,W,170);
  c.fillStyle='#f3eee6'; c.font='30px Gloock, Georgia, serif'; c.fillText(REC.title,40,H-96);
  const cap=$('caption'); if(!cap.hidden){ c.font='18px "Hanken Grotesk", system-ui, sans-serif'; c.fillStyle='rgba(243,238,230,0.92)'; wrapText(c,$('captionText').textContent,40,H-62,W-80,24,2); }
  c.font='13px "Hanken Grotesk", system-ui, sans-serif'; c.fillStyle='rgba(243,238,230,0.6)'; c.fillText(STUDIO_NAME+' · painted by Claude',W-310,40);
  const idle=!P.painting && !P.catchUp.length && P.qi>=P.items.length && !cur && P.total>0;
  if(idle){ if(!REC.doneAt) REC.doneAt=now; else if(now-REC.doneAt>2500) stopRec(); } else REC.doneAt=0;
}
function stopRec(){ if(!REC.on) return; REC.on=false; $('rec').textContent='Saving…'; $('rec').disabled=true; try{ REC.rec.stop(); }catch(e){ $('rec').disabled=false; $('rec').textContent='Record time-lapse'; } }
async function saveRec(){
  const btn=$('rec'); const blob=new Blob(REC.chunks,{type:REC.mime.split(';')[0]});
  try{ await store.dl.save({filename:slug(REC.title)+'-timelapse.'+REC.ext,data:blob}); btn.textContent='Saved'; }
  catch(err){ btn.textContent=(err&&err.code==='too_large')?'Too large to save here':'Not saved'; }
  setTimeout(()=>{ btn.textContent='Record time-lapse'; btn.disabled=false; },2500);
}
$('rec').addEventListener('click',()=>{ if(REC.on) stopRec(); else startRec(); });

