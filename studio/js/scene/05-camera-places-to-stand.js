/* ================= camera: places to stand ================= */
const VIEWS={
  behind:  {pos:[0.32,1.92,2.15], tgt:[-0.04,1.2,-0.4]},
  shoulder:{pos:[0.52,1.58,0.98], tgt:[-0.05,1.26,-0.42]},
  beside:  {pos:[1.7,1.34,-0.05], tgt:[-0.08,1.12,-0.06]},
  canvas:  {pos:null,             tgt:null},
  room:    {pos:[2.5,1.95,2.7],   tgt:[-0.1,1.0,-0.25]},
  workshop:{pos:[3.8,2.1,3.2],    tgt:[7.4,0.95,-0.6]},
  yard:    {pos:[15.6,1.95,3.1],  tgt:[12.2,0.85,-1.2]}
};
let view='shoulder';
const camT=new V3(-0.04,1.27,-0.38), camGoalT=camT.clone();
const sph={r:1,th:0,ph:1}, sphGoal={r:1,th:0,ph:1};
function toSph(pos,tgt,o){ const d=new V3().subVectors(pos,tgt); o.r=d.length(); o.ph=Math.acos(clamp(d.y/o.r,-1,1)); o.th=Math.atan2(d.x,d.z); return o; }
let frame={fw:1,fh:1,VH:1};
function canvasViewDist(){ const t=Math.tan(THREE.MathUtils.degToRad(22.5)); const tH=t*frame.fh/frame.VH, tW=t*frame.fw/frame.VH; return Math.max(planeH*0.56/tH, planeW*0.56/tW); }
const EYE=new V3(0.25,1.6,1.2), eye=new V3(); let fovGoal=45, tourIdx=0;
function lookDir(th,ph){ return new V3(-Math.sin(ph)*Math.sin(th),-Math.cos(ph),-Math.sin(ph)*Math.cos(th)); }
function setView(v,instant){
  const was=view;
  view=v; document.querySelectorAll('#views .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
  $('tourBar').hidden=(v!=='tour'); $('aroundHint').hidden=(v!=='around');
  if(v!=='around') fovGoal=45;
  if(v==='around'){
    if(was!=='around'){ const d=new V3(); camera.getWorldDirection(d); const o=d.clone().negate(); sph.r=sphGoal.r=1; sph.th=sphGoal.th=Math.atan2(o.x,o.z); sph.ph=Math.acos(clamp(o.y,-1,1)); sphGoal.ph=Math.PI/2; eye.copy(camera.position); }
    body.visible=true; armR.g.visible=armL.g.visible=paletteG.visible=true; return;
  }
  if(was==='around'){ camT.copy(eye).add(lookDir(sph.th,sph.ph)); sph.r=1; }
  if(v==='tour'){ goTour(tourIdx,instant); body.visible=true; armR.g.visible=armL.g.visible=paletteG.visible=true; return; }
  let pos,tgt;
  if(v==='canvas'){ tgt=canvasCenter(); pos=tgt.clone().addScaledVector(canvasNormal,canvasViewDist()); }
  else if(v==='room' && station==='loom'){ pos=new V3(-0.7,1.95,2.95); tgt=canvasCenter(); tgt.y=1.05; }
  else if(v==='beside' && station==='loom'){ pos=new V3(-1.6,1.34,-0.05); tgt=new V3(0.08,1.12,-0.06); painterRig.updateMatrixWorld(true); pos.applyMatrix4(painterRig.matrixWorld); tgt.applyMatrix4(painterRig.matrixWorld); }
  else { pos=new V3(...VIEWS[v].pos); tgt=new V3(...VIEWS[v].tgt); if(!['room','workshop','yard'].includes(v)){ painterRig.updateMatrixWorld(true); pos.applyMatrix4(painterRig.matrixWorld); tgt.applyMatrix4(painterRig.matrixWorld); } }
  camGoalT.copy(tgt); toSph(pos,tgt,sphGoal);
  const asp=frame.fw/Math.max(1,frame.fh); if(v!=='canvas' && asp<1.2) sphGoal.r*=clamp(Math.pow(1.2/asp,0.75),1,2.4);
  let dth=sphGoal.th-sph.th; while(dth>Math.PI) dth-=Math.PI*2; while(dth<-Math.PI) dth+=Math.PI*2; sphGoal.th=sph.th+dth;
  if(instant||reduceMotion){ camT.copy(camGoalT); Object.assign(sph,sphGoal); }
  body.visible=(v!=='canvas'); armR.g.visible=armL.g.visible=paletteG.visible=(v!=='canvas');
}
document.querySelectorAll('#views .chip').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.v)));
function goTour(i,instant){
  if(!tourList.length){ $('tourTitle').textContent='Nothing on the walls yet'; $('tourMeta').textContent=''; return; }
  tourIdx=((i%tourList.length)+tourList.length)%tourList.length;
  const {d,w}=tourList[tourIdx]; d.g.updateWorldMatrix(true,true);
  const c=displayCenter(d), n=displayNormal(d), big=d.size?Math.max(d.size[0],d.size[1]):0.86;
  const isObj=!!(d.vessel&&w.obj); let dist=isObj?0.66:d.kind==='notes'?1.95:d.kind==='icetable'?1.8:d.kind==='dish'?0.95:d.kind==='round'?1.1:d.kind==='trestle'?1.25:d.kind==='rack'?1.25:d.kind==='jewel'?0.42:d.kind==='window'?0.62:d.kind==='pedestal'?0.95:1.05+big*0.75; const asp=frame.fw/Math.max(1,frame.fh); if(asp<1.2) dist*=clamp(Math.pow(1.2/asp,0.85),1,2.6);
  const tgt=c.clone(); if(d.kind==='wall') tgt.addScaledVector(new V3().crossVectors(new V3(0,1,0),n).negate(),0.05);
  const pos=c.clone().addScaledVector(n,dist); pos.y=isObj?c.y+0.32:d.kind==='notes'?c.y-0.15:d.kind==='icetable'?c.y+0.7:d.kind==='dish'?c.y+0.6:d.kind==='round'?c.y-0.1:d.kind==='trestle'?c.y+0.95:d.kind==='rack'?c.y+0.12:d.kind==='jewel'?c.y+0.34:Math.max(1.35,c.y-0.02);
  camGoalT.copy(tgt); toSph(pos,tgt,sphGoal);
  let dth=sphGoal.th-sph.th; while(dth>Math.PI) dth-=Math.PI*2; while(dth<-Math.PI) dth+=Math.PI*2; sphGoal.th=sph.th+dth;
  if(instant||reduceMotion){ camT.copy(camGoalT); Object.assign(sph,sphGoal); }
  updateTourBar();
}
function updateTourBar(){ if(!tourList.length){ return; } const t=tourList[Math.min(tourIdx,tourList.length-1)].w;
  $('tourTitle').textContent=t.title||'Untitled';
  $('tourMeta').textContent=[t.mediumLabel,(tourIdx+1)+' of '+tourList.length].filter(Boolean).join(' · '); }
$('tourPrev').addEventListener('click',()=>{ if(view!=='tour') setView('tour'); goTour(tourIdx-1); });
$('tourNext').addEventListener('click',()=>{ if(view!=='tour') setView('tour'); goTour(tourIdx+1); });
addEventListener('keydown',e=>{ if(view!=='tour' || /INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')) return; if(e.key==='ArrowRight'){ goTour(tourIdx+1); e.preventDefault(); } if(e.key==='ArrowLeft'){ goTour(tourIdx-1); e.preventDefault(); } });

function resize(){
  const w=innerWidth,h=innerHeight; renderer.setSize(w,h,false);
  const info=$('info').getBoundingClientRect(), tr=$('transport').getBoundingClientRect(), vc=$('viewsCard');
  let L,T,Rr,B;
  if(mobile()){
    vc.style.bottom=(h-tr.top+8)+'px';
    const v=vc.getBoundingClientRect();
    L=0; Rr=w; T=info.bottom+8; B=v.top-8;
    const tcm=$('turnCard'); if(!tcm.hidden){ tcm.style.bottom=(h-v.top+8)+'px'; B=tcm.getBoundingClientRect().top-8; } else tcm.style.bottom='';
  } else {
    vc.style.bottom='';
    const v=vc.getBoundingClientRect();
    L=info.right+12; Rr=w-12; T=Math.max(12,v.bottom+8); B=tr.top-8;
    const tc=$('turnCard'); if(!tc.hidden) L=Math.max(L,tc.getBoundingClientRect().right+12);
    const dr=$('drawer'); if(!dr.hidden){ Rr=dr.getBoundingClientRect().left-12; T=12; }
    if(Rr-L<w*0.45){ L=12; } // narrow desktop window: don't squeeze the scene into a sliver
  }
  const fw=Math.max(1,Rr-L), fh=Math.max(1,B-T), xc=(L+Rr)/2, yc=(T+B)/2;
  const Dx=w/2-xc, Dy=h/2-yc, VW=w+2*Math.abs(Dx), VH=h+2*Math.abs(Dy);
  frame={fw,fh,VH};
  camera.aspect=VW/VH; camera.setViewOffset(VW,VH,Dx>0?2*Dx:0,Dy>0?2*Dy:0,w,h);
  camera.updateProjectionMatrix();
  const key=w+'x'+h+':'+Math.round(fw)+'x'+Math.round(fh); if(paintMesh && key!==lastWH){ lastWH=key; setView(view); }
}
let lastWH='';
addEventListener('resize',resize);
if('ResizeObserver' in window){ const ro=new ResizeObserver(()=>resize()); ['transport','info','viewsCard','turnCard'].forEach(id=>ro.observe($(id))); }

/* orbit by dragging, zoom by wheel or pinch */
const el=renderer.domElement, pointers=new Map(); let drag=null, pinchD=0;
el.addEventListener('pointerdown',e=>{ el.setPointerCapture(e.pointerId); pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(pointers.size===2){ const p=[...pointers.values()]; pinchD=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1; drag=null; } else drag={x:e.clientX,y:e.clientY}; el.style.cursor='grabbing'; });
el.addEventListener('pointermove',e=>{ if(!pointers.has(e.pointerId)) return; pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){ const p=[...pointers.values()], d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1; if(view==='around') fovGoal=clamp(fovGoal*pinchD/d,26,70); else sphGoal.r=clamp(sphGoal.r*pinchD/d,0.35,5); pinchD=d; return; }
  if(drag){ if(view==='around'){ sphGoal.th+=(e.clientX-drag.x)*0.004; sphGoal.ph=clamp(sphGoal.ph+(e.clientY-drag.y)*0.003,1.05,2.1); } else { sphGoal.th-=(e.clientX-drag.x)*0.005; sphGoal.ph=clamp(sphGoal.ph-(e.clientY-drag.y)*0.004,0.3,1.75); } drag={x:e.clientX,y:e.clientY}; } });
const endP=e=>{ pointers.delete(e.pointerId); if(!pointers.size){ drag=null; el.style.cursor='grab'; } };
el.addEventListener('pointerup',endP); el.addEventListener('pointercancel',endP);
el.addEventListener('wheel',e=>{ e.preventDefault(); if(view==='around'){ fovGoal=clamp(fovGoal*(1+clamp(e.deltaY*0.0012,-0.3,0.3)),26,70); return; } sphGoal.r=clamp(sphGoal.r*(1+clamp(e.deltaY*0.0012,-0.3,0.3)),0.35,5); },{passive:false});
el.style.cursor='grab';

