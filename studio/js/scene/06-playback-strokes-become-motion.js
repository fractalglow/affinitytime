/* ================= playback: strokes become motion ================= */
const P={eng:null, items:[], qi:0, catchUp:[], seq:[], st:null, f:0, speed:1, total:0, done:0,
  tip:new V3(), tool:'brush', rgb:[60,60,60], palette:[], paintDirty:false, hDirty:0, workId:null, painting:false,
  physics:1, sketches:[], surf:'canvas', who:'claude', resting:false, userTurn:false, lookAt:null};
function getSurf(key,meta){
  if(!key||key==='canvas') return canvasSurf();
  const k=Number(String(key).slice(1))||0;
  if(!P.sketches[k]){
    const m=meta||{};
    const eng=new Engine({createCanvas:mkCanvas,format:m.sketchFormat||'landscape',ground:m.sketchGround||'newsprint',tone:m.sketchTone||undefined,longPx:512,seed:7+k,physics:P.physics});
    const tex=new THREE.CanvasTexture(eng.paint); tex.encoding=THREE.sRGBEncoding;
    const w=0.3, h=w*eng.uh/eng.uw, slot=pinSlots[k%pinSlots.length];
    const pin=new THREE.Mesh(new THREE.PlaneGeometry(w*0.95,h*0.95),new THREE.MeshStandardMaterial({map:tex,roughness:0.95})); pin.position.set(slot[0],slot[1],0.012); pin.receiveShadow=true; pinBoard.add(pin);
    const tack=sphere(0.008,std('#c8452e',0.4)); tack.position.set(slot[0],slot[1]+h*0.44,0.02); pinBoard.add(tack);
    P.sketches[k]={key:'s'+k,eng,tex,pin,dirty:true};
  }
  const sk=P.sketches[k]; const [w,h]=sizeLap(sk.eng); lapPage.material.map=sk.tex; lapPage.material.needsUpdate=true;
  return {key:sk.key,eng:sk.eng,mesh:lapPage,w:1,h:1,sk,tex:sk.tex};
}
function markDirty(sf){ if(!sf||sf.key==='canvas'){ P.paintDirty=true; P.hDirty=Math.max(P.hDirty,1); } else if(sf.sk) sf.sk.dirty=true; }
function enterSurface(it){
  P.surf=it.surf||'canvas';
  const sketching=P.surf!=='canvas';
  lapBook.visible=sketching && view!=='canvas';
  paletteG.visible=!sketching && view!=='canvas';
  const sf=getSurf(P.surf,it); sf.eng.beginPass(it); return sf;
}
const SPEED={marble:260,etch:300,cyan:320,map:260,weave:1400,leaf:170,kintsugi:150,woodcut:800,mosaic:140,type:110,oil:650,acrylic:650,gouache:620,watercolor:520,ink:480,pastel:720,charcoal:720,graphite:520};
function toolFor(s){
  const m=s.m||'oil', t=s.t||Engine.DEFAULT_TOOL[m]||'round';
  if(m==='type') return 'keys';
  if(m==='map') return t==='fold'?'knife':'pen';
  if(m==='cyan') return (t==='coat'||t==='draw'||t==='paint')?'brush':'finger';
  if(m==='marble') return t==='drop'?'brush':(t==='tine'||t==='wave'||t==='swirl')?'pen':'finger';
  if(m==='etch') return (t==='needle'||t==='drypoint')?'pen':(t==='burnish'||t==='scrape')?'knife':(t==='ground'||t==='stop'||t==='aquatint')?'brush':(t==='ink'||t==='wipe')?'float':t==='print'?'baren':'finger';
  if(m==='weave') return t==='rya'?'finger':'bobbin';
  if(m==='leaf') return t==='size'?'brush':t==='burnish'?'knife':'tweezers';
  if(m==='kintsugi') return (t==='lacquer'||t==='gold')?'brush':'knife';
  if(m==='mosaic') return t==='grout'?'float':'tweezers';
  if(m==='woodcut') return t==='draw'?'pencil':t==='ink'?'brayer':t==='print'?'baren':'gouge';
  if(t==='knife') return 'knife';
  if(t==='blend'||t==='smudge') return (m==='pastel'||m==='charcoal')?'finger':'brush';
  if(m==='ink'&&t==='pen') return 'pen';
  if(m==='graphite') return 'pencil';
  if(m==='pastel'||m==='charcoal') return 'stick';
  return 'brush';
}
function hexToRgb(h){ h=String(h||'#555').replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0); }
function paletteIndexFor(rgb,add){
  let best=-1,bd=1e9; P.palette.forEach((c,i)=>{ const d=Math.abs(c[0]-rgb[0])+Math.abs(c[1]-rgb[1])+Math.abs(c[2]-rgb[2]); if(d<bd){bd=d;best=i;} });
  if(bd<30) return {i:best,isNew:false};
  if(!add) return {i:-1,isNew:true};
  if(P.palette.length>=blobs.length) P.palette.shift();
  P.palette.push(rgb.slice());
  P.palette.forEach((c,i)=>{ blobs[i].visible=!P.mosaicMode; blobs[i].material.color.setRGB(c[0]/255,c[1]/255,c[2]/255).convertSRGBToLinear(); piles[i].visible=!!P.mosaicMode; piles[i].children.forEach(t=>t.material.color.setRGB(c[0]/255,c[1]/255,c[2]/255).convertSRGBToLinear()); });
  return {i:P.palette.length-1,isNew:true};
}
const piles=blobs.map(b=>{ const g=new THREE.Group(); g.position.copy(b.position); for(let k=0;k<4;k++){ const t=box(0.016,0.005,0.016,std('#888',0.4)); t.position.set((Math.random()-0.5)*0.022,0.004+k*0.003,(Math.random()-0.5)*0.022); t.rotation.y=Math.random()*1.5; g.add(t); } g.visible=false; paletteG.add(g); return g; });
function setTrayMode(on){ P.mosaicMode=!!on; paletteBoard.material.color.set(on?'#6f5a46':'#a77a4f').convertSRGBToLinear(); P.palette.forEach((c,i)=>{ blobs[i].visible=!on; piles[i].visible=!!on; }); }
function blobWorld(i){ const v=new V3(); (blobs[i]||paletteBoard).getWorldPosition(v); v.y+=0.012; return v; }
function resetPlayer(){
  P.items=[]; P.qi=0; P.catchUp=[]; P.seq=[]; P.st=null; P.f=0; P.total=0; P.done=0; P.queuedSeq=0; P.palette=[]; blobs.forEach(b=>b.visible=false); if(typeof piles!=='undefined') piles.forEach(p=>p.visible=false);
  P.painting=false; showNote('');
  P.sketches.forEach(sk=>{ if(sk){ pinBoard.remove(sk.pin); sk.tex.dispose(); } }); P.sketches=[]; P.surf='canvas'; lapBook.visible=false;
  pinBoard.children.filter(o=>o.geometry&&o.geometry.type==='SphereGeometry').forEach(o=>pinBoard.remove(o));
}
function queueItems(list,animate){
  for(const it of list){ if(it.type==='stroke') P.total++; if(animate) P.items.push(it); else P.catchUp.push(it); }
}
/* a stroke worth replaying: a path, tiles, or one of the actions that need none (expose, wash, bite, ink, print, bath, pull…) */
const PATHLESS={cyan:1,etch:1,marble:1};
function isStroke(s){ return !!s && typeof s==='object' && (Array.isArray(s.p)||Array.isArray(s.k)||!!PATHLESS[s.m]); }
function itemsFromPass(pass){
  const surf=pass.surface==='sketch'?('s'+(Number(pass.sketch)||0)):'canvas', who=pass.author==='you'?'you':'claude';
  const out=[{type:'pass',seq:Number(pass.seq)||0,dry:pass.dry,surf,who,sketchFormat:pass.sketchFormat,sketchGround:pass.sketchGround,sketchTone:pass.sketchTone,ribbon:pass.ribbon}];
  const S=Array.isArray(pass.strokes)?pass.strokes:[];
  if(who==='you' && !S.length && pass.note){ out.push({type:'say',text:String(pass.note).slice(0,1000),who:'you'}); return out; }
  if(pass.note) out.push({type:'note',text:String(pass.note).slice(0,400),who});
  S.forEach((s,i)=>{ if(isStroke(s)) out.push({type:'stroke',s,idx:(Number(pass.seq)||0)*10000+i,surf,who}); });
  if(pass.seen) out.push({type:'look',text:String(pass.seen).slice(0,600)});
  return out;
}
function showNote(t,who){ const c=$('caption'); if(!t){ c.hidden=true; } else { $('captionText').textContent=t; c.hidden=false; c.querySelector('.who').textContent=who==='you'?'Your note':who==='look'?'What Claude saw':'Claude’s notes'; } }
let notesCollapsed=false; try{ notesCollapsed=localStorage.getItem('nls-notes')==='hidden'; }catch(e){}
function applyNotes(){ const c=$('caption'), b=$('notesToggle');
  if(mobile()){ c.classList.remove('collapsed'); c.classList.toggle('open',!notesCollapsed); b.textContent=notesCollapsed?'More':'Less'; b.setAttribute('aria-expanded',String(!notesCollapsed)); }
  else { c.classList.remove('open'); c.classList.toggle('collapsed',notesCollapsed); b.textContent=notesCollapsed?'Show':'Hide'; b.setAttribute('aria-expanded',String(!notesCollapsed)); } }
$('notesToggle').addEventListener('click',()=>{ notesCollapsed=!notesCollapsed; try{ localStorage.setItem('nls-notes',notesCollapsed?'hidden':'shown'); }catch(e){} applyNotes(); });
if(mobile()) notesCollapsed=true;
applyNotes();

function easeIO(k){ return k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2; }
function pushMove(to,dur,arc,up){ P.seq.push({k:'move',to:to.clone(),dur,arc:arc||0,up:!!up}); }
function startNextItem(){
  while(P.qi<P.items.length){
    const it=P.items[P.qi++];
    if(it.type==='note'){ showNote(it.text,it.who); continue; }
    if(it.type==='say'){ showNote(it.text,'you'); P.seq.push({k:'look',dur:Math.min(8,2.6+it.text.length/80)}); return true; }
    if(it.type==='look'){ showNote(it.text,'look'); P.seq.push({k:'look',dur:Math.min(6,2.2+it.text.length/90)}); return true; }
    if(it.type==='pass'){ enterSurface(it); P.who=it.who; if(P.workId && it.seq>1) markWatched(P.workId,it.seq-1); if(it.ribbon && typeDesk.visible){ setRibbon(it.ribbon); P.seq.push({k:'wait',dur:0.9}); return true; } continue; }
    const sf=getSurf(it.surf); const st=sf.eng.prepare(it.s,it.idx); st.item=it; st.sf=sf;
    const tool=toolFor(it.s), m=it.s.m||'oil', rgb=(Engine.METAL&&Engine.METAL[it.s.c])?Engine.METAL[it.s.c].c.slice():(m==='kintsugi'&&!it.s.c)?(it.s.t==='lacquer'?[58,20,16]:[212,172,62]):hexToRgb(it.s.c);
    if(m==='type'){
      if(P.tool!=='keys') P.seq.push({k:'tool',tool:'keys',rgb,size:0});
      const half=(TYPE.ribbon.lower && String(it.s.c||'').toLowerCase()===TYPE.ribbon.lower.toLowerCase())?'lower':'upper';
      if(half!==TYPE.half) P.seq.push({k:'lever',half},{k:'wait',dur:0.3});
      const first=(st.chars.find(c=>c!==' ')||' '), kw=keyWorld(first);
      pushMove(kw.v.clone().add(new V3(0,0.03,0.01)),0.22);
      P.seq.push({k:'paint',st,dur:Math.max(0.12,sf.eng.travel(st)/SPEED.type)});
      return true;
    }
    const usesPalette=(tool==='brush'||tool==='knife'||tool==='tweezers'||tool==='brayer') && !(it.s.t==='blend'||it.s.t==='lift');
    const start=sf.eng.pointAt(st,0), startW=surfPoint(sf,start.x,start.y,0), liftW=surfPoint(sf,start.x,start.y,0.035);
    if(usesPalette && sf.key==='canvas' && P.who!=='you'){ const pi=paletteIndexFor(rgb,true); if(pi.isNew || P.tool!==tool || Math.random()<0.18){ const bw=blobWorld(pi.i); pushMove(bw.clone().add(new V3(0,0.04,0)),0.42,0,true); pushMove(bw,0.12); P.seq.push({k:'wait',dur:0.18}); } }
    else if(tool==='stick'||tool==='pencil'||tool==='pen'){ if(P.tool!==tool || P.rgb.join()!==rgb.join()) P.seq.push({k:'wait',dur:0.25}); }
    P.seq.push({k:'tool',tool,rgb,size:it.s.s||8});
    const d=P.tip.distanceTo(liftW);
    pushMove(liftW,tool==='gouge'?clamp(0.05+d*0.4,0.05,0.25):clamp(0.18+d*0.9,0.18,0.7),0.05);
    pushMove(startW,tool==='gouge'?0.05:0.08);
    const travel=sf.eng.travel(st), v=(SPEED[m]||600)*(it.s.t==='wash'?1.6:1)*(it.s.t==='spatter'?1:1);
    P.seq.push({k:'paint',st,dur:Math.max(0.12,travel/v)});
    P.seq.push({k:'lift'});
    return true;
  }
  return false;
}
function setTool(name,rgb,size){
  P.tool=name; P.rgb=rgb;
  Object.entries(tools).forEach(([k,t])=>t.visible=(k===name));
  const t=tools[name]; if(!t) return;
  if(name==='brush'){ const tip=t.userData.tip; tip.material.color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255).convertSRGBToLinear(); const k=clamp(size/10,0.7,2.4); tip.scale.set(k,1+k*0.3,k); }
  if(name==='brayer'){ t.userData.tip.material.color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255).convertSRGBToLinear(); }
  if(name==='bobbin'){ t.userData.tip.material.color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255).convertSRGBToLinear(); }
  if(name==='stick'){ t.userData.tip.material.color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255).convertSRGBToLinear(); }
}
let cur=null;
let typeFontOk=!(document.fonts&&document.fonts.load);
if(!typeFontOk) Promise.all(['32px "Courier Prime"','32px "IM Fell English"','32px "IM Fell English Italic"'].map(f=>document.fonts.load(f))).then(()=>{ typeFontOk=true; },()=>{ typeFontOk=true; });
function stepPlayer(dt){
  if(!P.eng) return;
  if(!typeFontOk && (typeDesk.visible || P.items.concat(P.catchUp).some(it=>it&&it.s&&it.s.m==='map'))) return;   // wait for the typeface before striking any keys
  if(P.catchUp.length){
    const t0=performance.now();
    while(P.catchUp.length && performance.now()-t0<22){ const it=P.catchUp.shift();
      if(it.type==='stroke'){ const sf=getSurf(it.surf); sf.eng.paintStroke(it.s,it.idx); markDirty(sf); P.done++; const tl=toolFor(it.s); if(sf.key==='canvas' && (tl==='brush'||tl==='knife')) paletteIndexFor(hexToRgb(it.s.c),true); }
      else if(it.type==='pass'){ enterSurface(it); }
      else showNote(it.text,it.type==='look'?'look':it.who); }
    P.paintDirty=true; P.hDirty=2; updateProgress(); return;
  }
  dt*=P.speed;
  while(dt>0){
    P.resting=false;
    if(!cur){ cur=P.seq.shift(); if(!cur){ if(!startNextItem()){ P.resting=true; if(P.painting && P.total && P.done>=P.total && P.workId) markWatched(P.workId,P.queuedSeq||0); P.painting=false; restDrift(dt); updateStatus(); return; } cur=P.seq.shift(); }
      if(cur){ cur.t=0; cur.from=P.tip.clone(); } P.painting=true; updateStatus(); }
    if(cur.k==='tool'){ setTool(cur.tool,cur.rgb,cur.size); cur=null; continue; }
    if(cur.k==='lever'){ TYPE.half=cur.half; selector.rotation.x=cur.half==='lower'?0.6:0; cur=null; continue; }
    if(cur.k==='look'){ P.lookingNow=true; const use=Math.min(dt,cur.dur-cur.t); cur.t+=use; dt-=use; restDrift(use); if(cur.t>=cur.dur-1e-6){ P.lookingNow=false; cur=null; } else return; continue; }
    if(cur.k==='wait'){ const use=Math.min(dt,cur.dur-cur.t); cur.t+=use; dt-=use; if(cur.t>=cur.dur-1e-6) cur=null; else return; continue; }
    if(cur.k==='lift'){ const n=P.tip.clone().addScaledVector(curNormal(),0.03); cur.k='move'; cur.to=n; cur.dur=0.09; cur.arc=0; continue; }
    if(cur.k==='move'){ const use=Math.min(dt,cur.dur-cur.t); cur.t+=use; dt-=use; const k=easeIO(clamp(cur.t/cur.dur,0,1));
      P.tip.lerpVectors(cur.from,cur.to,k); if(cur.arc) P.tip.addScaledVector(curNormal(),Math.sin(Math.PI*k)*cur.arc); if(cur.up) P.tip.y+=Math.sin(Math.PI*k)*0.05;
      if(cur.t>=cur.dur-1e-6) cur=null; else return; continue; }
    if(cur.k==='paint'){ const use=Math.min(dt,cur.dur-cur.t); const f0=cur.t/cur.dur; cur.t+=use; dt-=use; const f1=clamp(cur.t/cur.dur,0,1);
      const sf=cur.st.sf; sf.eng.render(cur.st,f0,f1>=0.9999?1:f1); markDirty(sf);
      if(cur.st.fam==='type') typeHands(cur.st,f1);
      else { const q=sf.eng.pointAt(cur.st,f1); surfPoint(sf,q.x,q.y,0,P.tip); }
      if(f1>=0.9999){ P.done++; updateProgress(); cur=null; } else return; continue; }
    cur=null;
  }
}
function typeHands(st,f){
  const n=st.chars.length; if(!n) return; const x=f*n, i=Math.min(n-1,Math.floor(x)), frac=x-i, c=st.chars[i];
  const kw=keyWorld(c), press=Math.sin(Math.PI*clamp(frac*1.6,0,1));
  P.tip.copy(kw.v).add(new V3(0,0.024*(1-press)+0.004,0.004)); TYPE.hand=kw.hand;
  // the carriage travels left as the line goes right
  const col=(st.x0+i*st.pitch)/Math.max(1,P.eng.uw); carriage.position.x=0.11-col*0.22;
}
function curNormal(){ return P.surf==='canvas'?canvasNormal:surfNormal({mesh:lapPage}); }
function restDrift(dt){ const restPos=new V3(0.15,0.74,-0.22); painter.localToWorld(restPos); P.tip.lerp(restPos,clamp(dt*1.5,0,1)); }

/* posing the mannequin every frame */
const _H=new V3(), _T=new V3(), _hip=new V3(), poleR=new V3(0.55,-1,0.25), poleL=new V3(-0.7,-1,0.2);
let torsoYaw=0, torsoPitch=0.1;
const PAINTER_Z=0.33;
function posePainter(time){
  const rest=(P.resting && !cur) || P.userTurn || (P.who==='you' && !!cur) || !!P.lookingNow;
  painter.position.z+=((rest?PAINTER_Z+0.24:PAINTER_Z)-painter.position.z)*(reduceMotion?1:0.05);
  _T.copy(P.tip);
  painter.updateMatrixWorld(true);
  pelvis.getWorldPosition(_hip);
  const dx=_T.x-_hip.x, dz=_T.z-_hip.z;
  const wantYaw=clamp(-Math.atan2(dx,-dz)*0.55,-0.5,0.5);
  shoulderR.getWorldPosition(_S);
  const tl=tools[P.tool]||tools.brush, len=tl.userData.len||0;
  _dir.subVectors(_T,_S).normalize().lerp(new V3(-canvasNormal.x,-canvasNormal.y,-canvasNormal.z),0.45).normalize();
  _H.copy(_T).addScaledVector(_dir,-len);
  const need=_H.distanceTo(_S);
  const wantPitch=rest?-0.06:clamp(0.08+(need-0.46)*1.1,0,0.45);
  const k=reduceMotion?1:0.12;
  torsoYaw+=(wantYaw-torsoYaw)*k; torsoPitch+=(wantPitch-torsoPitch)*k;
  torso.rotation.set(-torsoPitch,torsoYaw,0);
  chest.scale.y=0.14*(1+0.015*Math.sin(time*1.6));
  painter.updateMatrixWorld(true);
  shoulderR.getWorldPosition(_S);
  _dir.subVectors(_T,_S).normalize().lerp(new V3(-canvasNormal.x,-canvasNormal.y,-canvasNormal.z),0.45).normalize();
  _H.copy(_T).addScaledVector(_dir,-len);
  if(P.tool==='keys' && typeDesk.visible && !rest){
    paletteG.visible=false; Object.values(tools).forEach(t=>t.visible=false);
    const homeL=typewriter.localToWorld(keyLocal(2,2).add(new V3(0,0.03,0.02))), homeR=typewriter.localToWorld(keyLocal(2,7).add(new V3(0,0.03,0.02)));
    const act=P.tip.clone().add(new V3(0,0.012,0.022)), left=TYPE.hand==='L';
    shoulderR.getWorldPosition(_S); solveArm(armR,_S,left?homeR:act,poleR);
    shoulderL.getWorldPosition(_S); solveArm(armL,_S,left?act:homeL,poleL);
    armR.hand.quaternion.identity(); armL.hand.quaternion.identity();
    headPivot.lookAt(canvasCenter()); return;
  }
  const userHand=(P.who==='you' && !!cur) || P.userTurn;
  const Hs=userHand?_H.clone():solveArm(armR,_S,_H,poleR);
  if(userHand){ const restR=new V3(0.15,0.74,-0.22); painter.localToWorld(restR); solveArm(armR,_S,restR,poleR); }
  // tool sits in the hand and points at the tip
  tl.position.copy(Hs); const toTip=new V3().subVectors(_T,Hs); if(toTip.lengthSq()<1e-8) toTip.copy(_dir);
  tl.quaternion.setFromUnitVectors(new V3(0,-1,0),toTip.normalize());
  armR.hand.quaternion.copy(tl.quaternion);
  // left arm holds the palette, or steadies the sketchbook; at the loom it rests on the warp beside the work
  if(station==='loom'){ paletteG.visible=false; }
  paletteAnchor.getWorldPosition(_P); paletteG.position.copy(_P); paletteG.rotation.set(0.25,torsoYaw*0.6+0.3,0.1);
  shoulderL.getWorldPosition(_S);
  if(lapBook.visible){ const e=lapPage.localToWorld(new V3(-0.5,-0.1,0.02)); solveArm(armL,_S,e,poleL); }
  else if(station==='loom'){ const lt=(rest?canvasPoint(P.eng.uw*0.22,P.eng.uh*0.7,0.03):P.tip.clone().add(new V3(-0.16,-0.05,0).applyAxisAngle(Y_AXIS,painterRig.rotation.y))); solveArm(armL,_S,lt,poleL); }
  else solveArm(armL,_S,_P.clone().add(new V3(0.02,-0.02,0.05)),poleL);
  // the head follows the work; at rest it studies the canvas, on your turn it watches your brush
  const look=P.userTurn&&P.lookAt?P.lookAt.clone():(rest&&P.who!=='you'?canvasCenter():_T.clone()); headPivot.lookAt(look);
}

/* live forging is paused: forge.js is kept on disk but not built in */ const WORK={active:false}; function workUpdate(){} function workStop(){} function startForged(){}
renderer.domElement.addEventListener('pointerdown',()=>{ WORK.userUntil=performance.now()+6000; });
function workLabel(s){ const e=$('progress'); if(e) e.textContent=s; }
