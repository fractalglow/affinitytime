/* ================= data: the studio's shared store ================= */
const store={seenQueued:new Set(),settings:null,db:null,user:null,uid:null,canWrite:null,works:new Map(),now:null,following:true,unsubPasses:null,passCounts:new Map(),firstPasses:true,reqs:[],localPasses:new Set(),canEdit:false};
let passCache=[];
let lastStatus='';
function setStatus(text,live){ const key=text+'|'+!!live; if(key===lastStatus) return; lastStatus=key; $('statusText').textContent=text; $('liveDot').classList.toggle('live',!!live); }
function fmtDate(ms){ if(!ms) return ''; try{ return new Date(ms).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}); }catch(e){ return ''; } }
function workMeta(w){ const parts=[]; if(w.mediumLabel) parts.push(w.mediumLabel); else if(w.medium) parts.push(Engine.MEDIUM_NAMES[w.medium]||w.medium);
  // a written label usually already names its support ("… on hot-press paper"): only add the ground when it doesn't
  const g=Engine.GROUNDS[w.ground], lab=String(w.mediumLabel||'').toLowerCase();
  const named=w.mediumLabel && (/\bon\b|\bprinted\b/.test(lab) || (g && lab.includes(g.label.toLowerCase())));
  if(g && !named) parts.push(/^Japanese/.test(g.label)?g.label:g.label.toLowerCase()); return parts.join(' on '); }
function updateStatus(){
  if(!store.db){ return; }
  const w=store.works.get(P.workId);
  if(!w){ if(!store.works.size) setStatus('The easel is ready',false); return; }
  const isLive=store.now && store.now.work===P.workId;
  if(P.catchUp.length) setStatus('Catching up on the strokes so far…',false);
  else if(P.userTurn) setStatus(UT.mode==='say'?'Your turn: say it in words':'Your turn: paint on the canvas',true);
  else if(P.painting && isLive && P.who==='you') setStatus('Your strokes',true);
  else if(P.painting && isLive && P.surf!=='canvas') setStatus('Sketching a study',true);
  else if(P.painting && isLive) setStatus('Painting now',true);
  else if(isLive && store.now && store.now.state==='looking') setStatus('Claude is stepping back to look',true);
  else if(isLive && store.now && store.now.turn==='you' && w.status!=='finished') setStatus('Your turn, whenever you like',true);
  else if(P.painting) setStatus('Replaying',false);
  else if(isLive && w.status==='painting') setStatus('Claude is thinking about the next pass',true);
  else if(w.status==='finished') setStatus('Finished '+fmtDate(w.finished),false);
  else setStatus('In progress',false);
}
function updateProgress(){ try{ syncEaselInlay(); }catch(e){} $('progress').textContent=P.total?('Stroke '+Math.min(P.done,P.total)+' of '+P.total):''; { const rw=store.works.get(P.workId)||{}; $('replay').disabled=!(P.total||rw.obj||rw.film||(rw.making&&rw.making.video)||rw._still||(!rw.film&&rw.status==='finished'&&(rw.hires||rw.thumb)&&!passCache.length&&!store.firstPasses)); } $('skip').hidden=!(P.qi<P.items.length||P.seq.length||cur); }
function renderHeader(){
  const w=store.works.get(P.workId);
  if(w){ $('workTitle').textContent=w.title||'Untitled'; $('workMeta').textContent=[workMeta(w), w.concept?'':null].filter(Boolean).join(' · ')||'—'; }
  $('toLive').hidden=!(store.now && store.now.work && store.now.work!==P.workId);
  if(w){ const live=w.mode==='live'; $('modeLine').hidden=false; const mp=$('modePill'); mp.className='mpill'+(live?' live':''); mp.textContent=live?'Live · nothing hidden':'Rehearsed';
    mp.title=live?'Painted pass by pass, looking in the open between passes. Nothing was prepared out of sight.':'Composed and checked in previews before you saw it. Earlier states are kept in the process.'; }
  updateStatus();
}

const POLE_R0=new V3(0.55,-1,0.25), POLE_L0=new V3(-0.7,-1,0.2);
const isWeave=w=>!!w && (w.medium==='weave'||w.ground==='warp'||(Array.isArray(w.media)&&w.media.includes('weave')));
function setStation(s){
  station=s; (s==='loom'?loomFront:front).add(supportGroup);
  if(s==='loom'){ painterRig.position.set(LOOM_T.x,0,LOOM_T.z); painterRig.rotation.y=LOOM_T.ry; } else { painterRig.position.set(0,0,0); painterRig.rotation.y=0; }
  painterRig.updateMatrixWorld(true);
  poleR.copy(POLE_R0).applyAxisAngle(Y_AXIS,painterRig.rotation.y); poleL.copy(POLE_L0).applyAxisAngle(Y_AXIS,painterRig.rotation.y);
  clamp3.visible=(s!=='loom');
}
function selectWork(id,{follow}={}){
  if(follow!=null) store.following=follow;
  if(!id || id===P.workId){ renderHeader(); renderGallery(); return; }
  const w=store.works.get(id); if(!w) return;
  if(store.unsubPasses){ store.unsubPasses(); store.unsubPasses=null; }
  if(WORK.active||WORK.saved) workStop();
  P.workId=id; cur=null; resetPlayer();
  const longPx=mobile()?1024:1280;
  P.physics=w.physics||1;
  P.eng=new Engine({createCanvas:mkCanvas,format:w.format||'portrait',ground:w.ground||'linen',tone:w.tone||undefined,longPx,seed:(w.seed||7),physics:P.physics,medium:w.medium,metal:isMetal(w)});
  typeDesk.visible=(w.medium==='type'||(Array.isArray(w.media)&&w.media.includes('type'))); setRibbon(w.ribbon); setTrayMode(w.medium==='mosaic'); if(!typeDesk.visible) paletteG.visible=(view!=='canvas');
  setStation(isWeave(w)?'loom':'easel');
  drawObjPhoto(w);
  { const hasUV=!!(w.obj&&w.obj.uv); document.getElementById('uvLine').hidden=!hasUV; if(!hasUV&&uvOn) applyUV(false); }
  document.getElementById('filmLine').hidden=!(w.film||(w.making&&w.making.video)); if(w.film){ document.getElementById('filmBtn').textContent=w.film.label||'Watch it: about three and a half minutes, with sound'; if(!w.obj) drawStill(w); } else if(w.making&&w.making.video){ document.getElementById('filmBtn').textContent=w.making.label||'Watch it being made'; }
  if(w.obj && w.obj.kind==='forged') startForged(w);   /* a forged piece is shown being made, at the forge */
  buildSupport(P.eng); P.paintDirty=true; P.hDirty=2;
  P.tip.copy(canvasPoint(P.eng.uw*0.5,P.eng.uh*0.9,0.08));
  if(view==='canvas') setView('canvas');
  store.passCounts=new Map(); store.firstPasses=true; passCache=[]; store.seenQueued=new Set();
  const db=store.db;
  store.unsubPasses=passesOf(w).orderBy('seq').onSnapshot(snap=>{
    const docs=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.seq||0)-(b.seq||0));
    for(const d of docs){
      const had=store.passCounts.get(d.id);
      const strokes=Array.isArray(d.strokes)?d.strokes:[];
      if(had==null && store.localPasses.has(d.id)){ store.passCounts.set(d.id,strokes.length); passCache.push(d); P.total+=strokes.length; P.done+=strokes.length; continue; }
      if(had==null){
        const animate=!store.firstPasses || (store.now && store.now.work===id && (Number(d.seq)||0)>watchedUpto(id));   // live: pick up where this viewer left off
        P.queuedSeq=Math.max(P.queuedSeq||0,Number(d.seq)||0);
        queueItems(itemsFromPass(d),animate); if(d.seen) store.seenQueued.add(d.id);
        store.passCounts.set(d.id,strokes.length); passCache.push(d);
      } else if(d.seen && !store.seenQueued.has(d.id)){ store.seenQueued.add(d.id); queueItems([{type:'look',text:String(d.seen).slice(0,600)}],true);
      } else if(strokes.length>had){
        const extra={seq:d.seq,strokes:strokes.slice(had)}; const items=itemsFromPass(extra).map((it,i)=>{ if(it.type==='stroke') it.idx=(Number(d.seq)||0)*10000+had+i; return it; });
        queueItems(items,true); store.passCounts.set(d.id,strokes.length);
        const pc=passCache.find(p=>p.id===d.id); if(pc) pc.strokes=strokes;
      }
    }
    if(!snap.metadata || !snap.metadata.fromCache) store.firstPasses=false;
    /* a finished picture made outside the studio (the daily works) has no strokes, no object and no film: its image stands on the easel */
    if(!docs.length && !w.obj && !w.film && w.status==='finished' && (w.hires||w.thumb) && P.workId===id && !w._still){ w._still=true; drawObjPhoto(w); }
    updateProgress(); updateStatus();
  },err=>{ setStatus('The strokes for this painting could not be loaded.',false); });
  renderHeader(); renderGallery();
}
/* how far this viewer has watched a work: the last pass they saw painted through. Coming back to a work in progress,
   the passes already watched are laid down at once and the rest are painted as they happen. (An older version kept a
   single flag, set at the first pause between passes, so returning mid-piece skipped straight to the end.) */
function watchedUpto(id){ try{ const v=localStorage.getItem('nls-upto-'+id); if(v!=null) return Number(v)||0; if(localStorage.getItem('nls-seen-'+id)==='1'){ const w=store.works.get(id); if(w&&w.status==='finished') return 1e9; } }catch(e){} return 0; }
function markWatched(id,seq){ try{ if(seq>watchedUpto(id)) localStorage.setItem('nls-upto-'+id,String(seq)); }catch(e){} }
/* a time piece has no strokes either: its still stands on the easel, and Replay (or Watch) plays it */
function drawStill(w){ drawObjPhoto(Object.assign({},w,{obj:w.obj||{kind:'film'}})); }
document.getElementById('filmBtn').addEventListener('click',()=>{ const w=store.works.get(P.workId); if(w&&!w.film&&w.making&&w.making.video){ VID.open({title:w.title,film:w.making}); return; } if(w&&w.film){ if(w.film.video) VID.open(w); else openFilm(w); } });
/* a ceramic or other object has no strokes to replay: its photograph stands on the easel */
function drawObjPhoto(w){ if(!w||!(w.obj||w._still)||!w.thumb) return; const id=w.id, im=new Image(); im.crossOrigin='anonymous';
  im.onload=()=>{ if(P.workId!==id||!P.eng) return; const c=P.eng.ctx, W=P.eng.pw, H=P.eng.ph, k=Math.min(W/im.width,H/im.height); c.drawImage(im,(W-im.width*k)/2,(H-im.height*k)/2,im.width*k,im.height*k); P.paintDirty=true; P.hDirty=2; }; im.src=(w._still&&w.hires)||w.thumb; }
/* replaying a pot plays its making on the easel: each state from the process in turn (wet, dry, glazed, fired) */
let objShow=0;
async function replayObject(w){
  const id=w.id, run=++objShow; let docs=[];
  try{ const snap=await store.db.collection('works/'+id+'/process').orderBy('seq').get(); docs=snap.docs.map(d=>d.data()).filter(d=>d.image); }catch(e){}
  if(!docs.length){ drawObjPhoto(w); return; }
  const load=src=>new Promise(res=>{ const im=new Image(); im.crossOrigin='anonymous'; im.onload=()=>res(im); im.onerror=()=>res(null); im.src=src; });
  const ims=await Promise.all(docs.map(d=>load(d.image)));
  for(let i=0;i<docs.length;i++){
    if(run!==objShow||P.workId!==id||!P.eng) return; const im=ims[i]; if(!im) continue;
    const c=P.eng.ctx, W=P.eng.pw, H=P.eng.ph, k=Math.min(W/im.width,H/im.height);
    for(let f=1;f<=12;f++){ if(run!==objShow||P.workId!==id) return; c.globalAlpha=f/12; c.drawImage(im,(W-im.width*k)/2,(H-im.height*k)/2,im.width*k,im.height*k); c.globalAlpha=1; P.paintDirty=true; P.hDirty=2; await new Promise(r=>setTimeout(r,40)); }
    $('progress').textContent=(docs[i].label||'')+' · '+(i+1)+' of '+docs.length;
    await new Promise(r=>setTimeout(r,2200));
  }
  if(run===objShow&&P.workId===id){ drawObjPhoto(w); $('progress').textContent=''; }
}
function replay(){
  if(!P.eng) return;
  { const w=store.works.get(P.workId); if(w&&w.making&&w.making.video){ VID.open({title:w.title,film:w.making}); return; } if(w&&w.film){ if(w.film.video) VID.open(w); else openFilm(w); return; } if(w&&w.obj&&w.obj.kind==='forged'){ startForged(w); return; } if(w&&!w.obj&&!w.film&&!passCache.length&&w.status==='finished'&&(w.hires||w.thumb)) w._still=true; if(w&&(w.obj||w._still)){ resetPlayer(); P.eng.reset(); P.paintDirty=true; P.hDirty=2; replayObject(w); return; } }
  cur=null; const all=[]; passCache.slice().sort((a,b)=>(a.seq||0)-(b.seq||0)).forEach(p=>all.push(...itemsFromPass(p)));
  resetPlayer(); P.eng.reset(); drawObjPhoto(store.works.get(P.workId)); P.paintDirty=true; P.hDirty=2; queueItems(all,true); updateProgress(); hangWorks();
}
function skipAhead(){
  // finish any stroke already under way or about to start, so nothing is dropped
  [cur,...P.seq].filter(x=>x&&x.k==='paint').forEach(x=>{ x.st.sf.eng.render(x.st,(x.t||0)/x.dur,1); markDirty(x.st.sf); P.done++; });
  cur=null; P.seq=[];
  const rest=P.items.slice(P.qi); P.qi=P.items.length; rest.forEach(it=>P.catchUp.push(it)); updateProgress();
}

(async function connect(){
  const C=window.claude;
  if(!C || typeof C.use!=='function'){ setStatus('Open this page on claude.ai to watch the studio live',false); return; }
  const timer=setTimeout(()=>{ if(!store.works.size) setStatus('The studio can’t be reached yet. Check your connection.',false); },10000);
  const db=await C.use('db');
  if(!db){ clearTimeout(timer); setStatus('Sign in to claude.ai to watch the studio live',false); $('workMeta').textContent='The live studio needs a signed-in viewer.'; return; }
  store.db=db; try{ WORN.setDb(db); }catch(e){}
  try{ store.dl=await C.use('downloads'); }catch(e){ store.dl=null; }
  try{ const user=await C.use('user'); if(user){ store.user=user; try{ store.canEdit=!!(await user.canEdit()); }catch(e){} try{ store.uid=await user.id(); }catch(e){} try{ store.canWrite=await user.can('data.write'); }catch(e){} } }catch(e){}
  if(store.canWrite===false){ $('sendIdea').disabled=true; $('formMsg').textContent='Suggestions need Contributor access. Ask the owner to share this page with you as a Contributor.'; }
  db.doc('studio/now').onSnapshot(s=>{ clearTimeout(timer); store.now=s.exists?s.data():null;
    if(store.following && store.now && store.now.work) selectWork(store.now.work); renderHeader(); renderGallery();
    if(!store.now && !store.works.size) setStatus('The easel is ready',false); },
    ()=>{});
  db.collection('works').onSnapshot(snap=>{ clearTimeout(timer); store.works=new Map(snap.docs.map(d=>[d.id,{id:d.id,...d.data()}]));
    if(!P.workId){ const id=(store.now&&store.now.work)||[...store.works.values()].sort((a,b)=>(b.started||0)-(a.started||0))[0]?.id; if(id) selectWork(id); }
    if(!store.works.size){ setStatus('The easel is ready',false); $('workTitle').textContent=STUDIO_NAME; $('workMeta').textContent='No paintings yet. Suggest a theme to get Claude started.'; }
    renderHeader(); renderGallery(); hangWorks(); try{ WORN.update(); }catch(e){ console.warn(e); } },
    ()=>setStatus('The gallery could not be loaded.',false));
  db.doc('studio/settings').onSnapshot(s=>{ store.settings=s.exists?s.data():null; renderModeSet(); },()=>{});
  renderModeSet();
  db.collection('requests').orderBy('at','desc').limit(80).onSnapshot(snap=>{ store.reqs=snap.docs.map(d=>({id:d.id,...d.data()})); renderReqs(); if(!$('perfView').hidden) renderReadings(); },()=>{});
})();

