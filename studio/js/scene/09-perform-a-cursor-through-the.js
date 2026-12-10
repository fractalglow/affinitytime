/* ================= perform: a cursor through the piece, a reading in time ================= */
const PERF={run:false,t0:0,dur:120,raf:0,ac:null,voices:null,img:null,dark:null,W:0,H:0,work:null};
function perfBands(H){ const w=PERF.work; if(w&&w.format==='leporello'){ const ys=[70,96.7,123.4,150.1,176.8,203.5,230.2]; return ys.map(y=>[Math.round((y-13)/300*H),Math.round((y+13)/300*H)]); }
  const n=7, b=[]; for(let k=0;k<n;k++) b.push([Math.round(H*k/n),Math.round(H*(k+1)/n)]); return b; }
function openPerform(){ const w=store.works.get(P.workId); if(!w) return; PERF.work=w; stopPerform();
  $('perfTitle').textContent=w.title||'Untitled'; $('perfView').hidden=false; $('perfMsg').textContent=''; $('perfSave').disabled=!store.db||store.canWrite===false;
  const src=P.eng.paint, cv=$('perfCanvas'), W=Math.min(1600,src.width), H=Math.round(src.height*W/src.width); cv.width=W; cv.height=H;
  const g=cv.getContext('2d'); g.drawImage(src,0,0,W,H); PERF.img=g.getImageData(0,0,W,H); PERF.W=W; PERF.H=H;
  const d=PERF.img.data, D=new Float32Array(W*H); let paper=0, n=0; for(let i=0;i<W*H;i+=97){ const l=(d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11); paper=Math.max(paper,l); }
  for(let i=0;i<W*H;i++){ const l=d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11; D[i]=Math.max(0,1-l/(paper||255)); } PERF.dark=D; PERF.bands=perfBands(H);
  drawPerf(0); renderReadings(); $('perfGo').focus(); }
function drawPerf(f){ const cv=$('perfCanvas'), g=cv.getContext('2d'); g.putImageData(PERF.img,0,0); const x=f*PERF.W;
  g.save(); g.fillStyle='rgba(42,79,138,0.10)'; g.fillRect(0,0,x,PERF.H); g.strokeStyle='rgba(164,73,42,0.9)'; g.lineWidth=Math.max(1.5,PERF.W/700); g.beginPath(); g.moveTo(x,0); g.lineTo(x,PERF.H); g.stroke(); g.restore(); }
function readColumn(x){ const W=PERF.W, D=PERF.dark, out=[]; x=Math.max(0,Math.min(W-1,Math.round(x)));
  for(const [y0,y1] of PERF.bands){ let s=0, sy=0; for(let y=y0;y<y1;y++){ let v=0; for(let dx=-2;dx<=2;dx++){ const xx=Math.max(0,Math.min(W-1,x+dx)); v+=D[y*W+xx]; } v/=5; v=v>0.12?v:0; s+=v; sy+=v*y; }
    const h=y1-y0; out.push({amt:Math.min(1,s/(h*0.18)),pos:s>0?1-((sy/s)-y0)/h:0.5}); }
  return out; }
function perfAudio(){ if(PERF.ac) return true; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
  try{ const ac=new AC(), master=ac.createGain(); master.gain.value=0.16; master.connect(ac.destination);
    const base=[392,330,294,262,220,196,131];   // one voice per band; the bottom (t) is the low drone
    PERF.voices=base.map((f,k)=>{ const o=ac.createOscillator(), g=ac.createGain(); o.type=k===6?'triangle':'sine'; o.frequency.value=f; g.gain.value=0; o.connect(g); g.connect(master); o.start(); return {o,g,f}; });
    PERF.ac=ac; PERF.master=master; return true; }catch(e){ return false; } }
function perfTick(){ if(!PERF.run) return; const f=Math.min(1,(performance.now()-PERF.t0)/(PERF.dur*1000)); drawPerf(f);
  const sec=Math.round(f*PERF.dur); $('perfTime').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  if(PERF.ac && $('perfSound').checked){ const col=readColumn(f*PERF.W), now=PERF.ac.currentTime;
    PERF.voices.forEach((v,k)=>{ const c=col[k]||{amt:0,pos:0.5}; v.g.gain.setTargetAtTime(c.amt*(k===6?0.5:0.9),now,0.08); v.o.frequency.setTargetAtTime(v.f*Math.pow(2,(c.pos-0.5)*0.5),now,0.08); }); }
  else if(PERF.ac){ const now=PERF.ac.currentTime; PERF.voices.forEach(v=>v.g.gain.setTargetAtTime(0,now,0.05)); }
  if(f>=1){ stopPerform(true); return; } PERF.raf=requestAnimationFrame(perfTick); }
function stopPerform(finished){ PERF.run=false; cancelAnimationFrame(PERF.raf); const b=$('perfGo'); if(b){ b.textContent=finished?'Again':'Begin'; b.setAttribute('aria-pressed','false'); }
  if(PERF.ac){ const now=PERF.ac.currentTime; PERF.voices.forEach(v=>v.g.gain.setTargetAtTime(0,now,0.1)); } if(finished) $('perfMsg').textContent='That was one reading. If you like, leave yours below.'; }
$('perfGo').addEventListener('click',()=>{ if(PERF.run){ stopPerform(); return; }
  if($('perfSound').checked && !perfAudio()) $('perfMsg').textContent='This browser can’t make sound here; the cursor will still run.';
  if(PERF.ac && PERF.ac.state==='suspended') PERF.ac.resume().catch(()=>{});
  PERF.dur=+$('perfLen').value||120; PERF.t0=performance.now(); PERF.run=true; $('perfGo').textContent='Stop'; $('perfGo').setAttribute('aria-pressed','true'); $('perfMsg').textContent=''; perfTick(); });
$('perfSound').addEventListener('change',()=>{ if($('perfSound').checked){ if(!perfAudio()) $('perfMsg').textContent='This browser can’t make sound here.'; else if(PERF.ac.state==='suspended') PERF.ac.resume().catch(()=>{}); } });
const closePerf=()=>{ stopPerform(); $('perfView').hidden=true; };
$('perfClose').addEventListener('click',closePerf);
$('perfView').addEventListener('click',e=>{ if(e.target===$('perfView')) closePerf(); });
addEventListener('keydown',e=>{ if(!$('perfView').hidden && e.key==='Escape') closePerf(); });
$('perfBtn').addEventListener('click',openPerform);
$('perfWords').addEventListener('input',()=>{ $('perfSave').disabled=!$('perfWords').value.trim()||!store.db||store.canWrite===false; });
$('perfSave').addEventListener('click',async()=>{ const t=$('perfWords').value.trim().slice(0,800); if(!t||!store.db||!PERF.work) return; $('perfSave').disabled=true;
  try{ await store.db.collection('requests').add({kind:'reading',work:PERF.work.id,text:t,dur:PERF.dur,sound:!!$('perfSound').checked,by:store.uid||null,at:Date.now(),status:'new'});
    $('perfWords').value=''; $('perfMsg').textContent='Left with the piece. Claude will read it.'; }
  catch(e){ $('perfMsg').textContent='That didn’t save. Leaving a reading needs at least Contributor access.'; $('perfSave').disabled=false; } });
async function renderReadings(){ const ul=$('perfReadings'); if(!ul||!PERF.work) return; ul.textContent='';
  const list=(store.reqs||[]).filter(r=>r.kind==='reading'&&r.work===PERF.work.id); if(!list.length) return;
  let names={}; try{ if(store.user){ const ids=[...new Set(list.map(r=>r.by).filter(Boolean))].slice(0,60); if(ids.length) names=await store.user.profiles(ids)||{}; } }catch(e){}
  for(const r of list){ const li=document.createElement('li'); const p=document.createElement('div'); p.textContent=String(r.text||''); const by=document.createElement('div'); by.className='by';
    by.textContent=((names[r.by]&&names[r.by].name)||'Someone')+' · '+fmtDate(r.at)+(r.reply?' · Claude: '+String(r.reply).slice(0,300):''); li.append(p,by); ul.append(li); } }
/* the mode for the next piece */
const MODE_NOTES={rehearsed:'Rehearsed: Claude composes the piece and checks it in previews first, then paints the corrected version for you. The earlier states are kept under Process.',
  live:'Live: Claude paints one pass, looks at the real result, writes down what it sees, and only then decides the next pass. Nothing is prepared out of sight, and mistakes stay in.'};
function renderModeSet(){ const m=(store.settings&&store.settings.mode)==='live'?'live':'rehearsed';
  document.querySelectorAll('#modeSeg button').forEach(b=>{ b.setAttribute('aria-pressed',String(b.dataset.m===m)); b.disabled=!store.canEdit; }); $('modeNote').textContent=MODE_NOTES[m]+(store.canEdit?'':' Only the studio’s owner can change this.'); }
document.querySelectorAll('#modeSeg button').forEach(b=>b.addEventListener('click',async()=>{ if(!store.db||!store.canEdit) return;
  const prev=store.settings; store.settings=Object.assign({},store.settings||{},{mode:b.dataset.m}); renderModeSet();
  try{ await store.db.doc('studio/settings').set({mode:b.dataset.m,at:Date.now()}); }catch(e){ store.settings=prev; renderModeSet(); } }));
renderModeSet();

