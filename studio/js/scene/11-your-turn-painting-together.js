/* ================= your turn: painting together ================= */
const TOOLS={oil:[['round','Round brush'],['flat','Flat brush'],['filbert','Filbert'],['knife','Palette knife'],['blend','Blend (dry brush)'],['glaze','Glaze (drag a shape)'],['scratch','Scratch back']],
  acrylic:[['round','Round brush'],['flat','Flat brush'],['knife','Palette knife'],['glaze','Glaze (drag a shape)'],['scratch','Scratch back']],
  gouache:[['round','Round brush'],['flat','Flat brush']],
  watercolor:[['soft','Soft wet brush (forgiving)'],['round','Brush'],['wash','Wash (drag a shape)'],['dry','Dry brush'],['lift','Lift with a damp brush'],['spatter','Spatter'],['mask','Masking fluid'],['unmask','Peel off masking (tap)']],
  ink:[['pen','Pen'],['brush','Brush'],['wash','Wash (drag a shape)']],
  pastel:[['stick','Tip'],['side','Side of the stick'],['blend','Blend with a finger']],
  charcoal:[['stick','Stick'],['side','Side'],['smudge','Smudge'],['eraser','Kneaded eraser']],
  graphite:[['pencil','Pencil']],
  weave:[['tabby','Weave wool into an area (drag a shape)'],['soumak','Soumak cord (drag a line)'],['rya','Knotted pile (drag along a row)']],
  cyan:[['coat','Brush on sensitizer (drag a shape)'],['lay','Lay something on the sheet (draw its outline; size = how tall it stands)'],['leaf','Lay a leaf or lace (half-transparent; draw its outline)'],['draw','Paint a line on glass'],['move','Nudge something lying there (drag from it)'],['expose','Let the sun in (tap where the sun is; size = minutes)'],['lift','Take everything off (tap)'],['wash','Wash it out (tap)']],
  marble:[['drop','Drop colour (tap; size = drop)'],['scatter','Sprinkle small drops (drag)'],['tine','Stylus (drag a line)'],['rake','Rake (drag a line; size = tine spacing)'],['swirl','Swirl (drag out from the centre)'],['pull','Lay the paper: the one pull (tap)']],
  etch:[['needle','Needle through the ground (draw)'],['drypoint','Drypoint (draw)'],['burnish','Burnisher (draw)'],['scrape','Scraper (draw)'],['stop','Stop-out varnish (drag a shape)'],['ground','Lay fresh ground (tap)'],['aquatint','Aquatint over the open plate (tap)'],['bite','Into the acid (tap; size = minutes)'],['clean','Clean the plate (tap)'],['ink','Ink the plate (tap)'],['wipe','Wipe (tap)'],['print','Pull a proof (tap)']]};
const SWATCH=['#f4f1ea','#f2b705','#c79a3b','#c8261d','#8e1b2c','#2a3f9e','#2d7fb8','#0f5c4d','#8a4524','#1f1c1a'];
const UT={strokes:[],snaps:[],marks:[],base:null,drawing:null,seqGuess:0,mode:'say'};
SWATCH.forEach((c,i)=>{ const b=document.createElement('button'); b.type='button'; b.id='tsw-'+i; b.style.background=c; b.setAttribute('aria-label','Color '+c); b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{ $('tColor').value=c; document.querySelectorAll('#tSwatches button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); }); $('tSwatches').append(b); });
function fillTools(){ const m=$('tMedium').value, sel=$('tTool'); sel.textContent=''; (TOOLS[m]||[]).forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; sel.append(o); }); }
$('tMedium').addEventListener('change',fillTools); fillTools();
$('tSize').addEventListener('input',()=>{ $('tSizeVal').textContent=$('tSize').value; });
function snapEngine(e){ const c=mkCanvas(e.pw,e.ph); c.getContext('2d').drawImage(e.paint,0,0); const h=mkCanvas(e.height.width,e.height.height); h.getContext('2d').drawImage(e.height,0,0);
  const m=mkCanvas(e.pw,e.ph); m.getContext('2d').drawImage(e.maskC,0,0); return {c,h,m,maskOn:e.maskOn,wet:e.wet.slice(),half:e.half.slice(),md:e.snapMedia?e.snapMedia():null}; }
function restoreEngine(e,sn){ if(sn.md&&e.loadMedia) e.loadMedia(sn.md); const x=e.ctx; x.globalAlpha=1; x.globalCompositeOperation='copy'; x.drawImage(sn.c,0,0); x.globalCompositeOperation='source-over';
  const hh=e.hctx; hh.setTransform(1,0,0,1,0,0); hh.globalAlpha=1; hh.globalCompositeOperation='copy'; hh.drawImage(sn.h,0,0); hh.globalCompositeOperation='source-over';
  e.mkctx.clearRect(0,0,e.pw,e.ph); e.mkctx.drawImage(sn.m,0,0); e.maskOn=sn.maskOn; e.wet.set(sn.wet); e.half.set(sn.half); P.paintDirty=true; P.hDirty=2; }
function setTurnCount(){
  if(UT.mode==='say'){ const t=$('tWords').value.trim(); $('turnCount').textContent=t?t.length+' / 1000':'Say it in words'; $('tUndo').hidden=true; $('tDone').disabled=!t; $('tDone').textContent='Hand back with words'; return; }
  const n=UT.strokes.filter(s=>!s.prewet).length; $('turnCount').textContent=n?(n+(n===1?' stroke':' strokes')):'No strokes yet'; $('tUndo').hidden=false; $('tUndo').disabled=!n; $('tDone').disabled=!n; $('tDone').textContent='Hand back to Claude'; }
function setTurnMode(m){ if(m==='paint' && UT.mode==='say' && !UT.base){ UT.base=snapEngine(P.eng); }
  UT.mode=m; document.querySelectorAll('#tMode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
  $('tSay').hidden=(m!=='say'); $('tPaint').hidden=(m!=='paint'); setTurnCount(); if(m==='say') setTimeout(()=>$('tWords').focus(),30); }
document.querySelectorAll('#tMode button').forEach(b=>b.addEventListener('click',()=>{ if(UT.mode==='paint' && b.dataset.m==='say' && UT.strokes.length){ $('tMsg').textContent='Undo your strokes or hand them back before switching to words.'; return; } $('tMsg').textContent=''; setTurnMode(b.dataset.m); }));
$('tWords').addEventListener('input',setTurnCount);
$('tTool').addEventListener('change',()=>{ if($('tTool').value==='soft' && +$('tSize').value<22){ $('tSize').value=26; $('tSizeVal').textContent='26'; } });
async function enterTurn(){
  const msg=$('tMsg'); $('turnCard').hidden=false; msg.textContent='';
  if(!store.db || !store.canEdit){ msg.textContent='Painting together needs edit access to this page. Ask the owner to share it with you as an Editor.'; $('tDone').disabled=true; return; }
  if(!(store.now && store.now.work===P.workId)){ msg.textContent='Your turn works on the painting that is on the easel now. Tap Back to live first.'; return; }
  skipAhead(); while(P.catchUp.length) stepPlayer(0.016);
  const w=store.works.get(P.workId); if(w && TOOLS[w.medium]){ $('tMedium').value=w.medium; fillTools(); }
  UT.strokes=[]; UT.snaps=[]; UT.marks=[]; UT.base=snapEngine(P.eng); P.eng.beginPass({dry:2});
  UT.seqGuess=Math.max(0,...passCache.map(p=>Number(p.seq)||0))+1;
  P.userTurn=true; setTurnMode(UT.mode||'say'); setView('canvas'); resize(); updateStatus();
}
function leaveTurn(){ P.userTurn=false; UT.drawing=null; $('turnCard').hidden=true; clearOverlay(); resize(); updateStatus(); }
function clearOverlay(){ if(overlayC){ overlayC.getContext('2d').clearRect(0,0,overlayC.width,overlayC.height); overlayDirty=true; } }
$('yourTurn').addEventListener('click',()=>{ if(P.userTurn) return; enterTurn(); });
$('tCancel').addEventListener('click',()=>{ if(UT.base) restoreEngine(P.eng,UT.base); UT.strokes=[]; leaveTurn(); });
$('tUndo').addEventListener('click',()=>{ const sn=UT.snaps.pop(); if(!sn) return; restoreEngine(P.eng,sn); const n=UT.marks.pop(); UT.strokes.length=(n==null?Math.max(0,UT.strokes.length-1):n); setTurnCount(); });
$('tDone').addEventListener('click',async()=>{
  const msg=$('tMsg');
  if(UT.mode==='say'){ const text=$('tWords').value.trim().slice(0,1000); if(!text) return;
    $('tDone').disabled=true; msg.textContent='Handing it back…';
    try{ const seq=Math.max(0,...passCache.map(p=>Number(p.seq)||0))+1, id='u'+Date.now().toString(36);
      const doc={seq,at:Date.now(),author:'you',by:store.uid||null,words:true,note:text,dry:2,strokes:[]};
      store.localPasses.add(id); await store.db.doc('works/'+P.workId+'/passes/'+id).set(doc);
      try{ await store.db.doc('studio/now').update({turn:'claude',handedAt:Date.now()}); }catch(e){}
      $('tWords').value=''; leaveTurn(); showNote(text,'you');
    }catch(err){ msg.textContent=(err&&err.code==='invalid_argument')?'Your account can’t write to this painting. Ask the owner for edit access.':'That didn’t save. Try again in a moment.'; $('tDone').disabled=false; }
    return; }
  if(!UT.strokes.length) return;
  $('tDone').disabled=true; msg.textContent='Handing it back…';
  try{
    const seq=Math.max(0,...passCache.map(p=>Number(p.seq)||0))+1, id='u'+Date.now().toString(36);
    const doc={seq,at:Date.now(),author:'you',by:store.uid||null,note:$('tNote').value.trim().slice(0,300)||null,dry:2,strokes:UT.strokes.slice(0,400)};
    if(JSON.stringify(doc).length>240000){ msg.textContent='That turn is too large to save in one go. Undo a few strokes and try again.'; $('tDone').disabled=false; return; }
    store.localPasses.add(id);
    await store.db.doc('works/'+P.workId+'/passes/'+id).set(doc);
    try{ await store.db.doc('studio/now').update({turn:'claude',handedAt:Date.now()}); }catch(e){}
    $('tNote').value=''; leaveTurn(); showNote(doc.note||'Your marks are on the canvas. Tell Claude in the chat to take a look.', 'you');
  }catch(err){ msg.textContent=(err&&err.code==='invalid_argument')?'Your account can’t write to this painting. Ask the owner for edit access.':'That didn’t save. Try again in a moment.'; $('tDone').disabled=false; }
});
const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
function pickCanvas(e){ const r=el.getBoundingClientRect(); ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(ndc,camera); const h=ray.intersectObject(paintMesh,false)[0]; return h||null; }
function hitUnits(h){ return [h.uv.x*P.eng.uw,(1-h.uv.y)*P.eng.uh]; }
el.addEventListener('pointerdown',e=>{
  if(!P.userTurn || UT.mode!=='paint' || pointers.size>0) return;
  const h=pickCanvas(e); if(!h) return;
  e.stopImmediatePropagation(); el.setPointerCapture(e.pointerId);
  const [u,v]=hitUnits(h); P.lookAt=h.point.clone();
  UT.drawing={id:e.pointerId,p:[u,v],w:[e.pressure&&e.pointerType==='pen'?e.pressure:1],last:[u,v]};
  const t=$('tTool').value;
  if(t==='unmask'){ commitUserStroke(); }
},{capture:true});
el.addEventListener('pointermove',e=>{
  if(!P.userTurn) return;
  const d=UT.drawing;
  if(!d){ const h=pickCanvas(e); if(h) P.lookAt=h.point.clone(); return; }
  if(e.pointerId!==d.id) return; e.stopImmediatePropagation();
  const h=pickCanvas(e); if(!h) return; const [u,v]=hitUnits(h); P.lookAt=h.point.clone();
  if(Math.hypot(u-d.last[0],v-d.last[1])<3) return;
  const g=overlayC.getContext('2d'), k=P.eng.S/2;
  g.strokeStyle=$('tColor').value; g.globalAlpha=0.8; g.lineCap='round'; g.lineJoin='round'; g.lineWidth=Math.max(1.5,(+$('tSize').value)*2*k*0.8);
  g.beginPath(); g.moveTo(d.last[0]*k,d.last[1]*k); g.lineTo(u*k,v*k); g.stroke(); overlayDirty=true;
  d.p.push(u,v); d.w.push(e.pressure&&e.pointerType==='pen'?e.pressure:1); d.last=[u,v];
},{capture:true});
const endUser=e=>{ if(UT.drawing && e.pointerId===UT.drawing.id){ e.stopImmediatePropagation(); commitUserStroke(); } };
el.addEventListener('pointerup',endUser,{capture:true}); el.addEventListener('pointercancel',endUser,{capture:true});
/* smooth a hand-drawn path: even spacing, a moving average, then fewer points */
function softPath(p){ const pts=[]; for(let i=0;i+1<p.length;i+=2) pts.push([p[i],p[i+1]]); if(pts.length<3) return p;
  const even=[pts[0]]; let acc=0; for(let i=1;i<pts.length;i++){ const a=even[even.length-1], b=pts[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L>=6) even.push(b); }
  if(even.length<3) return p; const k=4, sm=even.map((_,i)=>{ let sx=0,sy=0,n=0; for(let j=Math.max(0,i-k);j<=Math.min(even.length-1,i+k);j++){ sx+=even[j][0]; sy+=even[j][1]; n++; } return [sx/n,sy/n]; });
  sm[0]=even[0]; sm[sm.length-1]=even[even.length-1]; const out=[]; sm.forEach((q,i)=>{ if(i%3===0||i===sm.length-1) out.push(Math.round(q[0]*10)/10,Math.round(q[1]*10)/10); }); return out; }
/* the area to wet first: the hull of the stroke, grown by a margin */
function wetArea(p,m){ const pts=[]; for(let i=0;i+1<p.length;i+=2) for(let k=0;k<8;k++){ const a=k*Math.PI/4; pts.push([p[i]+Math.cos(a)*m,p[i+1]+Math.sin(a)*m]); }
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[],hi=[];
  for(const q of pts){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop(); lo.push(q); }
  for(let i=pts.length-1;i>=0;i--){ const q=pts[i]; while(hi.length>=2&&cr(hi[hi.length-2],hi[hi.length-1],q)<=0) hi.pop(); hi.push(q); }
  const h=lo.slice(0,-1).concat(hi.slice(0,-1)); return h.flatMap(q=>[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10]); }
function commitUserStroke(){
  const d=UT.drawing; UT.drawing=null; clearOverlay(); if(!d) return;
  const m=$('tMedium').value, t=$('tTool').value, size=+$('tSize').value;
  const p=d.p.map(v=>Math.round(v*10)/10); if(p.length<4) p.push(p[0]+0.6,p[1]+0.4);
  if(m==='cyan'||m==='marble'||m==='etch'){ const add2=newMediaStroke(m,t,size,p); if(!add2) return;
    UT.snaps.push(snapEngine(P.eng)); UT.marks.push(UT.strokes.length); if(UT.snaps.length>12){ UT.snaps.shift(); UT.marks.shift(); }
    for(const x of add2){ P.eng.paintStroke(x,UT.seqGuess*10000+UT.strokes.length); UT.strokes.push(x); }
    P.paintDirty=true; P.hDirty=2; setTurnCount(); return; }
  const s={m,t,c:$('tColor').value,s:size,a:1,p,d:(Math.random()*1e9)|0};
  if(d.w.some(x=>x!==1)) s.w=d.w.map(x=>Math.round(x*100)/100);
  if(t==='glaze') delete s.s;
  if(m==='weave'){ s.yarn='wool'; delete s.s; delete s.a; if(t==='rya'){ const q=[]; for(let i=0;i+1<p.length;i+=2){ if(!q.length||Math.hypot(p[i]-q[q.length-2],p[i+1]-q[q.length-1])>=22) q.push(p[i],p[i+1]); } s.p=q; s.l=Math.max(30,size*3); } }
  if(t==='spatter'){ s.p=p.filter((_,i)=>i%8<2); s.n=24; }
  const add=[s];
  if(t==='soft'){ // forgiving watercolour: the hand's wobble smoothed out, clear water laid first so the colour softens and spreads into it
    const sm=softPath(p); s.t='round'; s.p=sm; s.s=Math.max(12,size); s.a=0.85; s.wob=0.6; delete s.w;
    add.unshift({m:'watercolor',t:'wash',c:'#fbfaf7',a:0.03,wob:0.6,p:wetArea(sm,s.s*1.7),d:(Math.random()*1e9)|0,prewet:1}); }
  UT.snaps.push(snapEngine(P.eng)); UT.marks.push(UT.strokes.length); if(UT.snaps.length>12){ UT.snaps.shift(); UT.marks.shift(); }
  for(const x of add){ P.eng.paintStroke(x,UT.seqGuess*10000+UT.strokes.length); UT.strokes.push(x); }
  P.paintDirty=true; P.hDirty=2; setTurnCount();
}

/* the new media from a hand: taps, outlines and lines turned into their strokes */
function newMediaStroke(m,t,size,p){ const e=P.eng, col=$('tColor').value, d=(Math.random()*1e9)|0, r1=v=>Math.round(v*10)/10, x=p[0], y=p[1], ex=p[p.length-2], ey=p[p.length-1];
  const note=t=>{ $('tMsg').textContent=t; setTimeout(()=>{ if($('tMsg').textContent===t) $('tMsg').textContent=''; },3500); };
  if(m==='cyan'){
    if(t==='coat') return p.length<6?(note('Drag out the shape you want to coat.'),null):[{m,t,p,s:Math.max(20,size*2),c:'#d6d48c',d}];
    if(t==='lay'||t==='leaf'){ if(p.length<6){ note('Draw the outline of what you are laying down.'); return null; } const sm=softPath(p);
      return [{m,t:'lay',id:'u'+UT.seqGuess+'-'+UT.strokes.length,p:sm,o:t==='leaf'?0.5:1,h:t==='leaf'?0.5:Math.max(1,size),c:col,d}]; }
    if(t==='draw') return [{m,t,p:softPath(p),s:Math.max(1,size/4),d}];
    if(t==='move'){ const c=e.cy, S=e.S; const hit=c&&c.objs.slice().reverse().find(o=>{ const b=o.box; return x*S>=b[0]+o.dx&&x*S<=b[2]+o.dx&&y*S>=b[1]+o.dy&&y*S<=b[3]+o.dy; });
      if(!hit){ note('Nothing is lying there to move.'); return null; } return [{m,t,id:hit.id,p:[r1(ex-x),r1(ey-y)],d}]; }
    if(t==='expose'){ const cx=e.uw/2, cy=e.uh/2; return [{m,t,n:Math.max(1,Math.round(size/4)),a:1,dir:[r1((cx-x)/cx),r1((cy-y)/cy*0.8)],d}]; }
    if(t==='lift') return [{m,t,d}];
    if(t==='wash') return [{m,t,n:5,d}];
  }
  if(m==='marble'){
    if(t==='drop') return [{m,t,c:col,p:[r1(x),r1(y)],s:Math.max(4,size),d}];
    if(t==='scatter'){ const q=[]; for(let i=0;i+1<p.length;i+=2){ if(!q.length||Math.hypot(p[i]-q[q.length-2],p[i+1]-q[q.length-1])>=Math.max(10,size)) q.push(r1(p[i]+(Math.random()-0.5)*size),r1(p[i+1]+(Math.random()-0.5)*size)); } return [{m,t:'drop',c:col,p:q,s:Math.max(3,size/2),d}]; }
    if(t==='tine'||t==='rake'){ if(Math.hypot(ex-x,ey-y)<10){ note('Drag the stylus across the bath.'); return null; } const s2={m,t:'tine',p:[r1(x),r1(y),r1(ex),r1(ey)],a:Math.min(90,Math.hypot(ex-x,ey-y)*0.2+10),s:8,d}; if(t==='rake') s2.g=Math.max(12,size*2); return [s2]; }
    if(t==='swirl') return [{m,t,p:[r1(x),r1(y)],s:Math.max(30,Math.hypot(ex-x,ey-y)),a:200,d}];
    if(t==='pull') return [{m,t,a:0.85,d}];
  }
  if(m==='etch'){ const onPlate=!(e.et&&e.et.view==='print'); const mir=q=>onPlate?q.map((v,i)=>i%2===0?r1(e.uw-v):v):q;   // the plate lies mirrored on the bench: what you draw on it is reversed in the print
    if(!onPlate && (t==='needle'||t==='drypoint'||t==='burnish'||t==='scrape'||t==='stop')) note('A proof is showing, so your mark goes on the plate where it will print here. The plate itself shows it reversed.');
    if(t==='needle') return [{m,t,p:mir(p),s:Math.max(0.8,size/8),d}];
    if(t==='drypoint') return [{m,t,p:mir(p),s:Math.max(1,size/6),d}];
    if(t==='burnish'||t==='scrape') return [{m,t,p:mir(p),s:Math.max(3,size),a:0.8,d}];
    if(t==='stop') return p.length<6?(note('Drag out the shape to protect.'),null):[{m,t,p:mir(p),d}];
    if(t==='bite') return [{m,t,n:Math.max(1,Math.round(size/2)),d}];
    if(t==='wipe') return [{m,t,a:0.2,d}];
    return [{m,t,d}];
  }
  return null; }

