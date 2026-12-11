/* ================= the gallery: four walls, two pedestals, a shelf of studies ================= */
// slots are interleaved across the walls so they fill evenly as the collection grows
const SLOT_DEFS=(()=>{
  const B=[-2.3,1.2,-1.15,2.3].map(x=>({p:[x,1.72,-2.365],r:0,wall:'back'}));
  const Rt=[2.85].map(z=>({p:[3.375,1.72,z],r:-Math.PI/2,wall:'right'}));   // the loom stands in front of the middle of this wall
  const F=[1.15,-1.15,0,2.3,-2.3].map(x=>({p:[x,1.72,3.565],r:Math.PI,wall:'front'}));
  const L=[2.0,0.95,3.05].map(z=>({p:[-2.965,1.72,z],r:Math.PI/2,wall:'left'}));
  const out=[]; for(let i=0;i<5;i++) [B,Rt,F,L].forEach(w=>{ if(w[i]) out.push(w[i]); });
  const UP=2.88, Bu=[-2.3,-1.15,0,1.2,2.3].map(x=>({p:[x,UP,-2.365],r:0,small:1})), Ru=[-1.7,2.85,-0.55,0.55,1.7].map(z=>({p:[3.375,UP,z],r:-Math.PI/2,small:1})),
    Fu=[1.15,-1.15,0,2.3,-2.3].map(x=>({p:[x,UP,3.565],r:Math.PI,small:1})), Lu=[2.0,0.95,3.05].map(z=>({p:[-2.965,UP,z],r:Math.PI/2,small:1}));
  for(let i=0;i<5;i++) [Bu,Ru,Fu,Lu].forEach(w=>{ if(w[i]) out.push(w[i]); });   // a second, higher row, salon style
  return out;
})();
const PEDESTAL_DEFS=[{x:-1.45,z:2.55},{x:1.6,z:2.8},{x:-2.25,z:1.05},{x:0.1,z:3.05}];
const frameWood=std('#2b211b',0.6), plinthMat=std('#b4b1ac',0.9);
const displays=[]; // {g, frame, pic, plaque, workId, center(), normal, kind}
function plaqueTex(title,line){ const c=mkCanvas(512,176), x=c.getContext('2d'); x.fillStyle='#f6f2ea'; x.fillRect(0,0,512,176);
  x.fillStyle='#2a2420'; x.font='500 46px "Instrument Serif", Georgia, serif'; let t=title; while(x.measureText(t).width>470 && t.length>4) t=t.slice(0,-2); if(t!==title) t=t.trim()+'…'; x.fillText(t,22,74);
  x.fillStyle='#6b625a'; x.font='26px "Hanken Grotesk", system-ui, sans-serif'; let l=line||''; while(x.measureText(l).width>470 && l.length>4) l=l.slice(0,-2); x.fillText(l,22,128); return canvasTex(c); }
const POOL_TEX=(()=>{ const c=mkCanvas(256,256), x=c.getContext('2d');
  const g=x.createRadialGradient(128,96,8,128,120,150); g.addColorStop(0,'rgba(255,232,200,0.75)'); g.addColorStop(0.45,'rgba(255,224,186,0.3)'); g.addColorStop(1,'rgba(255,220,180,0)');
  x.fillStyle=g; x.fillRect(0,0,256,256); return canvasTex(c); })();
function makeDisplay(group,kind){
  const frame=box(1,1,0.035,frameWood); group.add(frame);
  // the work is lit by its own picture light, so it is mostly self-lit (emissive) and shown untone-mapped: its colours
  // come through as painted instead of being greyed by the room's light and the camera's tone curve
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({roughness:0.8,color:'#6a6560',emissive:'#ffffff',emissiveIntensity:0.0,toneMapped:false})); pic.position.z=0.019; group.add(pic);
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.069),new THREE.MeshStandardMaterial({roughness:0.9})); plaque.visible=false; group.add(plaque);
  const d={g:group,frame,pic,plaque,workId:null,kind};
  // the light's pool on the wall around the frame, brightest just above it, fading out
  d.pool=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:POOL_TEX,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:0.46})); d.pool.position.z=-0.03; d.pool.visible=(kind==='wall'); group.add(d.pool);
  if(kind==='wall'){ // a can light on a rod from the ceiling, aimed down at the work
    const can=new THREE.Group(); group.add(can); d.can=can;
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.042,0.05,0.16,20),std('#1b1a19',0.45,0.3)); body.rotation.x=Math.PI/2; can.add(body);
    const mouth=new THREE.Mesh(new THREE.CircleGeometry(0.044,20),new THREE.MeshBasicMaterial({color:'#fff1d6',toneMapped:false})); mouth.position.z=0.081; can.add(mouth);
    d.rod=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,1,8),std('#1b1a19',0.5,0.3)); group.add(d.rod); }
  displays.push(d); return d; }
SLOT_DEFS.forEach(def=>{ const g=new THREE.Group(); g.position.set(...def.p); g.rotation.y=def.r; scene.add(g); g.visible=false; const d=makeDisplay(g,'wall'); d.small=!!def.small; });
// the fourth wall and its trim, so the room can be seen all the way round
addWall(Math.PI,0,3.6);
const bb3=box(9,0.12,0.03,trim); bb3.position.set(0,0.06,3.585); scene.add(bb3);
{ const a=box(0.03,0.12,2.55,trim); a.position.set(3.385,0.06,-3.225); scene.add(a); const b=box(0.03,0.12,5.15,trim); b.position.set(3.385,0.06,1.925); scene.add(b); }
// pedestals with small display easels, for the newest work
const capMat=std('#7a7875',0.95);
PEDESTAL_DEFS.forEach(({x,z})=>{ const ped=new THREE.Group(); ped.position.set(x,0,z); ped.rotation.y=Math.atan2(-x,-z+0.3); scene.add(ped);
  const plinth=box(0.46,1.0,0.46,plinthMat); plinth.position.y=0.5; ped.add(plinth); const cap=box(0.5,0.03,0.5,capMat); cap.receiveShadow=true; cap.position.y=1.015; ped.add(cap);
  const st=new THREE.Group(); st.position.set(0,1.03,0.02); ped.add(st);
  [-1,1].forEach(sg=>{ const l=box(0.018,0.52,0.018,wood); l.position.set(0.12*sg,0.25,0.02); l.rotation.z=-0.12*sg; l.rotation.x=-0.16; st.add(l); });
  const back=box(0.018,0.5,0.018,wood); back.position.set(0,0.23,-0.12); back.rotation.x=0.42; st.add(back);
  const lipE=box(0.36,0.022,0.05,wood); lipE.position.set(0,0.07,0.06); st.add(lipE);
  const g=new THREE.Group(); g.position.set(0,0.3,0.035); g.rotation.x=-0.16; st.add(g); g.visible=false;
  const d=makeDisplay(g,'pedestal'); d.ped=ped; d.stand=st;
  // an object (a pot) stands on the plinth itself, under its own small light
  d.vessel=new THREE.Group(); d.vessel.position.set(0,1.03,0); d.vessel.visible=false; ped.add(d.vessel);
  // lit as a museum lights a pot: a key from a ceiling can in front and to one side, about 35 degrees off vertical, so the
  // form has a lit side, a shadow side and long highlights on the glaze; a weaker fill from the other side opens the
  // shadow without flattening it. The same two lights serve a picture on the stand.
  ped.updateMatrixWorld(true); d.aim=new THREE.Object3D(); d.aim.position.set(0,1.12,0.02); ped.add(d.aim);
  d.lights=[[-0.62,2.55,0.78,1.75,0.17],[0.78,2.7,0.55,0,0.22],[0.25,2.6,-0.75,0.95,0.14]].map(([x,y,z,k,ang],i)=>{ const L=new THREE.SpotLight('#fff3e4',k,0,ang,0.6,1); L.position.set(x,y,z);
    if(i===0){ L.castShadow=true; L.shadow.mapSize.set(512,512); L.shadow.bias=-0.0004; L.shadow.radius=4; L.shadow.camera.near=0.5; L.shadow.camera.far=3; } L.target=d.aim; L.userData.k=k; if(k>0) ped.add(L);
    const can=new THREE.Group(); can.position.set(x,y,z); ped.add(can); can.lookAt(ped.localToWorld(d.aim.position.clone()));
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.048,0.15,20),std('#1b1a19',0.45,0.3)); body.rotation.x=Math.PI/2; can.add(body);
    const mouth=new THREE.Mesh(new THREE.CircleGeometry(0.042,20),new THREE.MeshBasicMaterial({color:'#fff1d6',toneMapped:false})); mouth.position.z=0.076; can.add(mouth);
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,4-y,8),std('#1b1a19',0.5,0.3)); rod.position.set(x,y+(4-y)/2,z); ped.add(rod);
    return L; });
  // four recessed pucks in the corners of the top, each a small warm disc angled in toward the object; the two in front
  // carry real light (low, from below the eye, filling the underside of the rim and the foot), the back two glow
  d.pucks=[]; [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sz],i)=>{ const px=sx*0.205, pz=sz*0.205;
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(0.019,0.019,0.004,20),std('#6b6762',0.4,0.6)); rim.position.set(px,1.0305,pz); ped.add(rim);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(0.013,20),new THREE.MeshBasicMaterial({color:'#fff0d8',toneMapped:false})); lens.rotation.x=-Math.PI/2; lens.position.set(px,1.0329,pz); ped.add(lens);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(0.11,0.11),new THREE.MeshBasicMaterial({map:POOL_TEX,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:0.22})); glow.rotation.x=-Math.PI/2; glow.position.set(px*0.86,1.0315,pz*0.86); ped.add(glow);
  });
  d.lights=d.lights.filter(L=>L.userData.k>0);
  d.vlight={set intensity(v){ d.lights.forEach(L=>{ L.intensity=v?L.userData.k*v/0.8:L.userData.k; L.userData.off=!v; }); }}; });
/* the north window: polished stone slabs hang in its panes on fine wire, lit from behind by the daylight, as agate
   slabs are shown. Middle row first (eye level), then the top row, then the bottom. */
const WIN_SLOTS=[[0.4,0],[-0.4,0],[0.4,0.635],[-0.4,0.635],[0.4,-0.635],[-0.4,-0.635]];
WIN_SLOTS.forEach(([dz,dy])=>{ const g=new THREE.Group(); g.position.set(-2.895,1.9+dy,-0.6+dz); g.rotation.y=Math.PI/2; scene.add(g); g.visible=false;
  const pic=new THREE.Object3D(); g.add(pic);
  displays.push({g,pic,kind:'window',workId:null,paneTop:0.3}); });
const wireMat=std('#9a9a96',0.35,0.8);
function buildSlab(d,w){
  const o=w.obj; d.g.clear(); d.g.add(d.pic); d.g.visible=false;
  const sc=o.display||3.6, th=(o.thick||0.005)*sc;
  const shp=new THREE.Shape(o.outline.map(p=>new THREE.Vector2(p[0]*sc,p[1]*sc)));
  const geo=new THREE.ExtrudeGeometry(shp,{depth:th,bevelEnabled:true,bevelThickness:0.0008,bevelSize:0.0008,bevelSegments:2,curveSegments:1}); geo.translate(0,0,-th/2);
  const uv=geo.attributes.uv, pos=geo.attributes.position, W=o.width*sc, H=o.height*sc;
  for(let i=0;i<uv.count;i++) uv.setXY(i,pos.getX(i)/W+0.5,pos.getY(i)/H+0.5);
  /* the daylight behind comes through the stone: its glow is the light-box photograph of the slab, shown as it is,
     not tone-mapped, like the window itself; the polish still mirrors the room a little */
  const face=new THREE.MeshPhysicalMaterial({color:'#2a2a2a',roughness:0.15,clearcoat:1,clearcoatRoughness:0.04,envMap:getEnv(),envMapIntensity:0.35,emissive:'#ffffff',emissiveIntensity:0.0,toneMapped:false});
  const edge=std('#2c241d',0.9);
  const m=new THREE.Mesh(geo,[face,edge]); d.g.add(m);
  // the wire: from a small hole near the top of the slab up to the glazing bar above
  let top=-1e9; o.outline.forEach(p=>{ if(p[1]*sc>top) top=p[1]*sc; });
  const L=Math.max(0.02,d.paneTop-top); const wire=new THREE.Mesh(new THREE.CylinderGeometry(0.0007,0.0007,L,5),wireMat); wire.position.set(0,top+L/2,0); d.g.add(wire);
  const tex=(url,srgb)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ if(srgb) t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.map,true),tex(o.glow,true),tex(o.rough),tex(o.bump),tex(o.uv,true)]).then(([mp,gl,r,b,uvt])=>{ if(d.workId!==w.id) return;
    if(uvt){ face.userData.uvTex=uvt; face.userData.uvK=1.5; }
    if(mp) face.map=mp; if(gl){ face.emissiveMap=gl; face.emissiveIntensity=1.25; } if(r){ face.roughnessMap=r; face.roughness=1; } if(b){ face.bumpMap=b; face.bumpScale=0.0002*sc; }
    face.needsUpdate=true; d.g.visible=true; if(uvOn) applyUV(true); });
  d.size=[W,H];
}
/* Build a geode from geode.json (made by geode.py) in three.js. Shared by render_geode.js and the studio page.
   buildGeode(THREE, data, tex, opt) -> THREE.Group, the cut face at z = 0 facing +z.
   tex: {face, faceRough, faceBump, shell, shellBump} textures (any may be null).
   opt: {env, transmission (0..1), grow (0..1: crystals partly grown), closed (the uncut nodule), sawn} */
function buildGeode(THREE, d, tex, opt){
  opt=opt||{}; const g=new THREE.Group(), K=d.K, M=d.M, S=1e-4;
  const grid=(arr,flipFaces)=>{ const pos=new Float32Array(M*K*3), uv=new Float32Array(M*K*2);
    for(let i=0;i<M*K;i++){ pos[i*3]=arr[i*3]*S; pos[i*3+1]=arr[i*3+1]*S; pos[i*3+2]=arr[i*3+2]*S; uv[i*2]=(i%K)/K; uv[i*2+1]=Math.floor(i/K)/(M-1); }
    const idx=[]; for(let j=0;j<M-1;j++) for(let k=0;k<K;k++){ const a=j*K+k, b=j*K+(k+1)%K, c=(j+1)*K+k, e=(j+1)*K+(k+1)%K;
      if(flipFaces) idx.push(a,c,b,b,c,e); else idx.push(a,b,c,b,e,c); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  // the outside: a half-shell of crusty rock
  const shellMat=new THREE.MeshStandardMaterial({map:tex.shell||null,bumpMap:tex.shellBump||null,bumpScale:0.0025,roughness:0.95,color:tex.shell?'#ffffff':'#9a8f80',envMap:opt.env||null,envMapIntensity:0.4});
  const shell=new THREE.Mesh(grid(d.shell,false),shellMat); shell.castShadow=true; shell.receiveShadow=true; g.add(shell);
  if(opt.closed){ const other=shell.clone(); other.scale.z=-1; other.material=shellMat.clone(); other.material.side=THREE.BackSide; g.add(other); return g; }
  // the cut face: the outer rim with the hollow's rim as a hole, mapped across its box
  const shp=new THREE.Shape(d.outline.map(p=>new THREE.Vector2(p[0],p[1]))); shp.holes.push(new THREE.Path(d.hole.map(p=>new THREE.Vector2(p[0],p[1]))));
  const fg=new THREE.ShapeGeometry(shp,1); const uv=fg.attributes.uv, pp=fg.attributes.position;
  for(let i=0;i<uv.count;i++) uv.setXY(i,pp.getX(i)/d.width+0.5,pp.getY(i)/d.height+0.5);
  const faceMat=new THREE.MeshPhysicalMaterial({map:tex.face||null,roughnessMap:tex.faceRough||null,roughness:1,bumpMap:tex.faceBump||null,bumpScale:0.0003,
    clearcoat:opt.sawn?0:1,clearcoatRoughness:0.04,envMap:opt.env||null,envMapIntensity:0.9});
  if(opt.gain){ faceMat.color.setScalar(Math.min(1,opt.gain+0.1)); shellMat.color.setScalar(Math.min(1,opt.gain+0.2)); }
  const face=new THREE.Mesh(fg,faceMat); face.position.z=0.0002; face.receiveShadow=true; g.add(face);
  // the hollow's wall, under the crystals: a pale crust of tiny crystals
  const cavMat=new THREE.MeshStandardMaterial({color:'#4a3a52',roughness:0.45,envMap:opt.env||null,envMapIntensity:0.8,side:THREE.DoubleSide});
  const cav=new THREE.Mesh(grid(d.cavity,true),cavMat); cav.receiveShadow=true; g.add(cav);
  // the crystals: hexagonal prisms with pyramid tips, merged into one mesh, colour from the pale root to the deep tip
  const gr=opt.grow==null?1:opt.grow, pos=[], col=[];
  const pale=new THREE.Color('#e9e2ef'), Y=new THREE.Vector3(0,1,0), q=new THREE.Quaternion(), v=new THREE.Vector3();
  const ring=(y,r,tw)=>{ const a=[]; for(let i=0;i<6;i++){ const t=tw+i*Math.PI/3; a.push([Math.cos(t)*r,y,Math.sin(t)*r]); } return a; };
  for(const c of d.crystals){
    const [x,y,z,dx,dy,dz,Lq,Rq,deep,tw]=c; const L=Lq*S*gr, R=Rq*S*Math.min(1,0.35+gr*0.65); if(L<=0) continue;
    const dir=new THREE.Vector3(dx*S,dy*S,dz*S).normalize(); q.setFromUnitVectors(Y,dir);
    const base=new THREE.Vector3(x*S,y*S,z*S).addScaledVector(dir,-R*0.6);
    const tipLen=Math.min(L*0.45,R*1.7), body=L+R*0.6-tipLen;
    const r0=ring(0,R*0.92,tw*0.1), r1=ring(body,R,tw*0.1), tip=[0,body+tipLen,0];
    const amc=new THREE.Color().setHSL(0.775+0.02*Math.sin(tw),0.5+0.3*deep/100,0.40-0.27*deep/100);
    const P=p=>{ v.set(p[0],p[1],p[2]).applyQuaternion(q).add(base); return [v.x,v.y,v.z]; };
    const dz0=Math.min(1,Math.max(0,-z*S/(d.depth*0.8)));   // how deep in the hollow: less light reaches there
    const C=t=>{ const k=Math.pow(Math.min(1,t),0.45); const cc=pale.clone().lerp(amc,k);
      const ao=(0.35+0.65*Math.pow(Math.min(1,t),0.6))*(1-0.45*dz0)*(opt.gain||1); return [cc.r*ao,cc.g*ao,cc.b*ao]; };
    const tri=(a,b,c,ta,tb,tc)=>{ pos.push(...P(a),...P(b),...P(c)); col.push(...C(ta),...C(tb),...C(tc)); };
    const hgt=body+tipLen, tf=y_=>y_/hgt;
    for(let i=0;i<6;i++){ const j=(i+1)%6;
      tri(r0[i],r1[i],r1[j],0,tf(body),tf(body)); tri(r0[i],r1[j],r0[j],0,tf(body),0);
      tri(r1[i],tip,r1[j],tf(body),1,tf(body)); }
  }
  const cg=new THREE.BufferGeometry(); cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); cg.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); cg.computeVertexNormals();
  const crysMat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:0.07,metalness:0,clearcoat:1,clearcoatRoughness:0.03,envMap:opt.env||null,envMapIntensity:1.2,
    transmission:opt.transmission||0,thickness:0.004,ior:1.54,attenuationColor:new THREE.Color('#8a4fb0'),attenuationDistance:0.02,specularIntensity:1});
  const crys=new THREE.Mesh(cg,crysMat); crys.castShadow=true; crys.receiveShadow=true; g.add(crys);
  return g;
}


/* A flat-ground blade and its handle, from blade.json (damascus.py). Length along +x (handle at x<0), height along +y
   (edge at the bottom), thickness along z. tex: {colR, colL, roughR, roughL}. opt: {env, handle:'walnut'|...}. */
function buildBlade(THREE, d, tex, opt){
  opt=opt||{}; const g=new THREE.Group(), n=d.xs.length, m=28;
  const thick=(x,v)=>{ const gl=1-d.flat; let t=v>=gl?d.spine:d.edge+(d.spine-d.edge)*Math.min(1,v/gl); const h=Math.min(1,Math.max(0,x/d.plunge)); return t*h+d.spine*(1-h); };
  const face=(sg)=>{ const P=[],U=[],I=[];
    for(let i=0;i<n;i++){ const x=d.xs[i], e=d.edgeLine[i], s=d.spineLine[i]; for(let j=0;j<=m;j++){ const v=j/m; P.push(x,e+v*(s-e),sg*thick(x,v)/2); U.push(x/d.length,v); } }
    for(let i=0;i<n-1;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j, b=a+m+1; if(sg>0) I.push(a,b,a+1,a+1,b,b+1); else I.push(a,a+1,b,a+1,b+1,b); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); geo.setIndex(I); geo.computeVertexNormals(); return geo; };
  const mat=(c,r)=>new THREE.MeshPhysicalMaterial({map:c||null,roughnessMap:r||null,roughness:1,metalness:0.9,color:c?'#ffffff':'#b8bcc0',envMap:opt.env||null,envMapIntensity:opt.envK||1.4,clearcoat:0.15,clearcoatRoughness:0.3});
  const R=new THREE.Mesh(face(1),mat(tex.colR,tex.roughR)), L=new THREE.Mesh(face(-1),mat(tex.colL,tex.roughL));
  // the spine: a narrow flat strip along the top, joining the two faces
  { const P=[],I=[]; for(let i=0;i<n;i++){ const x=d.xs[i], s=d.spineLine[i], t=thick(x,1)/2; P.push(x,s,t,x,s,-t); }
    for(let i=0;i<n-1;i++){ const a=i*2; I.push(a,a+1,a+2,a+1,a+3,a+2); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setIndex(I); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#5a5c60',roughness:0.45,metalness:1,envMap:opt.env||null}))); }
  [R,L].forEach(b=>{ b.castShadow=true; b.receiveShadow=true; g.add(b); });
  // the handle: a bolster, two wooden scales with pins, a rounded butt
  const H=Math.max(...d.spineLine.slice(0,4))*0.86, hl=0.112, ht=0.0135, hy=H*0.5-0.0015;
  const bol=new THREE.Mesh(new THREE.BoxGeometry(0.009,H*1.04,ht*0.92),new THREE.MeshStandardMaterial({color:'#a8792f',roughness:0.3,metalness:1,envMap:opt.env||null}));
  bol.scale.z=0.85; bol.position.set(-0.0045,hy,0); bol.castShadow=true; g.add(bol);
  const wood=opt.woodTex||null;
  const shp=new THREE.Shape(); const r=H*0.5; shp.moveTo(0,-r*0.98); shp.lineTo(-hl+r*0.6,-r*1.05); shp.quadraticCurveTo(-hl,-r*1.08,-hl,-r*0.2); shp.lineTo(-hl,r*0.55); shp.quadraticCurveTo(-hl,r*1.05,-hl+r*0.7,r*1.02); shp.lineTo(0,r*0.98); shp.lineTo(0,-r*0.98);
  const hg=new THREE.ExtrudeGeometry(shp,{depth:ht,bevelEnabled:true,bevelThickness:0.0042,bevelSize:0.0045,bevelSegments:6,curveSegments:16}); hg.translate(0,0,-ht/2);
  const uv=hg.attributes.uv, pp=hg.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,pp.getX(i)/hl*1.0,pp.getY(i)/H+0.5+pp.getZ(i)*6);
  const hm=new THREE.Mesh(hg,new THREE.MeshPhysicalMaterial({color:wood?'#ffffff':'#5b3a24',map:wood,roughness:0.42,clearcoat:0.6,clearcoatRoughness:0.25,envMap:opt.env||null,envMapIntensity:0.6}));
  hm.position.set(-0.009,hy,0); hm.castShadow=true; g.add(hm);
  [0.028,0.07].forEach(px=>{ [1,-1].forEach(s=>{ const pin=new THREE.Mesh(new THREE.CylinderGeometry(0.0022,0.0022,0.001,16),new THREE.MeshStandardMaterial({color:'#c9a24a',roughness:0.25,metalness:1,envMap:opt.env||null}));
    pin.rotation.x=Math.PI/2; pin.position.set(-0.009-px,hy,s*(ht/2+0.0043)); g.add(pin); }); });
  return g;
}
function woodTexture(THREE,seed){ // walnut: dark, with irregular growth rings and a little figure, drawn from smooth noise
  const W=1024,Hh=256, c=document.createElement('canvas'); c.width=W; c.height=Hh; const x=c.getContext('2d'); let s=seed||5; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const G=32, grid=[]; for(let k=0;k<G*G;k++) grid.push(rnd());
  const vn=(u,v)=>{ const X=u*G, Y=v*G, i=Math.floor(X), j=Math.floor(Y), fx=X-i, fy=Y-j, a=grid[(j%G)*G+(i%G)], b=grid[(j%G)*G+((i+1)%G)], cc=grid[((j+1)%G)*G+(i%G)], dd=grid[((j+1)%G)*G+((i+1)%G)];
    const sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy); return a+(b-a)*sx+(cc-a)*sy+(a-b-cc+dd)*sx*sy; };
  const img=x.createImageData(W,Hh); for(let j=0;j<Hh;j++) for(let i=0;i<W;i++){ const u=i/W, v=j/Hh;
    const warp=vn(u*0.6,v*0.8)*1.6+vn(u*2.3+0.3,v*1.7)*0.5; const ring=v*5.5+warp, f=ring-Math.floor(ring); const late=Math.pow(Math.max(0,1-Math.abs(f-0.15)/0.18),1.5);
    const pores=vn(u*14,v*40)>0.82?0.8:1; const k=(0.78+0.22*vn(u*3,v*2)-0.5*late)*pores;
    const o=(j*W+i)*4; img.data[o]=82*k+10; img.data[o+1]=52*k+7; img.data[o+2]=33*k+5; img.data[o+3]=255; }
  x.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }


/* Inlays set into a painted panel: cabochons and agate slices in gold bezels, faceted stones, a strip of Damascus steel.
   buildInlays(THREE, d, tex, opt) -> Group in panel coordinates (metres; x right, y up, the panel's face at z = 0, out +z).
   d: inlay.json {size, cabs:[{x,y,ang,slab,a,b,h,side,region}], gems:[{x,y,gem,spin}], slices:[{x,y,r,slab,region}], trunk:{x,y0,y1,w,t}}
   tex: {slabs:{S1:{map,glow},...}, trunk: texture, gems:{amethyst: gem.json data, ...}}
   opt: {env (PMREM), gemEnv (cube), scale (multiply all sizes; 1 = as built), glow (0..1), gold (material)}
   Needs buildCab (cab_mesh.js) and buildGem (gem_mesh.js). */
function buildInlays(THREE, d, tex, opt){
  opt=opt||{}; const g=new THREE.Group(), env=opt.env||null;
  const gold=opt.gold||new THREE.MeshPhysicalMaterial({color:'#e0b65a',metalness:1,roughness:0.22,envMap:env,envMapIntensity:1.2,clearcoat:0.3});
  const bezel=(a,b,tube,x,y,ang)=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(1,tube,10,72),gold); t.scale.set(a,b,1); t.position.set(x,y,tube*0.6); t.rotation.z=ang||0; t.castShadow=true; g.add(t);
    const plate=new THREE.Mesh(new THREE.CircleGeometry(1,64),gold); plate.scale.set(a,b,1); plate.position.set(x,y,0.0003); plate.rotation.z=ang||0; g.add(plate); return t; };
  // the Damascus trunk: a strip of steel laid flush into the panel, its etched face up, edges eased
  if(d.trunk&&tex.trunk){ const T=d.trunk, Lh=T.y1-T.y0;
    const shp=new THREE.Shape(); const w=T.w/2, r=0.003; shp.moveTo(-w,T.y0); shp.lineTo(w,T.y0); shp.lineTo(w,T.y1-r); shp.quadraticCurveTo(w,T.y1,w-r,T.y1); shp.lineTo(-w+r,T.y1); shp.quadraticCurveTo(-w,T.y1,-w,T.y1-r); shp.lineTo(-w,T.y0);
    const geo=new THREE.ExtrudeGeometry(shp,{depth:T.t,bevelEnabled:true,bevelThickness:0.0006,bevelSize:0.0006,bevelSegments:2,curveSegments:8});
    const uv=geo.attributes.uv, p=geo.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,(p.getY(i)-T.y0)/Lh,(p.getX(i)+w)/(2*w));   // texture runs along the trunk
    const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({map:tex.trunk,metalness:0.6,roughness:0.4,envMap:env,envMapIntensity:0.8,clearcoat:0.15,emissive:'#ffffff',emissiveMap:tex.trunk,emissiveIntensity:opt.glow||0}));
    m.position.set(T.x,0,-T.t*0.55); m.castShadow=true; m.receiveShadow=true; g.add(m); }
  // agate slices: a disc of the slab, polished, in a gold rim
  for(const s of d.slices||[]){ const S=tex.slabs&&tex.slabs[s.slab]; if(!S) continue; const [u0,v0,u1,v1]=s.region;
    const geo=new THREE.CircleGeometry(s.r,96); const uv=geo.attributes.uv, p=geo.attributes.position;
    for(let i=0;i<uv.count;i++) uv.setXY(i,u0+(p.getX(i)/s.r*0.5+0.5)*(u1-u0),v0+(p.getY(i)/s.r*0.5+0.5)*(v1-v0));
    const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({map:S.map,roughness:0.08,clearcoat:1,clearcoatRoughness:0.03,envMap:env,envMapIntensity:0.9,emissive:'#ffffff',emissiveMap:S.glow||null,emissiveIntensity:S.glow?(opt.glow!=null?opt.glow*0.6:0.12):0}));
    m.position.set(s.x,s.y,0.0032); g.add(m);
    const side=new THREE.Mesh(new THREE.CylinderGeometry(s.r,s.r,0.003,96,1,true),new THREE.MeshStandardMaterial({color:'#4a3a2c',roughness:0.8})); side.rotation.x=Math.PI/2; side.position.set(s.x,s.y,0.0017); g.add(side);
    bezel(s.r+0.0012,s.r+0.0012,0.0016,s.x,s.y,0); }
  // cabochons, each in a gold bezel, turned as the stone-setter chose
  for(const c of d.cabs||[]){ const S=tex.slabs&&tex.slabs[c.slab]; if(!S) continue;
    const m=buildCab(THREE,{a:c.a,b:c.b,h:c.h,side:c.side,region:c.region},{map:S.map,glow:S.glow},{env,glowK:opt.glow!=null?opt.glow*0.5:0.08});
    const hold=new THREE.Group(); hold.add(m); m.rotation.x=Math.PI/2; hold.rotation.z=(c.ang||0)*Math.PI/180; hold.position.set(c.x,c.y,0.0004); g.add(hold);
    bezel(c.a+0.0009,c.b+0.0009,0.0011,c.x,c.y,(c.ang||0)*Math.PI/180); }
  // faceted stones at the spirals' hearts: table out, set low in a gold collet
  for(const s of d.gems||[]){ const G=tex.gems&&tex.gems[s.gem]; if(!G||!opt.gemEnv) continue;
    const m=buildGem(THREE,G,opt.gemEnv,{bounces:5}); const hold=new THREE.Group(); hold.add(m); m.rotation.x=Math.PI/2; m.rotation.y=s.spin||0;
    hold.position.set(s.x,s.y,G.size[1]*0.12); g.add(hold); const R=G.size[0]/2, R2=G.size[2]/2; bezel(R+0.0005,R2+0.0005,0.0008,s.x,s.y,s.spin||0); }
  return g;
}


/* stones and steel set into a painting (a work's inlay field): built once per work, cloned onto the wall and the easel */
const inlayCache=new Map();
/* a work's passes come from the database, or, for a large piece, from a file published with the page (passesFile) */
function passesOf(w){
  if(!w.passesFile) return store.db.collection('works/'+w.id+'/passes');
  const load=()=>fetch(w.passesFile).then(r=>r.json()).then(arr=>({docs:arr.map(p=>({id:p.id,data:()=>p})),metadata:{fromCache:false}}));
  return {orderBy:()=>({onSnapshot:(cb)=>{ let alive=true; load().then(sn=>{ if(alive) cb(sn); }).catch(()=>{}); return ()=>{ alive=false; }; }, get:load})};
}
function inlayFor(w,cb){ const I0=w.inlay; if(!I0) return;
  if(I0.file && !I0.data){ if(!I0._p) I0._p=fetch(I0.file).then(r=>r.json()).then(j=>{ I0.data=j.data; I0.gems=j.gems; }); I0._p.then(()=>inlayFor(w,cb)).catch(()=>{}); return; }
  const I=I0;
  const make=T=>{ const g=buildInlays(THREE,I.data,T,{env:getEnv(),gemEnv:gemEnv(),glow:0.22}); g.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); return g; };
  if(inlayCache.has(w.id)){ const c=inlayCache.get(w.id); if(c.T) cb(make(c.T)); else c.waiting.push(cb); return; }
  const entry={T:null,waiting:[cb]}; inlayCache.set(w.id,entry);
  const tex=(url)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  const ks=Object.keys(I.slabs||{});
  Promise.all([tex(I.trunk),...ks.map(k=>tex(I.slabs[k].map)),...ks.map(k=>tex(I.slabs[k].glow))]).then(arr=>{
    const T={trunk:arr[0],slabs:{},gems:I.gems||{}}; ks.forEach((k,i)=>T.slabs[k]={map:arr[1+i],glow:arr[1+ks.length+i]});
    entry.T=T; entry.waiting.forEach(f=>f(make(T))); entry.waiting=[]; });
}
let easelInlay=null;
function syncEaselInlay(){ const w=store.works.get(P.workId), want=!!(w&&w.inlay&&P.total&&P.done>=P.total&&paintMesh);
  if(!want){ if(easelInlay){ easelInlay.parent&&easelInlay.parent.remove(easelInlay); easelInlay=null; } return; }
  if(easelInlay&&easelInlay.userData.work===w.id&&easelInlay.parent===paintMesh) return;
  if(easelInlay){ easelInlay.parent&&easelInlay.parent.remove(easelInlay); easelInlay=null; }
  const id=w.id; inlayFor(w,g=>{ if(P.workId!==id||!(P.total&&P.done>=P.total)) return; const c=g; c.userData.work=id; c.scale.setScalar(planeW/w.inlay.data.size); c.position.z=0.0012; paintMesh.add(c); easelInlay=c; });
}
/* a blade lies on a small walnut stand on the pedestal, tipped toward the room so its face catches the light */
function buildBladePed(d,w){
  const o=w.obj; d.vessel.clear(); d.vessel.visible=false;
  const tex=(url,srgb)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ if(srgb) t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.colR,true),tex(o.colL,true),tex(o.roughR),tex(o.roughL)]).then(([colR,colL,roughR,roughL])=>{ if(d.workId!==w.id) return;
    const B=buildBlade(THREE,o.data,{colR,colL,roughR,roughL},{env:getEnv(),envK:1.1,woodTex:woodTexture(THREE,7)}); B.traverse(m=>{ if(m.isMesh) m.castShadow=true; });
    const sc=o.display||1.5, hold=new THREE.Group(); const L=o.data.length;
    B.position.x=-(L-0.11)/2; B.rotation.x=-0.62; hold.add(B); hold.scale.setScalar(sc); hold.rotation.y=o.turn||0;
    // the stand: a low walnut block with two cradles
    const wood=new THREE.MeshStandardMaterial({color:'#2a190e',roughness:0.5}); const base=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.012,0.06),wood); base.position.y=0.006; base.castShadow=base.receiveShadow=true; hold.add(base);
    [-0.07,0.06].forEach(x=>{ const c=new THREE.Mesh(new THREE.BoxGeometry(0.014,0.024,0.04),wood); c.position.set(x,0.02,0); hold.add(c); });
    const bb=new THREE.Box3().setFromObject(hold); hold.position.set(0,-bb.min.y+0.001,0.02); B.position.y=0.028;
    d.vessel.add(hold); const bb2=new THREE.Box3().setFromObject(hold); d.vessel.userData.h=bb2.max.y-bb2.min.y; d.size=[bb2.max.x-bb2.min.x,d.vessel.userData.h]; d.vessel.visible=true; });
  d.vlight.intensity=0.8;
}
/* Faceted gems in three.js, traced exactly: the stone is convex (the inside of all its facet planes), so a ray inside
   leaves by the nearest facet ahead of it. At each facet the light splits by Fresnel's law: some reflects back in, the
   rest refracts out; past the critical angle it all reflects (total internal reflection), which is what makes a
   well-cut stone bright. Each colour is traced with its own refractive index (dispersion: the fire), and dimmed by the
   stone's absorption over the path it travelled inside (its body colour, deeper in a bigger stone).
   makeGemEnv(THREE, renderer) -> a cube texture of a jeweller's light: small bright lamps on dark.
   buildGem(THREE, data, envCube, opt) -> THREE.Mesh. opt: {bounces (6), disperse (true), scale} */
function makeGemEnv(THREE, renderer, opt){
  opt=opt||{}; const es=new THREE.Scene(); es.background=new THREE.Color(opt.bg||'#0d0d0f');
  const lamp=(w,h,x,y,z,k,c)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c||'#ffffff').multiplyScalar(k),side:THREE.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); es.add(m); };
  // a big soft box overhead, two strip lights, a ring of small hard lamps, a dim warm floor: contrast is what makes sparkle
  lamp(2.0,1.4,0,3,0.4,2.2); lamp(0.35,2.2,2.4,1.2,-0.6,3.0,'#e8f0ff'); lamp(0.35,2.2,-2.4,1.0,0.8,2.6,'#fff3e2');
  for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; lamp(0.14,0.14,Math.cos(a)*2.2,1.6+0.6*Math.sin(i*1.7),Math.sin(a)*2.2,9.0); }
  for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+0.3; lamp(0.5,0.08,Math.cos(a)*2.6,-0.2,Math.sin(a)*2.6,1.2,'#ffe2c4'); }
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshBasicMaterial({color:new THREE.Color(opt.floor||'#2a2622')})); fl.rotation.x=-Math.PI/2; fl.position.y=-1.2; es.add(fl);
  const rt=new THREE.WebGLCubeRenderTarget(opt.size||256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const cc=new THREE.CubeCamera(0.1,20,rt); cc.update(renderer,es); return rt.texture;
}
function buildGem(THREE, d, env, opt){
  opt=opt||{}; const N=d.planes.length;
  const pos=new Float32Array(d.tris.length*9); d.tris.forEach((t,i)=>{ for(let k=0;k<9;k++) pos[i*9+k]=t[k]; });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.computeVertexNormals();
  const planes=d.planes.map(p=>new THREE.Vector4(p[0],p[1],p[2],p[3]));
  const B=opt.bounces||6;
  const mat=new THREE.ShaderMaterial({
    uniforms:{env:{value:env},planes:{value:planes},ior:{value:d.ior},disp:{value:opt.disperse===false?0:d.dispersion},absorb:{value:new THREE.Vector3(...d.absorb)},
      camObj:{value:new THREE.Vector3()},rotW:{value:new THREE.Matrix3()},gain:{value:opt.gain||1.0}},
    vertexShader:`varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`
      #define NP ${N}
      uniform samplerCube env; uniform vec4 planes[NP]; uniform float ior; uniform float disp; uniform vec3 absorb; uniform vec3 camObj; uniform mat3 rotW; uniform float gain;
      varying vec3 vP; varying vec3 vN;
      vec3 toW(vec3 v){ return normalize(rotW*v); }
      vec3 envc(vec3 dirObj){ return textureCube(env, toW(dirObj)).rgb; }
      float fres(float c, float n1, float n2){ float r0=(n1-n2)/(n1+n2); r0*=r0; float x=1.0-clamp(c,0.0,1.0); return r0+(1.0-r0)*x*x*x*x*x; }
      // trace one colour: returns the light leaving toward the eye
      float trace(vec3 p, vec3 dir, vec3 n, float eta, int ch){
        float cosi=dot(-dir,n); float F=fres(cosi,1.0,eta);
        float outv=F*envc(reflect(dir,n))[ch];
        vec3 r=refract(dir,n,1.0/eta); float thr=1.0-F; float a=ch==0?absorb.x:(ch==1?absorb.y:absorb.z);
        for(int b=0;b<${B};b++){
          float tmin=1e9; vec3 ne=vec3(0.0);
          for(int i=0;i<NP;i++){ vec3 np=planes[i].xyz; float dn=dot(np,r); if(dn>1e-6){ float t=(planes[i].w-dot(np,p))/dn; if(t<tmin){ tmin=t; ne=np; } } }
          p+=r*tmin; thr*=exp(-a*tmin);
          vec3 tout=refract(r,-ne,eta);
          if(dot(tout,tout)<1e-6){ r=reflect(r,-ne); continue; }          // total internal reflection
          float c2=dot(r,ne); float F2=fres(dot(normalize(tout),ne),eta,1.0);
          outv+=thr*(1.0-F2)*envc(normalize(tout))[ch];
          thr*=F2; r=reflect(r,-ne);
        }
        outv+=thr*envc(r)[ch]*0.5;
        return outv;
      }
      void main(){
        vec3 n=normalize(vN); vec3 dir=normalize(vP-camObj);
        vec3 c;
        c.r=trace(vP,dir,n,ior-disp*0.5,0); c.g=trace(vP,dir,n,ior,1); c.b=trace(vP,dir,n,ior+disp*0.5,2);
        gl_FragColor=vec4(c*gain,1.0);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
  const m=new THREE.Mesh(geo,mat);
  m.onBeforeRender=(r,s,cam)=>{ m.updateMatrixWorld(); const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(); mat.uniforms.camObj.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); mat.uniforms.rotW.value.setFromMatrix4(m.matrixWorld); };
  return m;
}

/* Cabochons: a stone ground to a smooth dome and polished, cut from a slab so the best of its pattern sits on top.
   buildCab(THREE, d, tex, opt) -> Mesh. d: {a, b (half-axes, m), h (dome height), side (girdle height), region
   [u0,v0,u1,v1] of the slab's maps}. tex: {map, glow, rough}. The pattern is the slab's, seen straight down through
   the dome: bands in agate run down through the stone, so the curve of the dome shows them true. */
function buildCab(THREE, d, tex, opt){
  opt=opt||{}; const NR=48, NA=96, a=d.a, b=d.b, h=d.h, sd=d.side||0.0006, [u0,v0,u1,v1]=d.region;
  const P=[], UV=[], I=[];
  const prof=t=>h*Math.pow(Math.max(0,1-t*t),0.62);      // the dome's profile, a little fuller than a hemisphere's
  for(let i=0;i<=NR;i++){ const t=i/NR; for(let j=0;j<=NA;j++){ const ang=j/NA*Math.PI*2, x=Math.cos(ang)*a*t, z=Math.sin(ang)*b*t;
    P.push(x,sd+prof(t),z); UV.push(u0+(x/a*0.5+0.5)*(u1-u0), v1-(z/b*0.5+0.5)*(v1-v0)); } }
  for(let i=0;i<NR;i++) for(let j=0;j<NA;j++){ const p=i*(NA+1)+j, q=p+NA+1; I.push(p,p+1,q,p+1,q+1,q); }
  // the girdle band and the flat back
  const base=P.length/3;
  for(let j=0;j<=NA;j++){ const ang=j/NA*Math.PI*2, x=Math.cos(ang)*a, z=Math.sin(ang)*b, uu=u0+(Math.cos(ang)*0.5+0.5)*(u1-u0), vv=v1-(Math.sin(ang)*0.5+0.5)*(v1-v0);
    P.push(x,sd,z,x,0,z); UV.push(uu,vv,uu,vv); }
  for(let j=0;j<NA;j++){ const p=base+j*2; I.push(p,p+2,p+1,p+1,p+2,p+3); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2)); geo.setIndex(I); geo.computeVertexNormals();
  const mat=new THREE.MeshPhysicalMaterial({map:tex.map||null,roughness:0.12,clearcoat:1,clearcoatRoughness:0.02,envMap:opt.env||null,envMapIntensity:opt.envK||1.0,
    emissive:'#ffffff',emissiveMap:tex.glow||null,emissiveIntensity:tex.glow?(opt.glowK||0.10):0});
  if(opt.gain) mat.color.setScalar(opt.gain);
  const m=new THREE.Mesh(geo,mat); m.castShadow=true; return m;
}


/* the jeweller's case: a velvet-lined tray under glass on its own plinth, for cabochons and cut stones. Small things,
   shown four times life size so they can be seen from the room; under a lamp of their own. */
const CASE={x:-2.45,z:-1.8};
const caseG=new THREE.Group(); caseG.position.set(CASE.x,0,CASE.z); caseG.rotation.y=Math.atan2(-CASE.x,-CASE.z+0.3); scene.add(caseG);
{ const pl=box(0.62,0.92,0.46,std('#b4b1ac',0.9)); pl.position.y=0.46; caseG.add(pl);
  const vel=box(0.58,0.03,0.42,new THREE.MeshStandardMaterial({color:'#060507',roughness:1})); vel.position.y=0.935; vel.receiveShadow=true; caseG.add(vel);
  const rimM=std('#2a2522',0.6,0.2); [[0,0.955,0.215,0.62,0.03,0.012],[0,0.955,-0.215,0.62,0.03,0.012],[0.305,0.955,0,0.012,0.03,0.44],[-0.305,0.955,0,0.012,0.03,0.44]].forEach(([x,y,z,w,h,dd])=>{ const b=box(w,h,dd,rimM); b.position.set(x,y,z); caseG.add(b); });
  const glass=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.16,0.43),new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:0.02,transparent:true,opacity:0.07,envMapIntensity:1.0,depthWrite:false}));
  glass.position.y=1.06; caseG.add(glass); caseG.userData.glass=glass;
  const L=new THREE.SpotLight('#fff6ea',0.7,0,0.42,0.6,1); L.position.set(0.05,1.9,0.35); L.target.position.set(0,0.95,0); caseG.add(L); caseG.add(L.target); }
[[-0.18,0.125],[0,0.125],[0.18,0.125],[-0.18,0],[0,0],[0.18,0],[-0.18,-0.125],[0,-0.125],[0.18,-0.125]].forEach(([x,z])=>{ const g=new THREE.Group(); g.position.set(x,0.951,z); caseG.add(g); g.visible=false;
  const pic=new THREE.Object3D(); pic.position.y=0.01; g.add(pic); displays.push({g,pic,kind:'jewel',workId:null}); });
/* Heartwood, played in the studio: an overlay with the decaying round, the lines of her life, and the sound.
   openFilm(base) opens it (base: the folder holding col.jpg, decay.png, cube.png); closing stops everything. */
const HW=(()=>{
const TEST={};
const LIFE={"3": "The tree by the gate is as tall as I am.", "4": "Snow to the windowsill. My father carries me out to see it.", "5": "A blue cup with a chip in the rim. Mine.", "6": "School. The smell of wet wool on the pegs.", "7": "My brother, born in March. They let me hold him.", "8": "I fell off the wall and didn't cry.", "9": "The names of birds, from a card pinned by the stove.", "10": "The river dried to stones. We walked across it.", "12": "My mother singing at the sink. Always the same song.", "14": "I can climb the larch past the first branches.", "15": "A red bicycle, second-hand.", "16": "Hay in August. Scratched to the elbows.", "18": "The early bus. My father at the gate, not waving.", "19": "A room in the city with a window onto a wall.", "20": "The print shop. Ink under my nails for a year.", "21": "Tomas.", "22": "Married in the cold, in borrowed shoes.", "24": "Ana.", "25": "Not sleeping. Not minding.", "27": "We buried my father. The larch had gone gold.", "28": "Mira.", "30": "The girls in the bath, shrieking.", "31": "Beans up the fence of a garden of our own.", "33": "The storm took the shed roof. Tomas laughing on the ladder.", "35": "Ana's first day of school. She didn't look back.", "37": "I learned to drive, finally.", "38": "My mother came to live with us.", "40": "Her song at the sink, in my voice now.", "41": "My mother died in April.", "43": "The sea, once. Tomas asleep in the sand.", "45": "Mira ill all winter. The hospital corridor. She lived.", "47": "Ana left for the university.", "49": "Tomas's hands began to shake.", "50": "The house so quiet.", "52": "Mira's wedding. I danced.", "54": "A grandson. Small fists.", "57": "Tomas in the chair by the window, mostly.", "59": "Tomas died in October.", "62": "Back to the village. The house by the gate, empty for years.", "63": "The larch so big now. I can't reach the first branch.", "65": "The first of the dry summers.", "66": "Water for the garden, in buckets.", "68": "Ana, twice a year.", "70": "The well low.", "73": "My hip, on the back step.", "75": "The larch dropping its needles in July.", "78": "Bigger print, then a glass to read the print.", "80": "I let the garden go.", "82": "A woman comes on Tuesdays.", "84": "Tuesday. Rain.", "86": "The larch didn't green on the north side.", "88": "Tuesday.", "89": "The larch woke in May, a little, and stopped."}, TIM={"ring_t": [0.81493319914393, 0.7976348090722041, 0.7911754239544222, 0.7745581351897122, 0.7643428860828179, 0.7495069719284113, 0.7410002088611108, 0.7300243633607806, 0.7176818171399145, 0.7073204804099232, 0.6955449573091226, 0.6857075514517535, 0.6756519838588011, 0.6647387004356295, 0.6539270838565104, 0.6430281428411648, 0.6340680671287384, 0.6228115784092387, 0.6135415800445589, 0.6032037329308337, 0.5926914464296406, 0.5823751834843058, 0.5717180531889945, 0.5604767000202496, 0.5496455383693521, 0.5369815150153818, 0.527545099137691, 0.5167601590070134, 0.5057315930769889, 0.49607837767574253, 0.487412691642041, 0.47588672856550723, 0.46775707053935595, 0.45908359442802804, 0.4508564991630998, 0.4426167202468448, 0.43454693222245494, 0.42762335158237647, 0.41834808492257525, 0.41281965827365763, 0.40554299417930845, 0.3974556983474181, 0.3898431917434735, 0.3841508240839201, 0.376292877415683, 0.3706447399409768, 0.36511865248988007, 0.3596118585456995, 0.35239202820799426, 0.34780748979747955, 0.34183284915389134, 0.33889545761076634, 0.33373355713623176, 0.32923961127028795, 0.325458900243751, 0.32249202222906626, 0.31948698509952983, 0.3169853337768526, 0.31472361051558395, 0.31327064264764987, 0.3060426191821878, 0.29716845783833723, 0.28750458021850644, 0.2784236321461344, 0.2687868344562049, 0.2587181924615862, 0.2502477586668853, 0.24105666824708455, 0.2318385760296486, 0.22188127317165998, 0.2140155669162136, 0.2039817382344783, 0.19522241831699827, 0.18602382466944703, 0.17696932141881339, 0.1683994139029054, 0.15883939772726333, 0.14959866294966728, 0.1410647074603527, 0.13096475906811172, 0.12211715989871127, 0.12312207772233963, 0.11378359332105978, 0.10827213667312988, 0.09488825541639609, 0.08757843104559122, 0.07905047982020832, 0.06656437569517455, 0.053013478840851794, 0.04941120267580312], "ring_w": [1.479555814743042, 1.0971567039489747, 1.1130748147964478, 1.7445428085327148, 1.5437399082183838, 1.085345645904541, 1.2243919277191162, 1.6522630825042726, 1.4798010196685791, 1.207194065093994, 1.5723912696838378, 1.5582844753265381, 1.543128801345825, 1.6619698104858398, 1.3182707996368408, 1.595252558708191, 1.12777433013916, 1.6107312049865723, 1.174178991317749, 1.468718770980835, 1.8198967895507812, 1.0452906169891358, 1.5199475193023682, 1.0720074672698974, 1.6856982469558717, 1.3698224067687987, 1.0746828756332398, 1.3690936975479127, 1.6723776788711548, 1.759407304763794, 1.034824333190918, 1.1527555179595947, 1.533282039642334, 2.1489547557830813, 1.2728389825820923, 1.521436019897461, 1.6264360370635986, 1.3951330013275147, 1.532252130508423, 1.4880496940612793, 1.0234019565582275, 1.5706668090820313, 1.6893503065109252, 1.4974325923919678, 1.6279084796905519, 1.8641164684295655, 1.6837058715820312, 1.027922839164734, 1.6139745082855224, 1.343088846206665, 1.7195694103240966, 1.5080014038085938, 1.6151398916244506, 1.8124010696411132, 1.3674793157577514, 1.1625992946624757, 1.7368054676055908, 1.1102050647735595, 1.2580727558135987, 1.0655123310089112, 1.8134962854385377, 1.8112671031951904, 1.4357409267425536, 1.9349852447509766, 1.6261099166870117, 1.6700992164611816, 1.7955996379852295, 1.8892358741760253, 1.2549575328826905, 1.476310832977295, 1.2059784431457519, 1.7236655168533326, 1.5944209270477294, 1.280024076461792, 1.0130775814056396, 1.1969553165435791, 1.0457680702209473, 1.3149697618484497, 1.153835976600647, 0.7035451850891113, 0.9677464666366578, 0.5342454738616943, 0.5738155765533447, 0.473861496925354, 0.6388405113220215, 0.309625940322876, 0.42421177291870116, 0.45463816833496096, 0.25892775726318357, 0.14479007816314698], "years": 90, "heart": 60, "bark_t": 0.04}, D=210, HOLD=5, W=1024, KEEP=12;
let el=null, cv, cx, ageEl, lineEl, keptEl, goB, pauseB, sndB, maps=null, img, ac=null, master=null, soundOn=true;
let t0=0, paused=false, pauseAt=0, last=-1, played=new Set(), raf=0, ended=false, tuneAt=null, closed=true;
const SCALE=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880];
const wmax=Math.max(...TIM.ring_w), wmin=Math.min(...TIM.ring_w);
const noteOf=k=>SCALE[Math.round((1-(TIM.ring_w[k]-wmin)/(wmax-wmin))*(SCALE.length-1))];
const lines=Object.keys(LIFE).map(Number).sort((a,b)=>a-b);
const now=()=>performance.now()/1000, elapsed=()=>paused?pauseAt:now()-t0;
function build(){
  el=document.createElement('div'); el.className='hw'; el.hidden=true; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Heartwood');
  el.innerHTML=`<div class="hw-in"><div class="hw-top"><h2>Heartwood</h2><button type="button" class="hw-x" aria-label="Close">Close</button></div>
  <p class="hw-intro">A woman and a larch, both born the same spring. The larch died in its ninetieth summer, in the drought, and lay where it fell. Rot takes a dead tree from the outside in: the newest years go first, and the heart holds on longest. Each of her years appears here once, as its ring is lost.</p>
  <div class="hw-ctl"><button type="button" class="hw-b hw-p" disabled>Begin</button><button type="button" class="hw-b" hidden>Pause</button><button type="button" class="hw-b" hidden aria-pressed="true">Sound on</button></div>
  <div class="hw-stage"><div class="hw-wood"><canvas width="1024" height="1024" aria-label="A round of larch, rotting from its outer rings inward"></canvas><div class="hw-load">the wood is loading</div></div>
  <div class="hw-side" aria-live="polite"><div class="hw-age" style="opacity:0">89<small>years left in the wood</small></div><p class="hw-line"></p><div class="hw-kept"></div></div></div>
  <p class="hw-note">The round is the same larch as <em>The Last Ring</em>, grown by the same model. The order of the rot is real: a larch's sapwood has none of the compounds that protect its heartwood, so fungi take the outer, youngest years first. So, often, does forgetting: recent years first, childhood last. Each lost ring is a note, lower for the wide years and higher for the thin.</p></div>`;
  document.body.appendChild(el);
  cv=el.querySelector('canvas'); cx=cv.getContext('2d'); ageEl=el.querySelector('.hw-age'); lineEl=el.querySelector('.hw-line'); keptEl=el.querySelector('.hw-kept');
  [goB,pauseB,sndB]=el.querySelectorAll('.hw-ctl button');
  el.querySelector('.hw-x').addEventListener('click',close);
  el.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  goB.addEventListener('click',start);
  pauseB.addEventListener('click',()=>{ if(ended) return; if(!paused){ paused=true; pauseAt=now()-t0; cancelAnimationFrame(raf); pauseB.textContent='Resume'; if(ac) ac.suspend(); } else { paused=false; t0=now()-pauseAt; pauseB.textContent='Pause'; if(ac) ac.resume(); raf=requestAnimationFrame(step); } });
  sndB.addEventListener('click',()=>{ soundOn=!soundOn; if(master) master.gain.value=soundOn?0.9:0; sndB.textContent=soundOn?'Sound on':'Sound off'; sndB.setAttribute('aria-pressed',soundOn); });
}
function loadMaps(base){
  const load=src=>new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
  const pix=i=>{ const c=document.createElement('canvas'); c.width=c.height=W; const x=c.getContext('2d'); x.drawImage(i,0,0,W,W); return x.getImageData(0,0,W,W).data; };
  return Promise.all([load(base+'col.jpg'),load(base+'decay.png'),load(base+'cube.png')]).then(([a,b,c])=>{
    const ca=pix(a), db=pix(b), cc=pix(c), n=W*W, M={COL:new Float32Array(n*3),ROT:new Float32Array(n*3),TS:new Float32Array(n),TG:new Float32Array(n),GH:new Float32Array(n),AL:new Uint8Array(n),CUBE:new Float32Array(n)};
    const RK=[0.6,0.43,0.31];
    for(let p=0;p<n;p++){ const j=p*4; for(let k=0;k<3;k++){ const v=ca[j+k]/255; M.COL[p*3+k]=v; M.ROT[p*3+k]=Math.pow(v,1.25)*RK[k]; }
      M.TS[p]=db[j]/255; M.TG[p]=db[j+1]/255; M.GH[p]=db[j+2]/255; M.AL[p]=db[j+3]>127?1:0; M.CUBE[p]=cc[j]/255; }
    return M; });
}
const BG=[0x14,0x12,0x0f], GL=[0xd9,0xcf,0xbf];
function draw(t,gk){ const {COL,ROT,TS,TG,GH,AL,CUBE}=maps, d=img.data, n=W*W;
  for(let p=0;p<n;p++){ const j=p*4; let r=BG[0],g=BG[1],b=BG[2];
    if(AL[p]){ const ts=TS[p], tg=TG[p];
      if(t<ts){ r=COL[p*3]*255; g=COL[p*3+1]*255; b=COL[p*3+2]*255; }
      else if(t<tg){ const k=(t-ts)/Math.max(tg-ts,0.004), cr=1-0.75*CUBE[p]*Math.min(1,Math.max(0,k*1.6-0.3));
        r=(COL[p*3]*(1-k)+ROT[p*3]*k)*cr*255; g=(COL[p*3+1]*(1-k)+ROT[p*3+1]*k)*cr*255; b=(COL[p*3+2]*(1-k)+ROT[p*3+2]*k)*cr*255; }
      else if(GH[p]>0){ const a=GH[p]*(0.16+0.5*gk); r+=(GL[0]-r)*a; g+=(GL[1]-g)*a; b+=(GL[2]-b)*a; } }
    d[j]=r; d[j+1]=g; d[j+2]=b; d[j+3]=255; }
  cx.putImageData(img,0,0); }
function tone(f,when,gain,len){ if(!ac||!soundOn) return; const o=ac.createOscillator(), o2=ac.createOscillator(), g=ac.createGain(), g2=ac.createGain();
  o.type='sine'; o.frequency.value=f; o2.type='triangle'; o2.frequency.value=f*2.01; g2.gain.value=0.18;
  g.gain.setValueAtTime(0,when); g.gain.linearRampToValueAtTime(gain,when+0.012); g.gain.exponentialRampToValueAtTime(0.0001,when+len);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master); o.start(when); o2.start(when); o.stop(when+len+0.05); o2.stop(when+len+0.05); }
function setLine(k){ lineEl.style.opacity=0; setTimeout(()=>{ if(closed) return; lineEl.textContent=LIFE[k]||''; lineEl.style.opacity=LIFE[k]?1:0; },250); }
function step(){ if(closed) return;
  const t=Math.max(-0.02,(elapsed()-HOLD)/D), RT=TIM.ring_t;
  for(let k=TIM.years-1;k>=0;k--){ if(RT[k]!=null && t>=RT[k] && !played.has(k)){ played.add(k);
      ageEl.firstChild.nodeValue=String(k); ageEl.style.opacity=1;
      if(ac) tone(noteOf(k),ac.currentTime+0.02,0.07,k>=TIM.heart?1.6:2.6);
      if(LIFE[k]!==undefined) setLine(k); else setTimeout(()=>{ if(!LIFE[k]&&!closed) lineEl.style.opacity=0; },2200); } }
  const gk=Math.max(0,Math.min(1,(t-0.86)/0.07));
  if(Math.abs(t-last)>0.0004||gk>0){ draw(t,gk); last=t; }
  if(t>=0.88 && !keptEl.dataset.on){ keptEl.dataset.on=1; ageEl.style.opacity=0; lineEl.style.opacity=0;
    lines.filter(k=>k<=KEEP).forEach((k,i)=>{ const p=document.createElement('p'); const s=document.createElement('span'); s.textContent=k; p.appendChild(s); p.appendChild(document.createTextNode(LIFE[k])); keptEl.appendChild(p); setTimeout(()=>p.style.opacity=1,600+i*1400); }); }
  if(t>=0.93 && tuneAt===null && ac){ tuneAt=ac.currentTime+0.5; for(let rep=0;rep<2;rep++) for(let k=0;k<=KEEP;k++) tone(noteOf(k),tuneAt+rep*(KEEP+3)*0.95+k*0.95,0.05,2.4); }
  if(t>=1){ ended=true; goB.textContent='Again'; goB.hidden=false; pauseB.hidden=true; return; }
  raf=requestAnimationFrame(step); }
function reset(){ cancelAnimationFrame(raf); played.clear(); last=-1; ended=false; tuneAt=null; keptEl.innerHTML=''; delete keptEl.dataset.on; lineEl.textContent=''; ageEl.style.opacity=0; paused=false; }
function start(){ if(!maps) return;
  if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=soundOn?0.9:0; const comp=ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); }catch(e){ ac=null; } }
  if(ac&&ac.state==='suspended') ac.resume();
  reset(); t0=now(); goB.hidden=true; pauseB.hidden=false; pauseB.textContent='Pause'; sndB.hidden=!ac; raf=requestAnimationFrame(step); }
function open(base){ if(!el) build(); closed=false; el.hidden=false; el.querySelector('.hw-x').focus();
  if(!maps){ loadMaps(base).then(M=>{ maps=M; img=cx.createImageData(W,W); const l=el.querySelector('.hw-load'); if(l) l.remove(); goB.disabled=false; if(!closed) draw(-1,0); })
    .catch(()=>{ const l=el.querySelector('.hw-load'); if(l) l.textContent='the wood could not be loaded'; }); }
  else { reset(); goB.textContent='Begin'; goB.hidden=false; pauseB.hidden=true; draw(-1,0); } }
function close(){ closed=true; cancelAnimationFrame(raf); if(ac) ac.suspend(); if(el) el.hidden=true; }
TEST.jump=sec=>{ t0=now()-sec; };
return {open,close,TEST};
})();
try{ window.__HW=HW; }catch(e){}
function openFilm(w){ HW.open((w.film&&w.film.base)||'heartwood/'); }

/* Wooden boards in three.js, from the maps wood.py saves.
   woodMaterial(THREE, {col, fib, bump}, {env, sheen, sheenP, bumpScale}): a standard material whose roughness comes from
   fib.r, plus the long highlight that wood fibres give (fib.g is how far the fibres dip out of the surface (0.5 + dip/0.6), fib.a how far
   they turn in it (0.5 + angle/pi), fib.b how strongly they shine). Where the fibres wave (curly figure) or rays lie open (oak fleck), that
   highlight moves as the light or the eye moves: chatoyance. Needs derivatives (WebGL2, or the extension).
   buildBoard(THREE, d, tex, opt): d = {length, width, thick, outline?}; tex = {face:{col,fib,bump}, end:{col,fib}, edge:{col,fib}}.
   Length along x, width along y, the face toward +z. With an outline (a live edge) the slab is that shape extruded. */
function woodMaterial(THREE, t, o){
  o=o||{};
  const m=new THREE.MeshStandardMaterial({map:t.col||null,color:o.color||'#ffffff',roughness:o.roughness!=null?o.roughness:1,metalness:0,envMap:o.env||null,envMapIntensity:o.envK!=null?o.envK:0.5,side:o.side||THREE.FrontSide});
  if(t.bump){ m.bumpMap=t.bump; m.bumpScale=o.bumpScale!=null?o.bumpScale:0.00015; }
  if(!t.fib) return m;
  m.extensions={derivatives:true};
  const U={fibMap:{value:t.fib},sheenK:{value:o.sheen!=null?o.sheen:1},sheenP:{value:o.sheenP!=null?o.sheenP:70}};
  m.userData.sheenU=U;
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,U);
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D fibMap; uniform float sheenK, sheenP;')
      .replace('#include <roughnessmap_fragment>','vec4 fibS=texture2D(fibMap,vUv); float roughnessFactor=roughness*fibS.r;')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      { vec3 Nw=normal; vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vUv), s1=dFdy(vUv);
        vec3 q1p=cross(q1,Nw), q0p=cross(Nw,q0); vec3 Tu=q1p*s0.x+q0p*s1.x; vec3 Tv=q1p*s0.y+q0p*s1.y;
        Tu=normalize(Tu+1e-9); Tv=normalize(Tv-dot(Tv,Tu)*Tu+1e-9);
        float dip=(fibS.g-0.5)*0.6, run=(fibS.a-0.5)*3.14159;
        vec3 Fb=normalize(cos(dip)*(cos(run)*Tu+sin(run)*Tv)+sin(dip)*Nw);
        vec3 Vw=normalize(vViewPosition); vec3 acc=vec3(0.0); float e=sheenP*0.5;
        #if NUM_DIR_LIGHTS > 0
        for(int i=0;i<NUM_DIR_LIGHTS;i++){ vec3 L=directionalLights[i].direction; vec3 H=normalize(L+Vw); float c=dot(Fb,H);
          acc+=directionalLights[i].color*pow(max(1.0-c*c,0.0),e)*max(dot(Nw,L),0.0); }
        #endif
        #if NUM_POINT_LIGHTS > 0
        for(int i=0;i<NUM_POINT_LIGHTS;i++){ PointLight pl=pointLights[i]; IncidentLight il; getPointLightInfo(pl,geometry,il);
          vec3 H=normalize(il.direction+Vw); float c=dot(Fb,H); acc+=il.color*pow(max(1.0-c*c,0.0),e)*max(dot(Nw,il.direction),0.0); }
        #endif
        #if NUM_SPOT_LIGHTS > 0
        for(int i=0;i<NUM_SPOT_LIGHTS;i++){ SpotLight sl=spotLights[i]; IncidentLight il; getSpotLightInfo(sl,geometry,il);
          vec3 H=normalize(il.direction+Vw); float c=dot(Fb,H); acc+=il.color*pow(max(1.0-c*c,0.0),e)*max(dot(Nw,il.direction),0.0); }
        #endif
        vec3 tint=mix(diffuseColor.rgb,vec3(1.0),0.2);
        reflectedLight.directSpecular+=acc*tint*sheenK*fibS.b*0.3;
      }`);
  };
  return m;
}
function buildBoard(THREE, d, tex, opt){
  opt=opt||{}; const g=new THREE.Group(); const L=d.length, W=d.width, T=d.thick;
  const fm=woodMaterial(THREE,tex.face,opt), em=woodMaterial(THREE,tex.end||{col:null},Object.assign({},opt,{sheen:0.2,color:tex.end?(opt.color||'#ffffff'):'#6b4a33'}));
  const sm=woodMaterial(THREE,tex.edge||tex.face,opt);
  const back=woodMaterial(THREE,tex.back||tex.face,opt);
  if(!d.outline){
    const geo=new THREE.BoxGeometry(L,W,T);
    const mesh=new THREE.Mesh(geo,[em,em,sm,sm,fm,back]); mesh.castShadow=mesh.receiveShadow=true; g.add(mesh); return g;
  }
  // a live-edge slab: its outline extruded; the faces take the face maps by position, the sides the edge's
  const sh=new THREE.Shape(d.outline.map(p=>new THREE.Vector2(p[0],p[1])));
  (d.holes||[]).forEach(h=>sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1])))));
  const geo=new THREE.ExtrudeGeometry(sh,{depth:T,bevelEnabled:false,curveSegments:1}); geo.translate(0,0,-T/2);
  const pos=geo.attributes.position, uv=geo.attributes.uv, nrm=geo.attributes.normal;
  // caps: by position on the board; sides: along the perimeter, by height
  let per=0; const P=d.outline; const cum=[0]; for(let i=1;i<=P.length;i++){ const a=P[i-1], b=P[i%P.length]; per+=Math.hypot(b[0]-a[0],b[1]-a[1]); cum.push(per); }
  for(let i=0;i<pos.count;i++){ const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), nz=nrm.getZ(i);
    if(Math.abs(nz)>0.5) uv.setXY(i,(x+L/2)/L,(y+W/2)/W);
    else { let best=0,bd=1e9; for(let k=0;k<P.length;k+=1){ const dd=(P[k][0]-x)**2+(P[k][1]-y)**2; if(dd<bd){ bd=dd; best=k; } } uv.setXY(i,cum[best]/per*8,(z+T/2)/T); } }
  // the two sawn ends show end grain; the rest of the sides are the live edge. Sort the triangles into three groups.
  for(let i=0;i<pos.count;i++){ const x=pos.getX(i), z=pos.getZ(i); if(Math.abs(nrm.getZ(i))<=0.5 && Math.abs(Math.abs(x)-L/2)<1e-4 && Math.abs(nrm.getX(i))>0.9) uv.setXY(i,(pos.getY(i)+W/2)/W,(z+T/2)/T); }
  const n3=pos.count/3, cls=new Uint8Array(n3);
  for(let t=0;t<n3;t++){ const i=t*3; if(Math.abs(nrm.getZ(i))>0.5) cls[t]=0; else { let e=true; for(let k=0;k<3;k++) if(Math.abs(Math.abs(pos.getX(i+k))-L/2)>1e-4) e=false; cls[t]=e?2:1; } }
  const out=new THREE.BufferGeometry(); const names=Object.keys(geo.attributes); const arrs={}; names.forEach(n=>arrs[n]=[]);
  let start=0; [0,1,2].forEach(c=>{ let cnt=0; for(let t=0;t<n3;t++) if(cls[t]===c){ for(let k=0;k<3;k++){ const i=t*3+k; names.forEach(n=>{ const a=geo.attributes[n]; for(let j=0;j<a.itemSize;j++) arrs[n].push(a.array[i*a.itemSize+j]); }); } cnt+=3; }
    out.addGroup(start,cnt,c); start+=cnt; });
  names.forEach(n=>out.setAttribute(n,new THREE.Float32BufferAttribute(arrs[n],geo.attributes[n].itemSize)));
  geo.dispose();
  const mesh=new THREE.Mesh(out,[fm,sm,em]); mesh.castShadow=mesh.receiveShadow=true; g.add(mesh);
  return g;
}


/* the wood, in the workshop: the newest slab lies across a pair of trestles under a lamp, as if just finished; boards
   stand on a ledge along the wall by the door, face out. Oiled wood shines along its fibres, so where the fibres wave
   (curly figure) or the rays lie open (oak fleck) the shine moves as you move. */
const TRESTLE={x:8.25,z:2.15}, RACK={x:3.42,zs:[0.75,1.6,2.45]};
{ const f=new THREE.Group(); f.position.set(TRESTLE.x,0,TRESTLE.z); scene.add(f); const tw=std('#3b2c1f',0.75);
  [-0.4,0.4].forEach(x=>{ const beam=box(0.09,0.07,0.6,tw); beam.position.set(x,0.705,0); f.add(beam);
    [-1,1].forEach(sz=>{ const leg=box(0.05,0.72,0.05,tw); leg.position.set(x,0.35,sz*0.22); leg.rotation.x=sz*0.14; f.add(leg); });
    const brace=box(0.03,0.04,0.46,tw); brace.position.set(x,0.25,0); f.add(brace); });
  const L=new THREE.SpotLight('#fff1de',0.4,0,0.5,0.55,1); L.position.set(-0.2,2.7,-0.55); L.target.position.set(0,0.74,0); f.add(L); f.add(L.target);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(0.14,0.13,24,1,true),std('#22201e',0.5,0.4)); shade.position.set(-0.2,2.75,-0.55); shade.material.side=THREE.DoubleSide; f.add(shade);
  const bulb=new THREE.Mesh(new THREE.CircleGeometry(0.11,24),new THREE.MeshBasicMaterial({color:'#fff1d6',toneMapped:false})); bulb.rotation.x=Math.PI/2; bulb.position.set(-0.2,2.69,-0.55); f.add(bulb);
  const cord=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,1.2,6),std('#1b1a19',0.6)); cord.position.set(-0.2,3.4,-0.55); f.add(cord);
  const g=new THREE.Group(); f.add(g); g.visible=false; const pic=new THREE.Object3D(); pic.position.set(0,0.78,0); pic.rotation.y=Math.PI; g.add(pic);
  displays.push({g,pic,kind:'trestle',workId:null}); }
{ const f=new THREE.Group(); scene.add(f); const tw=std('#352819',0.7);
  const ledge=box(0.16,0.035,2.6,tw); ledge.position.set(RACK.x+0.08,0.76,1.6); f.add(ledge);
  [0.45,1.6,2.75].forEach(z=>{ const br=box(0.12,0.12,0.03,tw); br.position.set(RACK.x+0.06,0.69,z); f.add(br); });
  const L=new THREE.SpotLight('#fff3e4',0.35,0,0.62,0.6,1); L.position.set(5.0,3.3,1.6); L.target.position.set(RACK.x,1.1,1.6); f.add(L); f.add(L.target);
  RACK.zs.forEach(z=>{ const g=new THREE.Group(); f.add(g); g.visible=false; const pic=new THREE.Object3D(); pic.position.set(RACK.x+0.05,1.1,z); pic.rotation.y=Math.PI/2; g.add(pic);
    displays.push({g,pic,kind:'rack',workId:null,z}); }); }
/* a round, cut across a trunk, hung on the wall above the boards, face out, with its own small lamp */
const ROUND={x:3.4,y:1.98,z:1.6}, ROUNDS=[1.15,2.08];
ROUNDS.forEach(z=>{ const g=new THREE.Group(); scene.add(g); g.visible=false; const pic=new THREE.Object3D(); pic.position.set(ROUND.x+0.04,ROUND.y,z); pic.rotation.y=Math.PI/2; g.add(pic);
  const L=new THREE.SpotLight('#fff1de',0.4,0,0.32,0.6,1); L.position.set(ROUND.x+1.4,3.2,z+0.2); L.target.position.set(ROUND.x,ROUND.y,z); scene.add(L); scene.add(L.target);
  displays.push({g,pic,kind:'round',workId:null,z}); });
function buildWood(d,w){
  const o=w.obj, D=o.data; d.g.clear(); d.g.add(d.pic); d.g.visible=false;
  const tex=(url,srgb,wrap)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ if(srgb) t.encoding=THREE.sRGBEncoding; if(wrap){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.col,true),tex(o.fib),tex(o.bump),tex(o.endCol,true),tex(o.endFib),tex(o.edgeCol,true,!!D.outline),tex(o.edgeFib,false,!!D.outline),tex(o.edgeBump,false,!!D.outline)]).then(([col,fib,bump,ec,ef,gc,gf,gb])=>{
    if(d.workId!==w.id) return;
    const B=buildBoard(THREE,D,{face:{col,fib,bump},end:ec?{col:ec,fib:ef}:null,edge:gc?{col:gc,fib:gf,bump:gb}:null},{env:getEnv(),envK:0.3,color:'#a8a8a8'});
    B.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } });
    if(d.kind==='round'){ B.rotation.y=Math.PI/2; B.position.set(ROUND.x+0.012+D.thick/2,ROUND.y,d.z); d.g.add(B);
      const hook=new THREE.Mesh(new THREE.TorusGeometry(0.012,0.0025,8,18,Math.PI),std('#9c7a3c',0.35,0.9)); hook.position.set(ROUND.x+0.02,ROUND.y+D.width*0.455,d.z); hook.rotation.y=Math.PI/2; d.g.add(hook);
      d.size=[D.length*0.9,D.width*0.9]; d.g.visible=true; return; }
    if(d.kind==='trestle'){ B.rotation.x=-Math.PI/2; B.position.y=0.74+D.thick/2; B.rotation.z=o.turn||0; d.g.add(B); d.pic.position.y=0.75+D.thick; d.size=[D.length,D.width]; }
    else { const lean=new THREE.Group(), hold=new THREE.Group(); B.rotation.z=Math.PI/2; hold.add(B); hold.rotation.y=Math.PI/2; lean.add(hold);
      lean.rotation.z=0.07; lean.position.set(RACK.x+0.012+D.thick/2+Math.sin(0.07)*D.length/2,0.778+D.length/2,d.z); d.g.add(lean); d.pic.position.set(RACK.x+0.05,0.778+D.length/2,d.z); d.size=[D.width,D.length]; }
    d.g.visible=true; });
}
let _gemEnv=null; const gemEnv=()=>_gemEnv||(_gemEnv=makeGemEnv(THREE,renderer,{bg:'#141312',floor:'#3a3430'}));
/* the UV lamp: the room goes dark (its lights and everything that glows turned almost off) and a long-wave UV tube
   comes on. Stones that fluoresce (a work's obj.uv: what they give off under UV) glow; the rest of the room shows
   only the violet the tube leaks. Switched off, everything goes back as it was. */
let uvOn=false; const uvSaved=new Map(); const uvAmb=new THREE.HemisphereLight('#5a3fd6','#140a33',0); scene.add(uvAmb);
function applyUV(on){
  if(on){
    scene.traverse(o=>{
      if(o.isLight && o!==uvAmb){ if(!uvSaved.has(o)) uvSaved.set(o,{i:o.intensity}); o.intensity=uvSaved.get(o).i*0.035; return; }
      if(!o.isMesh||!o.material) return;
      (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
        if(!uvSaved.has(m)) uvSaved.set(m,{e:m.emissiveIntensity,em:m.emissiveMap,c:m.isMeshBasicMaterial&&m.color?m.color.clone():null});
        const sv=uvSaved.get(m);
        if(m.userData.uvTex){ m.emissiveMap=m.userData.uvTex; m.emissiveIntensity=m.userData.uvK||1.3; if(m.emissive) m.emissive.set('#ffffff'); m.needsUpdate=true; }
        else { if(sv.e!=null) m.emissiveIntensity=sv.e*0.03; if(sv.c) m.color.copy(sv.c).multiplyScalar(0.04); }
      });
    });
    uvAmb.intensity=0.22;
  } else {
    uvSaved.forEach((sv,o)=>{ if(o.isLight){ o.intensity=sv.i; return; } const m=o; if(sv.e!=null) m.emissiveIntensity=sv.e; if(m.userData.uvTex){ m.emissiveMap=sv.em; m.needsUpdate=true; } if(sv.c) m.color.copy(sv.c); });
    uvSaved.clear(); uvAmb.intensity=0;
  }
  uvOn=on; const b=document.getElementById('uvBtn'); if(b){ b.textContent=on?'Switch off the UV lamp':'Switch on the UV lamp'; b.setAttribute('aria-pressed',on?'true':'false'); }
}
document.getElementById('uvBtn').addEventListener('click',()=>applyUV(!uvOn));
function buildJewel(d,w){
  const o=w.obj; d.g.clear(); d.g.add(d.pic); d.g.visible=false; const sc=o.display||6;
  if(o.kind==='gem'){ const m=buildGem(THREE,o.data,gemEnv(),{bounces:5}); m.scale.setScalar(sc); m.position.y=o.data.size[1]*0.5*sc; m.rotation.y=o.turn||0.3; d.g.add(m);
    d.size=[o.data.size[0]*sc,o.data.size[1]*sc]; d.g.visible=true; return; }
  const tex=(url)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.map),tex(o.glow),tex(o.uv)]).then(([map,glow,uvt])=>{ if(d.workId!==w.id) return;
    const m=buildCab(THREE,o.data,{map,glow},{env:getEnv(),gain:0.85}); m.scale.setScalar(sc); m.rotation.y=o.turn||0; d.g.add(m); d.size=[o.data.a*2*sc,o.data.h*sc]; d.g.visible=true;
    if(uvt){ uvt.offset.copy((glow||map).offset); uvt.repeat.copy((glow||map).repeat); m.traverse(x=>{ if(x.isMesh&&x.material&&x.material.emissive){ x.material.userData.uvTex=uvt; x.material.userData.uvK=1.2; } }); if(uvOn) applyUV(true); } });
}
/* a geode stands on a pedestal on its curved back, its cut face tipped up toward the room */
function buildGeodePed(d,w){
  const o=w.obj; d.vessel.clear(); d.vessel.visible=false;
  const tex=(url,srgb,wrap)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ if(srgb) t.encoding=THREE.sRGBEncoding; if(wrap) t.wrapS=THREE.RepeatWrapping; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.face,true),tex(o.faceRough),tex(o.faceBump),tex(o.shell,true,true),tex(o.shellBump,false,true)]).then(([face,faceRough,faceBump,shell,shellBump])=>{
    if(d.workId!==w.id) return;
    const G=buildGeode(THREE,o.data,{face,faceRough,faceBump,shell,shellBump},{env:getEnv(),gain:0.5});   /* the pedestal lights are bright: the amethyst would go pastel */
    G.traverse(m=>{ if(m.isMesh){ m.castShadow=true; } });
    const sc=o.display||2.0, hold=new THREE.Group(); hold.add(G); G.rotation.x=-0.5; hold.scale.setScalar(sc); hold.rotation.y=o.turn||0;
    const bb=new THREE.Box3().setFromObject(hold); hold.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y+0.001,-(bb.min.z+bb.max.z)/2+0.02);
    d.vessel.add(hold); d.vessel.userData.h=bb.max.y-bb.min.y; d.size=[bb.max.x-bb.min.x,bb.max.y-bb.min.y]; d.vessel.visible=true; });
  d.vlight.intensity=0.8;
}
const CONTACT_TEX=(()=>{ const c=mkCanvas(128,128), x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(20,14,8,0.85)'); g.addColorStop(0.45,'rgba(20,14,8,0.45)'); g.addColorStop(1,'rgba(20,14,8,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); })();
/* a ceramic work: the profile spun on a lathe, wrapped in the maps the kit fired (u round the pot, v along the profile) */
function buildVessel(d,w){
  const o=w.obj; d.vessel.clear(); d.vessel.visible=false;
  const pts=o.profile.map(p=>new THREE.Vector2(p[0],p[1]));
  const mat=new THREE.MeshPhysicalMaterial({roughness:1,clearcoat:0,clearcoatRoughness:0.05,envMap:getEnv(),envMapIntensity:1.1,color:'#b8a48c'});
  const mesh=new THREE.Mesh(new THREE.LatheGeometry(pts,o.segments||160),mat); mesh.castShadow=true; mesh.rotation.y=o.turn||0.6;
  const sc=(o.display||1.6)*1.4;   /* the room is hung a little larger than life, and a small pot needs the same */ mesh.scale.setScalar(sc); d.vessel.add(mesh);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:CONTACT_TEX,transparent:true,depthWrite:false,opacity:0.75}));
  sh.rotation.x=-Math.PI/2; sh.position.y=0.0008; sh.scale.setScalar(o.radius*sc*2.6); d.vessel.add(sh); d.vessel.userData.h=o.height*sc;   // shown a little larger than life, as on a museum plinth
  const tex=(url,srgb)=>new Promise(res=>{ if(!url) return res(null); texLoader.load(url,t=>{ if(srgb) t.encoding=THREE.sRGBEncoding; t.wrapS=THREE.RepeatWrapping; t.anisotropy=maxAniso; res(t); },undefined,()=>res(null)); });
  Promise.all([tex(o.map,true),tex(o.rough),tex(o.bump),tex(o.coat),tex(o.metal)]).then(([m,r,b,c,mt])=>{ if(d.workId!==w.id) return;
    if(mt){ mat.metalnessMap=mt; mat.metalness=0.75; mat.envMapIntensity=1.6; }   /* gold in a kintsugi seam: a satin powder gold, which in a dim room shows its own colour more than its reflections */
    if(m){ mat.map=m; mat.color.set('#d6cec6'); } if(r) mat.roughnessMap=r; if(b){ mat.bumpMap=b; mat.bumpScale=0.0012*sc; } if(c){ mat.clearcoatMap=c; mat.clearcoat=1; }
    mat.needsUpdate=true; d.vessel.visible=true; });
  d.vlight.intensity=0.8; d.size=[o.radius*2*sc,o.height*sc];
}
// a shelf along the back wall for the charcoal studies
const shelves=[[-1.95,-0.75],[0.7,2.95]].map(([x0,x1])=>{ const w=x1-x0, sh=box(w,0.03,0.17,wood); sh.position.set((x0+x1)/2,0.98,-2.31); scene.add(sh);
  [x0+0.12,x1-0.12].forEach(bx=>{ const br=box(0.025,0.12,0.13,wood); br.position.set(bx,0.92,-2.33); scene.add(br); }); return {x0,x1}; });
const studies=[]; // {g, pic, workId}
const texLoader=new THREE.TextureLoader();
function loadInto(mesh,url,L,cb){ texLoader.load(url,tex=>{ tex.encoding=THREE.sRGBEncoding; tex.anisotropy=maxAniso; const ar=tex.image.width/tex.image.height, pw=ar>=1?L:L*ar, ph=ar>=1?L/ar:L; const old=mesh.material.map; if(old&&old!==tex) old.dispose(); mesh.material.map=tex; mesh.material.needsUpdate=true; cb(pw,ph); },undefined,()=>cb(0,0)); }
/* Worn Paths: the studio as worn by the work done in it. Paths across the floors from the easel to each station, worn in
   proportion to the finished works that took someone there; a standing place worn at each; the bench top worn where
   forearms rest. Typed notes pinned on the workshop's front wall: the collaborator's own words. Nobody walks the paths.
   Dust settles on them by the calendar (a month to grey them), and each visit (the first touch in the room, at most
   once in four hours per browser) wipes some of it away. Visits are kept in studio/visits {times:[ms...]}. */
const WORN=(()=>{
const X0=-3, X1=17, Z0=-2.4, Z1=4.5, PX=40, CW=Math.round((X1-X0)*PX), CH=Math.round((Z1-Z0)*PX), DAY=864e5;
const g=new THREE.Group(); scene.add(g);
const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
const pathC=mk(CW,CH), dustC=mk(CW,CH);
const pathT=new THREE.CanvasTexture(pathC); pathT.encoding=THREE.sRGBEncoding; pathT.anisotropy=maxAniso;
const pathM=new THREE.MeshStandardMaterial({map:pathT,transparent:true,depthWrite:false,roughness:0.45,polygonOffset:true,polygonOffsetFactor:-2});
const plane=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),pathM); plane.rotation.x=-Math.PI/2; plane.position.set((X0+X1)/2,0.006,(Z0+Z1)/2); plane.receiveShadow=true; g.add(plane);
{ const x=dustC.getContext('2d'); const id=x.createImageData(CW,CH); for(let i=0;i<id.data.length;i+=4){ const v=150+Math.random()*50; id.data[i]=v; id.data[i+1]=v-4; id.data[i+2]=v-10; id.data[i+3]=60+Math.random()*120*(Math.random()<0.5?1:0.4); } x.putImageData(id,0,0); }
const dustT=new THREE.CanvasTexture(dustC); dustT.encoding=THREE.sRGBEncoding;
const dustM=new THREE.MeshStandardMaterial({map:dustT,transparent:true,opacity:0,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3});
const dust=new THREE.Mesh(plane.geometry,dustM); dust.visible=false; dust.rotation.x=-Math.PI/2; dust.position.set((X0+X1)/2,0.008,(Z0+Z1)/2); g.add(dust);
// the bench top, worn where forearms rest
const benchC=mk(520,240), benchT=new THREE.CanvasTexture(benchC); benchT.encoding=THREE.sRGBEncoding;
const benchM=new THREE.MeshStandardMaterial({map:benchT,transparent:true,depthWrite:false,roughness:0.4,polygonOffset:true,polygonOffsetFactor:-2});
const bench=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.6),benchM); bench.rotation.x=-Math.PI/2; bench.position.set(4.75,0.9815,-1.95); g.add(bench);
const benchDust=new THREE.Mesh(bench.geometry,new THREE.MeshStandardMaterial({map:dustT,transparent:true,opacity:0,depthWrite:false,roughness:1})); benchDust.visible=false; benchDust.rotation.x=-Math.PI/2; benchDust.position.set(4.75,0.983,-1.95); g.add(benchDust);
// the notes
const noteMats=[]; const NOTES=[{"src": "worn/note00.png", "w": 480, "h": 300}, {"src": "worn/note01.png", "w": 560, "h": 360}, {"src": "worn/note02.png", "w": 480, "h": 300}, {"src": "worn/note03.png", "w": 480, "h": 300}, {"src": "worn/note04.png", "w": 480, "h": 300}, {"src": "worn/note05.png", "w": 480, "h": 300}, {"src": "worn/note06.png", "w": 480, "h": 300}, {"src": "worn/note07.png", "w": 560, "h": 360}, {"src": "worn/note08.png", "w": 480, "h": 300}, {"src": "worn/note09.png", "w": 560, "h": 360}, {"src": "worn/note10.png", "w": 480, "h": 300}, {"src": "worn/note11.png", "w": 480, "h": 300}, {"src": "worn/note12.png", "w": 480, "h": 300}, {"src": "worn/note13.png", "w": 560, "h": 360}];
{ const cols=5, x0=6.15, x1=8.45, y0=2.45, row=0.33, rng=(i,k)=>{ const v=Math.sin(i*91.7+k*13.3)*43758.5; return v-Math.floor(v); };
  NOTES.forEach((n,i)=>{ const c=i%cols, r=Math.floor(i/cols), s=0.00042, w=n.w*s, h=n.h*s;
    const x=x0+(c+0.5)*(x1-x0)/cols+(rng(i,1)-0.5)*0.12, y=y0-r*row-(rng(i,2)-0.5)*0.09;
    const m=new THREE.MeshStandardMaterial({roughness:0.9,color:'#ffffff'}); noteMats.push(m);
    texLoader.load(n.src,t=>{ t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; m.map=t; m.emissive.set('#ffffff'); m.emissiveMap=t; m.emissiveIntensity=0.22; m.needsUpdate=true; });
    const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); card.position.set(x,y,3.597-i*0.0004); card.rotation.set(0,Math.PI,(rng(i,3)-0.5)*0.14); card.receiveShadow=true; g.add(card);
    const pin=new THREE.Mesh(new THREE.SphereGeometry(0.006,10,8),std('#b08a3e',0.35,0.8)); pin.position.set(x,y+h/2-0.012,3.59-i*0.0004); g.add(pin); });
  }
// paths: from the easel, out through the doors, to each place work was done
const P={easel:[0,0.45],window:[-2.25,-0.6],case:[-1.85,-1.35],loom:[1.9,1.55],door:[3.4,-1.3],bench:[4.75,-1.15],stand:[6.7,1.2],wheel:[8.6,-0.6],
  lapidary:[5.4,2.45],trestle:[8.25,1.45],rack:[4.15,1.6],wsmid:[7.1,0.4],ydoor:[10.4,0.6],forge:[11.4,-0.55],anvil:[12.85,0.25],kiln:[15.3,-0.55],ice:[13.9,1.45]};
const peds=(typeof PEDESTAL_DEFS!=='undefined'?PEDESTAL_DEFS:[]).map(({x,z})=>{ const dx=-x, dz=0.6-z, L=Math.hypot(dx,dz)||1; return [x+dx/L*0.62,z+dz/L*0.62]; });
const ROUTE=k=>{ if(k.startsWith('ped')) return ['easel',k]; if(['window','case','loom'].includes(k)) return ['easel',k];
  if(['forge','anvil','kiln','ice'].includes(k)) return ['easel','door','wsmid','ydoor',k]; return ['easel','door',k]; };
const pt=k=>k.startsWith('ped')?peds[+k.slice(3)]||[0,2]:P[k];
const toC=([x,z])=>[(x-X0)*PX,(z-Z0)*PX];
let lastKey='';
function weights(){ const W={}; const add=(k,v)=>W[k]=(W[k]||0)+v; let pi=0; const pedNext=()=>'ped'+((pi++)%Math.max(1,peds.length));
  [...store.works.values()].filter(w=>w.status==='finished').forEach(w=>{ const k=w.obj&&w.obj.kind;
    if(k==='mold'){ add('bench',1); return; }
    if(k==='core'){ add('ice',1); return; }
    if(w.film||(k==='room')) return;
    if(!w.obj){ add('easel',1); if(w.inlay){ add('bench',1); add('lapidary',0.5); } if(w.medium==='weave') add('loom',1); return; }
    if(k==='slab'){ add('window',1); add('lapidary',1); }
    else if(k==='gem'||k==='cab'){ add('case',1); add('lapidary',1); add('bench',0.5); }
    else if(k==='geode'){ add('lapidary',1); add(pedNext(),1); }
    else if(k==='blade'){ add('forge',1); add('anvil',1); add(pedNext(),1); add('bench',0.5); }
    else if(k==='board'){ add(w.obj.data&&w.obj.data.round?'rack':(w.obj.data&&w.obj.data.outline?'trestle':'rack'),1); add('bench',0.3); }
    else if(k==='forged'){ }
    else { add('wheel',1); add('kiln',1); add(pedNext(),1); } });
  return W; }
function curve(pts,seed){ // a walked line through the points, wandering a little, sampled
  const R=(i)=>{ const v=Math.sin(seed*12.9898+i*78.233)*43758.5453; return v-Math.floor(v); };
  const P2=pts.map((p,i)=>i===0||i===pts.length-1?p:[p[0]+(R(i)-0.5)*0.16,p[1]+(R(i+7)-0.5)*0.16]);
  const all=[P2[0]]; for(let i=0;i<P2.length-1;i++){ const a=P2[i], b=P2[i+1], m=[(a[0]+b[0])/2+(R(i+3)-0.5)*0.28,(a[1]+b[1])/2+(R(i+5)-0.5)*0.28]; all.push(m,b); }
  const out=[]; for(let i=0;i<all.length-1;i++){ const p0=all[Math.max(0,i-1)], p1=all[i], p2=all[i+1], p3=all[Math.min(all.length-1,i+2)];
    for(let s=0;s<16;s++){ const t=s/16, t2=t*t, t3=t2*t; out.push([0,1].map(j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3))); } }
  out.push(all[all.length-1]); return out; }
let pending=0;
function update(){ clearTimeout(pending); pending=setTimeout(()=>{ try{ drawPaths(); }catch(e){ console.warn('worn paths',e); } },1500); }
function drawPaths(){
  const W=weights(), key=JSON.stringify(W); if(key===lastKey) return; lastKey=key;
  const wear=mk(CW,CH), x=wear.getContext('2d'); x.lineCap='round'; x.lineJoin='round';
  const total=Object.values(W).reduce((a,b)=>a+b,0);
  Object.entries(W).forEach(([k,v],si)=>{ if(k==='easel') return; const trips=Math.min(60,Math.round(v*4)); const route=ROUTE(k).map(pt);
    for(let t=0;t<trips;t++){ const c=curve(route,si*97+t); x.strokeStyle='rgba(255,255,255,0.06)'; x.lineWidth=PX*(0.15+0.16*((t*37%11)/11));
      x.beginPath(); c.forEach((p,i)=>{ const [cx,cy]=toC(p); i?x.lineTo(cx,cy):x.moveTo(cx,cy); }); x.stroke(); }
    const [sx,sy]=toC(pt(k)); for(let s=0;s<Math.min(20,v*3);s++){ const gr=x.createRadialGradient(sx,sy,0,sx,sy,PX*0.42); gr.addColorStop(0,'rgba(255,255,255,0.09)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(sx-PX,sy-PX,2*PX,2*PX); } });
  // the easel: where the painter sits, and the few steps back to look
  [[0,0.42,0.38,1],[0.15,1.05,0.42,0.7],[-0.35,0.85,0.34,0.5],[0.45,0.7,0.3,0.4]].forEach(([px,pz,r,k])=>{ const [sx,sy]=toC([px,pz]);
    for(let s=0;s<Math.round(Math.min(10,total/6)*k);s++){ const ox=Math.sin(s*2.1)*PX*0.08, oy=Math.cos(s*1.7)*PX*0.08, gr=x.createRadialGradient(sx+ox,sy+oy,0,sx+ox,sy+oy,PX*r); gr.addColorStop(0,'rgba(255,255,255,0.07)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(sx-PX,sy-PX,2*PX,2*PX); } });
  { const sm=mk(Math.ceil(CW/4),Math.ceil(CH/4)), sx=sm.getContext('2d'); sx.imageSmoothingEnabled=true; sx.drawImage(wear,0,0,sm.width,sm.height);
    x.clearRect(0,0,CW,CH); x.imageSmoothingEnabled=true; x.drawImage(sm,0,0,CW,CH); }
  // normalise: the most-walked line is worn through; the rest in proportion, lifted so the lesser paths still read
  { const id=x.getImageData(0,0,CW,CH), d=id.data; let mx=1; for(let i=3;i<d.length;i+=4) if(d[i]>mx) mx=d[i];
    for(let i=3;i<d.length;i+=4) d[i]=255*Math.pow(d[i]/mx,0.55); x.putImageData(id,0,0); }
  // colour the wear: on the oiled boards of the studio the finish wears pale; on the workshop's concrete and the yard,
  // feet polish a darker track
  const o=pathC.getContext('2d'); o.clearRect(0,0,CW,CH);
  const tint=(x0,x1,col,a)=>{ const t=mk(CW,CH), tx=t.getContext('2d'); tx.drawImage(wear,0,0); tx.globalCompositeOperation='source-in'; tx.fillStyle=col; tx.fillRect(0,0,CW,CH);
    o.save(); o.beginPath(); o.rect((x0-X0)*PX,0,(x1-x0)*PX,CH); o.clip(); o.globalAlpha=a; o.drawImage(t,0,0); o.restore(); };
  tint(X0,3.4,'#e6e3dc',0.85); tint(3.4,X1,'#e2ddd3',0.75);
  pathT.needsUpdate=true;
  // the bench
  const bx=benchC.getContext('2d'); bx.clearRect(0,0,520,240); const bw=Math.min(1,(W.bench||0)/6);
  // two places where forearms rest along the front edge, and between them where the work sits: darkened by hands and oil
  [[170,222,1],[350,222,1],[260,200,0.7]].forEach(([cx,cy,k])=>{ bx.save(); bx.translate(cx,cy); bx.scale(1.7,0.75); const gr=bx.createRadialGradient(0,0,0,0,0,70);
    gr.addColorStop(0,'rgba(104,72,40,'+(0.42*bw*k).toFixed(3)+')'); gr.addColorStop(0.6,'rgba(104,72,40,'+(0.18*bw*k).toFixed(3)+')'); gr.addColorStop(1,'rgba(104,72,40,0)'); bx.fillStyle=gr; bx.fillRect(-90,-90,180,180); bx.restore(); });
  benchT.needsUpdate=true;
}
// dust, by the calendar; visits wipe it
let times=[], db=null, dustNow=0, dustShown=0, touched=false;
function dustAt(T,now){ const s=[...T].filter(Number.isFinite).sort((a,b)=>a-b); if(!s.length) return 0; let d=0, t=s[0];
  for(const v of s){ d=1-(1-d)*Math.exp(-(v-t)/DAY/30); d*=0.35; t=v; } return 1-(1-d)*Math.exp(-(now-t)/DAY/30); }
function applyDust(d){ dustShown=d; dustM.opacity=0.6*d; benchDust.material.opacity=0.55*d; dust.visible=benchDust.visible=d>0.01; pathM.opacity=1-0.6*d; benchM.opacity=1-0.5*d;
  const grey=new THREE.Color('#9c968c'); noteMats.forEach(m=>m.color.set('#ffffff').lerp(grey,0.75*d)); }
function refresh(){ dustNow=dustAt(times,Date.now()); if(!touched) applyDust(dustNow); }
function visit(){ if(touched) return; touched=true; let last=0; try{ last=Number(localStorage.getItem('nls-visit'))||0; }catch(e){}
  const now=Date.now(); const target=dustAt([...times,now],now); const from=dustShown, t0=performance.now();
  const anim=()=>{ const k=Math.min(1,(performance.now()-t0)/4000); applyDust(from+(target-from)*k*k*(3-2*k)); if(k<1) requestAnimationFrame(anim); };
  if(now-last<4*36e5){ applyDust(dustNow); return; }
  try{ localStorage.setItem('nls-visit',String(now)); }catch(e){}
  requestAnimationFrame(anim);
  if(db){ const next=[...times,now].slice(-600); db.doc('studio/visits').set({times:next,at:now}).catch(()=>{}); } }
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,visit,{once:true,passive:true}));
function setDb(d){ db=d; try{ db.doc('studio/visits').onSnapshot(s=>{ times=(s.exists&&s.data().times)||[]; refresh(); },()=>{}); }catch(e){} }
setInterval(refresh,6e4);
return {_c:pathC,_m:pathM,_p:plane,update,drawNow:drawPaths,setDb,dustAt,get dust(){ return dustShown; },notesAt:new V3(7.3,2.1,3.58)};
})();

window.__WORN=WORN;
/* The ice core tray: a dark-field light table in the yard, out in the cold, with core sections lying in a velvet tray at
   their real size (1 m long, 10 cm across). Each core's texture is its dark-field image wrapped round the cylinder:
   what scatters (firn, bubbles, dust, ash) glows; clear ice stays dark. No lamp of its own: the table's glow is in the
   cores' own emissive light, so the room keeps its light count. */
const ICE_T={x:13.9,z:2.35};
{ const f=new THREE.Group(); f.position.set(ICE_T.x,0,ICE_T.z); scene.add(f);
  const steel=std('#8d9196',0.35,0.7), dark=std('#0c0d0f',0.25,0.2);
  const top=new THREE.Mesh(new THREE.BoxGeometry(1.32,0.04,0.92),dark); top.position.y=0.86; top.receiveShadow=true; f.add(top);
  [[-0.62,-0.42],[0.62,-0.42],[-0.62,0.42],[0.62,0.42]].forEach(([x,z])=>{ const l=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.84,0.035),steel); l.position.set(x,0.42,z); f.add(l); });
  const rail=new THREE.Mesh(new THREE.BoxGeometry(1.24,0.03,0.03),steel); rail.position.set(0,0.2,0.42); f.add(rail); const rail2=rail.clone(); rail2.position.z=-0.42; f.add(rail2);
  // the light strips along the table's long edges: the dark-field lamps
  [-0.45,0.45].forEach(z=>{ const s=new THREE.Mesh(new THREE.BoxGeometry(1.26,0.012,0.012),new THREE.MeshBasicMaterial({color:'#e9f2ff',toneMapped:false})); s.position.set(0,0.886,z); f.add(s); });
  const g=new THREE.Group(); f.add(g); g.visible=false; const pic=new THREE.Object3D(); pic.position.set(0,0.9,0); pic.rotation.y=Math.PI; g.add(pic);
  displays.push({g,pic,kind:'icetable',workId:null}); }
function buildIceTray(d,w){
  const o=w.obj; d.g.clear(); d.g.add(d.pic);
  const velvet=new THREE.Mesh(new THREE.BoxGeometry(1.16,0.012,0.8),std('#060607',0.95)); velvet.position.y=0.886; d.g.add(velvet);
  const R=0.05, n=o.cores.length, pitch=0.122;
  o.cores.forEach((c,i)=>{ const z=((n-1)/2-i)*pitch;   // the surface farthest from you, the bed nearest, like lines on a page
    const geo=new THREE.CylinderGeometry(R,R,1.0,48,1,false); const uv=geo.attributes.uv;
    for(let k=0;k<uv.count;k++){ const u=uv.getX(k), v=uv.getY(k); uv.setXY(k,v,u); }   // along the core = x of the image; the top of each piece at your left
    const mat=new THREE.MeshLambertMaterial({color:'#050608',envMap:getEnv(),reflectivity:0.05,emissive:'#ffffff',emissiveIntensity:0});
    const cap=new THREE.MeshStandardMaterial({color:'#1a1e24',roughness:0.3,envMap:getEnv(),envMapIntensity:0.4,emissive:'#9fb0c4',emissiveIntensity:0.12});
    const m=new THREE.Mesh(geo,[mat,cap,cap]); m.rotation.z=Math.PI/2; m.position.set(-0.02,0.892+R,z); m.castShadow=false; d.g.add(m);
    texLoader.load(c.tex,t=>{ if(d.workId!==w.id) return; t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; mat.emissiveMap=t; mat.emissiveIntensity=1.0; mat.needsUpdate=true; });
    // a typed tag at the top end of each piece
    const cv=document.createElement('canvas'); cv.width=256; cv.height=72; const x=cv.getContext('2d');
    x.fillStyle='#e9e4d8'; x.fillRect(0,0,256,72); x.fillStyle='#2a2622'; x.font='26px "Courier New",monospace';
    x.fillText(c.label,12,32); x.font='18px "Courier New",monospace'; x.fillStyle='#5a544c'; x.fillText(c.sub,12,58);
    const tt=new THREE.CanvasTexture(cv); tt.encoding=THREE.sRGBEncoding; tt.anisotropy=maxAniso;
    const tag=new THREE.Mesh(new THREE.PlaneGeometry(0.1,0.028),new THREE.MeshStandardMaterial({map:tt,roughness:0.9}));
    tag.rotation.set(-Math.PI/2,0,Math.PI); tag.position.set(0.535,0.8935,z-0.002); d.g.add(tag); });
  d.size=[1.2,0.8]; d.g.visible=true;
}

/* The slime mold on the workshop bench: a shallow glass dish of agar, the studio's floor plan at 1:30, showing where the
   mold ended up; its film plays in a viewer (a work's film.video). No lamp of its own. */
{ const f=new THREE.Group(); f.position.set(5.05,0.982,-2.09); scene.add(f);
  const g=new THREE.Group(); f.add(g); g.visible=false; const pic=new THREE.Object3D(); pic.position.set(0,0.02,0); pic.rotation.y=0.55; g.add(pic);   // seen from the right, past the open door
  displays.push({g,pic,kind:'dish',workId:null}); }
function buildDish(d,w){
  const o=w.obj; d.g.clear(); d.g.add(d.pic);
  const Wd=0.66, Hd=0.198;
  const glass=new THREE.MeshStandardMaterial({color:'#dfe9ec',roughness:0.08,metalness:0,transparent:true,opacity:0.28,envMap:getEnv(),envMapIntensity:0.6});
  const rim=new THREE.Mesh(new THREE.BoxGeometry(Wd+0.03,0.018,Hd+0.03),glass); rim.position.y=0.009; d.g.add(rim);
  const agar=new THREE.MeshLambertMaterial({color:'#ffffff'}); const top=new THREE.Mesh(new THREE.PlaneGeometry(Wd,Hd),agar);
  top.rotation.x=-Math.PI/2; top.position.y=0.0125; d.g.add(top);
  texLoader.load(o.tex,t=>{ if(d.workId!==w.id) return; t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; agar.map=t; agar.needsUpdate=true; });
  d.size=[Wd,Hd]; d.g.visible=true;
}
/* a plain film viewer, for works whose film is a video file */
const VID={ el:null,
  open(w){ const f=w.film; this.close(); const el=document.createElement('div'); el.className='hw'; el.setAttribute('role','dialog'); el.setAttribute('aria-label',w.title||'Film');
    el.innerHTML='<div class="hw-in"><div class="hw-top"><h2></h2><button type="button" class="hw-x">Close</button></div><video playsinline controls preload="auto" style="width:100%;height:auto;background:#000;border-radius:4px"><source type="video/mp4"><source type="video/webm"></video><p class="hw-intro"></p></div>';
    el.querySelector('h2').textContent=w.title||''; el.querySelector('.hw-intro').textContent=f.note||'';
    const v=el.querySelector('video'), ss=v.querySelectorAll('source'); ss[0].src=f.video; if(f.webm) ss[1].src=f.webm; else ss[1].remove(); v.muted=!f.sound; v.load(); el.querySelector('.hw-x').addEventListener('click',()=>this.close());
    document.body.appendChild(el); this.el=el; v.play().catch(()=>{}); },
  close(){ if(this.el){ const v=this.el.querySelector('video'); if(v){ v.pause(); } this.el.remove(); this.el=null; } } };
document.addEventListener('keydown',e=>{ if(e.key==='Escape') VID.close(); });

/* the notes on the workshop's front wall stand as one display, so the tour can stop there */
{ const g=new THREE.Group(); scene.add(g); const pic=new THREE.Object3D(); pic.position.copy(WORN.notesAt); pic.rotation.y=Math.PI; g.add(pic); displays.push({g,pic,kind:'notes',workId:null}); }
let tourList=[];
/* light only the space you are in: every lamp lights every surface in every frame, so the studio's lamps are put out
   while you stand in the workshop or the yard, and the workshop's while you stand in the studio */
const SPACE={ws:null,list:null};
function spaceLights(){ const v=new THREE.Vector3(), L=[]; scene.traverse(o=>{ if(o.isSpotLight||o.isPointLight){ o.getWorldPosition(v); o.userData.ws=v.x>=3.4; L.push(o); } }); SPACE.list=L; SPACE.ws=null; }
function applySpace(){ if(!SPACE.list) spaceLights(); const ws=(view==='around'?camera.position.x:camT.x)>=3.4; if(ws===SPACE.ws) return;
  SPACE.ws=ws; SPACE.list.forEach(L=>{ L.visible=(L.userData.ws===ws)&&!L.userData.off; }); renderer.shadowMap.needsUpdate=true; }
function hangWorks(){ try{ hangWorksInner(); } finally { spaceLights(); renderer.shadowMap.needsUpdate=true; } }
function hangWorksInner(){
  const list=[...store.works.values()].filter(w=>w.status==='finished'&&w.thumb).sort((a,b)=>(b.finished||0)-(a.finished||0));
  // the two newest stand on the pedestals; the rest hang on the walls
  const peds=displays.filter(d=>d.kind==='pedestal'), walls=displays.filter(d=>d.kind==='wall');
  // objects stand on the pedestals first; pictures take what's left, newest first, then the walls
  const isSlab=w=>!!(w.obj&&w.obj.kind==='slab'), wins=displays.filter(d=>d.kind==='window'), isJewel=w=>!!(w.obj&&(w.obj.kind==='gem'||w.obj.kind==='cab')), jew=displays.filter(d=>d.kind==='jewel');
  const isWood=w=>!!(w.obj&&w.obj.kind==='board'), objs=list.filter(w=>w.obj&&!isSlab(w)&&!isJewel(w)&&!isWood(w)&&w.obj.kind!=='forged'&&w.obj.kind!=='room'&&w.obj.kind!=='core'&&w.obj.kind!=='mold'), pics=list.filter(w=>!w.obj), onPed=[...objs,...pics].slice(0,peds.length);
  const assign=new Map(); onPed.forEach((w,i)=>assign.set(peds[i],w)); list.filter(isSlab).forEach((w,i)=>{ if(wins[i]) assign.set(wins[i],w); }); list.filter(isJewel).forEach((w,i)=>{ if(jew[i]) assign.set(jew[i],w); }); { const rounds=list.filter(w=>isWood(w)&&w.obj.data&&w.obj.data.round).sort((a,b)=>(a.finished||0)-(b.finished||0)), rds=displays.filter(d=>d.kind==='round'); rounds.forEach((w,i)=>{ if(rds[i]) assign.set(rds[i],w); }); const woods=list.filter(w=>isWood(w)&&!(w.obj.data&&w.obj.data.round)), tr=displays.find(d=>d.kind==='trestle'), racks=displays.filter(d=>d.kind==='rack'); const top=woods.find(w=>w.obj.data&&w.obj.data.outline)||woods[0]; if(top&&tr) assign.set(tr,top); woods.filter(w=>w!==top).forEach((w,i)=>{ if(racks[i]) assign.set(racks[i],w); }); } pics.filter(w=>!onPed.includes(w)).forEach((w,i)=>{ if(walls[i]) assign.set(walls[i],w); }); { const room=list.find(w=>w.obj&&w.obj.kind==='room'), nd=displays.find(d=>d.kind==='notes'); if(room&&nd) assign.set(nd,room); }
  { const core=list.find(w=>w.obj&&w.obj.kind==='core'), it=displays.find(d=>d.kind==='icetable'); if(core&&it) assign.set(it,core); }
  { const mold=list.find(w=>w.obj&&w.obj.kind==='mold'), ds=displays.find(d=>d.kind==='dish'); if(mold&&ds) assign.set(ds,mold); }
  tourList=[];
  displays.forEach(d=>{ const w=assign.get(d);
    if(!w){ d.g.visible=false; d.workId=null; if(d.vessel){ d.vessel.visible=false; d.stand.visible=true; d.vlight.intensity=0; } return; }
    tourList.push({d,w});
    if(d.workId===w.id) return; d.workId=w.id;
    if(d.kind==='notes') return;
    if(d.kind==='icetable'){ buildIceTray(d,w); return; }
    if(d.kind==='dish'){ buildDish(d,w); return; }
    if(d.kind==='window'){ buildSlab(d,w); return; }
    if(d.kind==='jewel'){ buildJewel(d,w); return; }
    if(d.kind==='trestle'||d.kind==='rack'||d.kind==='round'){ buildWood(d,w); return; }
    if(d.vessel){ const isObj=!!w.obj; d.stand.visible=!isObj; if(isObj){ d.g.visible=false; if(w.obj.kind==='geode') buildGeodePed(d,w); else if(w.obj.kind==='blade') buildBladePed(d,w); else buildVessel(d,w); return; } d.vessel.visible=false; d.vlight.intensity=0; }
    const L=d.kind==='pedestal'?0.4:(d.small?0.62:0.86);
    loadInto(d.pic,w.thumb,L,(pw,ph)=>{ if(!pw){ d.workId=null; return; }
      d.pic.scale.set(pw,ph,1); d.frame.scale.set(pw+(d.kind==='pedestal'?0.04:0.07),ph+(d.kind==='pedestal'?0.04:0.07),1); d.size=[pw,ph];
      d.pic.material.emissiveMap=d.pic.material.map; d.pic.material.emissiveIntensity=0.78; d.pic.material.needsUpdate=true;
      d.pool.scale.set(pw*1.7+0.5,ph*1.6+0.7,1); d.pool.position.y=ph*0.12;
      if(d.can){ const cy=ph/2+0.62, cz=0.62; d.can.position.set(0,cy,cz); d.can.rotation.set(Math.atan2(cy,-cz),0,0);   // its mouth turned down toward the work
        const top=4-d.g.position.y; d.rod.scale.set(1,Math.max(0.05,top-cy-0.05),1); d.rod.position.set(0,cy+0.05+(top-cy-0.05)/2,cz); }
      d.plaque.material.map=plaqueTex(w.title||'Untitled',[w.mediumLabel||'',w.finished?new Date(w.finished).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):''].filter(Boolean).join(' · '));
      d.plaque.material.needsUpdate=true; d.plaque.visible=d.kind==='wall';
      d.plaque.position.set(pw/2+0.035+0.12,-ph/2+0.04,0.003);
      d.g.visible=true;
      const pm=d.pic.material; if(w.spec){ texLoader.load(w.spec,t=>{ pm.metalnessMap=t; pm.roughnessMap=t; pm.metalness=1; pm.roughness=1; pm.envMap=getEnv(); pm.envMapIntensity=1.0; pm.needsUpdate=true; }); }
      if(w.relief){ texLoader.load(w.relief,t=>{ pm.bumpMap=t; pm.bumpScale=0.025; pm.needsUpdate=true; }); }
      if(d.inlay){ d.g.remove(d.inlay); d.inlay=null; }
      if(w.inlay){ const id=w.id; inlayFor(w,g=>{ if(d.workId!==id) return; const c=g; c.scale.setScalar(pw/w.inlay.data.size); c.position.copy(d.pic.position); c.position.z+=0.0012; d.g.add(c); d.inlay=c; }); } });
  });
  // studies lean on the shelf, newest first
  const withStudy=list.filter(w=>w.study);
  while(studies.length<withStudy.length){ const g=new THREE.Group(); scene.add(g); const board=box(1,1,0.006,std('#d9d2c4',0.95)); g.add(board); const pic=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({roughness:0.95})); pic.position.z=0.004; g.add(pic); studies.push({g,board,pic,workId:null}); }
  let sx=shelves[0].x0+0.06, si=0;
  studies.forEach((s,i)=>{ const w=withStudy[i]; if(!w){ s.g.visible=false; return; }
    if(s.workId!==w.id){ s.workId=w.id; s.g.visible=false;
      loadInto(s.pic,w.study,0.3,(pw,ph)=>{ if(!pw) return; s.pic.scale.set(pw,ph,1); s.board.scale.set(pw+0.012,ph+0.012,1); s.w=pw; s.h=ph; placeStudies(); }); }
  });
  placeStudies();
  updateTourBar();
}
function placeStudies(){ let shelf=0, x=shelves[0].x0+0.05;
  studies.forEach(s=>{ if(!s.w||!s.workId){ s.g.visible=false; return; }
    if(x+s.w>shelves[shelf].x1-0.05 && shelf<shelves.length-1){ shelf++; x=shelves[shelf].x0+0.05; }
    s.g.position.set(x+s.w/2,0.995+s.h/2*Math.cos(0.14),-2.27-s.h/2*Math.sin(0.14)); s.g.rotation.x=-0.14; s.g.visible=true; x+=s.w+0.05; });
}
function displayCenter(d){ const v=new V3(); if(d.vessel&&!d.stand.visible){ d.vessel.getWorldPosition(v); v.y+=(d.vessel.userData.h||0.1)*0.45; return v; } d.pic.getWorldPosition(v); return v; }
function displayNormal(d){ const q=new THREE.Quaternion(); d.pic.getWorldQuaternion(q); return new V3(0,0,1).applyQuaternion(q).setY(0).normalize(); }
