/* ================= process: the states a piece went through ================= */
const PROC={list:[],i:0,work:null};
const KIND_LABEL={rejected:'An earlier state, not kept',test:'A test on the scrap sheet',seen:'What Claude saw',final:'The finished piece',pass:'A pass, replayed',yours:'Your pass, replayed'};
function roman(n){ n=Math.max(1,n|0); const T=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let r=''; for(const [v,c] of T){ while(n>=v){ r+=c; n-=v; } } return r; }
let procTimer=null;
function stopPlay(){ if(procTimer){ clearInterval(procTimer); procTimer=null; } const b=$('procPlay'); if(b){ b.setAttribute('aria-pressed','false'); b.textContent='Play the states'; } }
function buildStrip(){ const st=$('procStrip'); st.textContent='';
  PROC.list.forEach((e,i)=>{ const b=document.createElement('button'); b.type='button'; b.setAttribute('role','listitem'); b.setAttribute('aria-label','State '+roman(i+1)+(e.label?': '+e.label:''));
    const im=document.createElement('img'); im.alt=''; im.loading='lazy'; im.src=e.image; const n=document.createElement('span'); n.textContent=e.kind==='final'?'Final':roman(i+1);
    b.append(im,n); b.addEventListener('click',()=>{ stopPlay(); PROC.i=i; showProc(); }); st.append(b); }); }
async function openProcess(w){
  PROC.work=w; PROC.list=[]; PROC.i=0; $('procTitle').textContent=w.title||'Untitled'; $('procKicker').textContent=w.mode==='live'?'States · what Claude saw between passes':'States · rehearsed';
  $('procView').hidden=false; $('procImg').removeAttribute('src'); $('procLabel').textContent='Loading…'; $('procNote').textContent=''; $('procCount').textContent=''; $('procClose').focus();
  let docs=[]; try{ const snap=await store.db.collection('works/'+w.id+'/process').orderBy('seq').get(); docs=snap.docs.map(d=>d.data()); }catch(e){}
  PROC.list=docs.filter(d=>d&&d.image);
  if(w.thumb) PROC.list.push({kind:'final',image:w.thumb,note:w.mode==='live'?'The finished piece, exactly as it was painted in front of you.':(PROC.list.length?'The finished piece. Everything before this was seen only by Claude until now.':NO_STATES_NOTE)});
  $('procReplay').hidden=!store.db;
  if(!PROC.list.length){ $('procLabel').textContent='No saved states. Replaying every pass…'; replayStates(); return; }
  PROC.i=0; buildStrip(); showProc(); }
function showProc(){ const e=PROC.list[PROC.i]; if(!e) return; $('procImg').src=e.image; $('procImg').alt=(KIND_LABEL[e.kind]||'State')+(e.after?' after pass '+e.after:'');
  $('procLabel').textContent=e.label||((KIND_LABEL[e.kind]||'State')+(e.kind==='seen'&&e.after?' after pass '+String(e.after).replace(/^p0*/,''):'')); $('procNote').textContent=e.note||'';
  $('procCount').textContent='State '+roman(PROC.i+1)+' of '+roman(PROC.list.length); $('procPrev').disabled=PROC.i<=0; $('procNext').disabled=PROC.i>=PROC.list.length-1;
  $('procPlay').hidden=PROC.list.length<2;
  [...$('procStrip').children].forEach((b,i)=>{ b.setAttribute('aria-current',String(i===PROC.i)); if(i===PROC.i) try{ b.scrollIntoView({block:'nearest',inline:'nearest'}); }catch(e){} }); }
/* every pass of any work, replayed from its strokes: states for works with no saved looks, and for the person's own passes */
let replayBusy=false;
async function replayStates(){ const w=PROC.work; if(!w||!store.db||replayBusy) return; replayBusy=true; stopPlay(); const btn=$('procReplay'); btn.disabled=true;
  try{
    let passes; if(w.id===P.workId && passCache.length) passes=passCache.slice(); else { const snap=await passesOf(w).orderBy('seq').get(); passes=snap.docs.map(d=>({id:d.id,...d.data()})); }
    passes=passes.filter(p=>p.surface!=='sketch').sort((a,b)=>(a.seq||0)-(b.seq||0));
    if(!passes.length){ btn.textContent='No passes yet'; return; }
    const eng=new Engine({createCanvas:mkCanvas,format:w.format||'portrait',ground:w.ground||'linen',tone:w.tone||undefined,longPx:mobile()?640:900,seed:w.seed||7,physics:w.physics||1,medium:w.medium,metal:isMetal(w)});
    const list=[]; let t0=performance.now();
    for(let k=0;k<passes.length;k++){ const p=passes[k]; btn.textContent='Replaying pass '+(k+1)+' of '+passes.length+'…';
      eng.beginPass(p); const S=Array.isArray(p.strokes)?p.strokes:[];
      for(let i=0;i<S.length;i++){ const st=S[i]; if(isStroke(st)) eng.paintStroke(st,(Number(p.seq)||0)*10000+i);
        if(performance.now()-t0>30){ await new Promise(r=>setTimeout(r,0)); t0=performance.now(); } }
      const mine=p.author==='you';
      if(!S.length && !p.words) continue;
      list.push({kind:mine?'yours':'pass',after:'p'+String(p.seq).padStart(2,'0'),image:eng.paint.toDataURL('image/jpeg',0.84),
        label:p.words?('Pass '+p.seq+': your words'):('Pass '+p.seq+(mine?', yours':'')),note:String(p.words?p.note:(p.seen||p.note||'')).slice(0,400)}); }
    PROC.list=list; PROC.i=list.length-1; buildStrip(); showProc(); btn.textContent='Every pass, replayed';
  }catch(e){ btn.textContent='Couldn’t replay this one'; }
  finally{ replayBusy=false; btn.disabled=false; } }
$('procReplay').addEventListener('click',replayStates);
$('procPlay').addEventListener('click',()=>{ if(procTimer){ stopPlay(); return; }
  if(PROC.i>=PROC.list.length-1) { PROC.i=0; showProc(); }
  const b=$('procPlay'); b.setAttribute('aria-pressed','true'); b.textContent='Pause';
  procTimer=setInterval(()=>{ if(PROC.i>=PROC.list.length-1){ stopPlay(); return; } PROC.i++; showProc(); },1700); });
$('procPrev').addEventListener('click',()=>{ stopPlay(); if(PROC.i>0){ PROC.i--; showProc(); } });
$('procNext').addEventListener('click',()=>{ stopPlay(); if(PROC.i<PROC.list.length-1){ PROC.i++; showProc(); } });
const closeProc=()=>{ stopPlay(); $('procView').hidden=true; };
$('procClose').addEventListener('click',closeProc);
$('procView').addEventListener('click',e=>{ if(e.target===$('procView')) closeProc(); });
addEventListener('keydown',e=>{ if($('procView').hidden) return; if(e.key==='Escape') closeProc(); if(e.key==='ArrowLeft') $('procPrev').click(); if(e.key==='ArrowRight') $('procNext').click(); });
$('procBtn').addEventListener('click',()=>{ const w=store.works.get(P.workId); if(w&&store.db) openProcess(w); });
