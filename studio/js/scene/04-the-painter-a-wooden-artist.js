/* ================= the painter: a wooden artist's mannequin ================= */
const woodSkin=std('#c9a173',0.48), jointMat=std('#9c7448',0.5), smock=std('#3f4a5c',0.9);
const painter=new THREE.Group(); painter.position.set(-0.1,0,0.33); painterRig.add(painter);
const body=new THREE.Group(); painter.add(body);
const stool=new THREE.Group(); painter.add(stool);
const seat=cyl(0.17,0.17,0.04,wood,32); seat.position.y=0.6; stool.add(seat);
for(let i=0;i<3;i++){ const a=i*Math.PI*2/3+0.5; const l=cyl(0.016,0.016,0.62,wood,10); l.position.set(Math.cos(a)*0.12,0.3,Math.sin(a)*0.12); l.rotation.set(Math.sin(a)*0.15,0,-Math.cos(a)*0.15); stool.add(l); }
function ell(rx,ry,rz,mat){ const m=shadowed(new THREE.Mesh(new THREE.SphereGeometry(1,24,18),mat)); m.scale.set(rx,ry,rz); return m; }
function sphere(r,mat){ return shadowed(new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat)); }
const pelvis=ell(0.15,0.085,0.12,smock); pelvis.position.y=0.69; body.add(pelvis);
const torso=new THREE.Group(); torso.position.y=0.7; body.add(torso);
const abdomen=ell(0.11,0.12,0.09,smock); abdomen.position.y=0.12; torso.add(abdomen);
const chest=ell(0.165,0.14,0.105,smock); chest.position.y=0.3; torso.add(chest);
const neck=cyl(0.03,0.035,0.08,woodSkin,12); neck.position.y=0.46; torso.add(neck);
const headPivot=new THREE.Group(); headPivot.position.y=0.5; torso.add(headPivot);
const head=ell(0.078,0.1,0.09,woodSkin); head.position.set(0,0.07,0); headPivot.add(head);
const shoulderR=new THREE.Object3D(); shoulderR.position.set(0.165,0.38,0); torso.add(shoulderR);
const shoulderL=new THREE.Object3D(); shoulderL.position.set(-0.165,0.38,0); torso.add(shoulderL);
[shoulderR,shoulderL].forEach(s=>{ const j=sphere(0.04,smock); s.add(j); });
const paletteAnchor=new THREE.Object3D(); paletteAnchor.position.set(-0.3,0.12,-0.2); torso.add(paletteAnchor);
// legs (seated)
[-1,1].forEach(s=>{
  const hip=new V3(0.08*s,0.68,0), knee=new V3(0.11*s,0.64,-0.36), ankle=new V3(0.12*s,0.09,-0.4);
  const l1=limb(hip,knee,0.05,smock), l2=limb(knee,ankle,0.038,woodSkin); body.add(l1,l2);
  const kj=sphere(0.045,jointMat); kj.position.copy(knee); body.add(kj);
  const foot=box(0.07,0.05,0.16,woodSkin); foot.position.set(0.12*s,0.035,-0.45); body.add(foot);
  [l1,l2,kj,foot].forEach(m=>m.userData.seatedLeg=true);
});
function limb(a,b,r,mat){ const m=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.88,1,14),mat)); placeLimb(m,a,b); return m; }
function placeLimb(m,a,b){ _d.subVectors(b,a); const L=_d.length()||0.0001; m.position.copy(a).addScaledVector(_d,0.5); m.scale.set(1,L,1); m.quaternion.setFromUnitVectors(UP,_d.divideScalar(L)); }
// arms (world space, solved each frame)
function makeArm(){ const g=new THREE.Group(); scene.add(g);
  const up=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.026,1,14),woodSkin)); const lo=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.02,1,14),woodSkin));
  const el=sphere(0.032,jointMat), wr=sphere(0.024,jointMat), hand=ell(0.03,0.045,0.022,woodSkin);
  g.add(up,lo,el,wr,hand); return {g,up,lo,el,wr,hand}; }
const armR=makeArm(), armL=makeArm();
const L1=0.3, L2=0.28;
const _S=new V3(), _E=new V3(), _P=new V3(), _pole=new V3(), _dir=new V3();
function solveArm(arm,S,H,poleHint){
  _dir.subVectors(H,S); let d=_dir.length(); const maxR=L1+L2-0.002; if(d>maxR){ H=H.clone(); H.copy(S).addScaledVector(_dir.normalize(),maxR); d=maxR; _dir.subVectors(H,S); }
  d=Math.max(d,0.05); _dir.normalize();
  const a=(L1*L1+d*d-L2*L2)/(2*d), h=Math.sqrt(Math.max(0,L1*L1-a*a));
  _pole.copy(poleHint).addScaledVector(_dir,-poleHint.dot(_dir)).normalize();
  _P.copy(S).addScaledVector(_dir,a); _E.copy(_P).addScaledVector(_pole,h);
  placeLimb(arm.up,S,_E); placeLimb(arm.lo,_E,H); arm.el.position.copy(_E); arm.wr.position.copy(H); arm.hand.position.copy(H);
  return H;
}
// palette held in the left hand, with blobs of the colors in use
const paletteG=new THREE.Group(); scene.add(paletteG);
const paletteBoard=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.008,40),std('#a77a4f',0.55))); paletteBoard.scale.set(1.25,1,0.9); paletteG.add(paletteBoard);
const blobs=[]; for(let i=0;i<8;i++){ const a=Math.PI*0.95+i*(Math.PI*1.1/7); const b=shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.017,14,10),std('#888',0.3))); b.scale.set(1,0.38,1); b.position.set(Math.cos(a)*0.16,0.008,Math.sin(a)*0.12); b.visible=false; paletteG.add(b); blobs.push(b); }
// lap sketchbook (shown while sketching) and a pin board for finished studies
const lapBook=new THREE.Group(); lapBook.position.set(0.0,0.8,-0.27); lapBook.rotation.x=-1.05; lapBook.visible=false; body.add(lapBook);
const lapCover=box(1,1,0.01,std('#2c2a33',0.8)); lapCover.position.z=-0.006; lapBook.add(lapCover);
const lapPage=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.95})); lapPage.receiveShadow=true; lapBook.add(lapPage);
function sizeLap(eng){ const w=0.3, h=w*eng.uh/eng.uw; lapPage.scale.set(w,h,1); lapCover.scale.set(w+0.02,h+0.02,1); return [w,h]; }
// against the back wall between the shelves, behind the easel: out of the window light and clear of the hung works
const pinBoard=new THREE.Group(); pinBoard.position.set(0,0,-2.2); pinBoard.rotation.y=0; scene.add(pinBoard);
[-0.33,0.33].forEach(x=>{ const l=box(0.03,1.62,0.03,wood); l.position.set(x,0.81,-0.02); pinBoard.add(l); });
const cork=box(0.74,0.58,0.02,std('#a98262',0.95)); cork.position.set(0,1.32,0); pinBoard.add(cork);
const pinSlots=[[-0.18,1.45],[0.18,1.45],[-0.18,1.18],[0.18,1.18]];
// tools
const tools={};
(function(){
  const g=new THREE.Group(); const h=cyl(0.004,0.0058,0.2,std('#a3261d',0.4)); h.position.y=-0.08; const f=cyl(0.006,0.006,0.035,std('#c8c8c8',0.25,0.9)); f.position.y=-0.195;
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.007,0.03,12),std('#3a2a20',0.6)); tip.rotation.x=Math.PI; tip.position.y=-0.225;
  g.add(h,f,tip); g.userData={len:0.24,tip,offsetY:0.015}; tools.brush=g;
})();
(function(){ const g=new THREE.Group(); const b=cyl(0.006,0.006,0.13,std('#1d1d1d',0.3,0.2)); b.position.y=-0.075; const n=new THREE.Mesh(new THREE.ConeGeometry(0.0045,0.016,10),std('#b8b8b8',0.2,0.9)); n.rotation.x=Math.PI; n.position.y=-0.142; g.add(b,n); g.userData={len:0.15}; tools.pen=g; })();
(function(){ const g=new THREE.Group(); const s=box(0.012,0.065,0.012,std('#ddd',0.95)); s.position.y=-0.03; g.add(s); g.userData={len:0.065,tip:s}; tools.stick=g; })();
(function(){ const g=new THREE.Group(); const b=cyl(0.0045,0.0045,0.15,std('#2f5d3a',0.5),6); b.position.y=-0.085; const w=new THREE.Mesh(new THREE.ConeGeometry(0.0045,0.016,6),std('#e3c9a0',0.8)); w.rotation.x=Math.PI; w.position.y=-0.162; g.add(b,w); g.userData={len:0.17}; tools.pencil=g; })();
(function(){ const g=new THREE.Group(); const h=cyl(0.007,0.006,0.1,std('#5a3a24',0.5)); h.position.y=-0.01; const sh=cyl(0.002,0.002,0.06,std('#bbb',0.25,0.9),6); sh.position.y=-0.09;
  const bl=box(0.028,0.06,0.0015,std('#c9cdd1',0.2,0.95)); bl.position.y=-0.15; g.add(h,sh,bl); g.userData={len:0.18}; tools.knife=g; })();
(function(){ const g=new THREE.Group(); g.userData={len:0.0}; tools.finger=g; })();
(function(){ const g=new THREE.Group(); const h=new THREE.Mesh(new THREE.SphereGeometry(0.022,16,12),std('#8a5a34',0.5)); h.scale.set(1,0.8,1); h.position.y=0.0; const sh=cyl(0.0035,0.0045,0.1,std('#c9ccd0',0.25,0.9),8); sh.position.y=-0.065;
  const tip=new THREE.Mesh(new THREE.CylinderGeometry(0.0045,0.002,0.018,8,1,true),std('#d9dce0',0.2,0.95)); tip.position.y=-0.122; g.add(h,sh,tip); g.userData={len:0.13}; tools.gouge=g; })();
(function(){ const g=new THREE.Group(); const hd=cyl(0.008,0.008,0.11,std('#3a2a20',0.5)); hd.position.y=-0.05; const fork=box(0.004,0.05,0.07,std('#a0a4a8',0.3,0.8)); fork.position.y=-0.12;
  const roll=cyl(0.02,0.02,0.1,std('#1d1d1f',0.35),20); roll.rotation.z=Math.PI/2; roll.position.y=-0.15; g.add(hd,fork,roll); g.userData={len:0.16,tip:roll}; tools.brayer=g; })();
(function(){ const g=new THREE.Group(); const disc=cyl(0.055,0.055,0.012,std('#3b2f22',0.7),24); disc.position.y=-0.03; const knot=new THREE.Mesh(new THREE.TorusGeometry(0.018,0.006,8,18),std('#c9a46a',0.8)); knot.position.y=-0.012; knot.rotation.x=Math.PI/2;
  g.add(disc,knot); g.userData={len:0.036}; tools.baren=g; })();
(function(){ const g=new THREE.Group(); const m=std('#cfd3d8',0.22,0.9); [-1,1].forEach(sg=>{ const p=box(0.004,0.13,0.0025,m); p.position.set(sg*0.0035,-0.065,0); p.rotation.z=sg*0.035; g.add(p); });
  g.userData={len:0.13}; tools.tweezers=g; })();
(function(){ const g=new THREE.Group(); const h=box(0.03,0.07,0.022,std('#2d4f7a',0.5)); h.position.y=-0.035; const pad=box(0.11,0.012,0.06,std('#3a3a3c',0.9)); pad.position.y=-0.075;
  g.add(h,pad); g.userData={len:0.08}; tools.float=g; })();
(function(){ const g=new THREE.Group(); const sp=cyl(0.006,0.007,0.17,std('#c9a978',0.5),10); sp.position.y=-0.06;
  const wrap=cyl(0.016,0.016,0.075,std('#b5432a',0.95),16); wrap.position.y=-0.05; const pt=new THREE.Mesh(new THREE.ConeGeometry(0.007,0.04,10),std('#c9a978',0.5)); pt.rotation.x=Math.PI; pt.position.y=-0.165;
  g.add(sp,wrap,pt); g.userData={len:0.185,tip:wrap}; tools.bobbin=g; })();
Object.values(tools).forEach(t=>{ t.visible=false; scene.add(t); });

