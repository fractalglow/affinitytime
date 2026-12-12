/* ===== the workshop and the yard =====
   Through a doorway in the right wall: a workshop for things made in three dimensions, and beyond its big doors an
   open yard for the work with fire. Workshop: a metalsmith's bench, a sculpture stand with a turntable, the potter's
   wheel, a lapidary bench, and racks of stock and supplies. Yard: the forge, anvil and quench tub, and the kiln.
   Everything is placed in room coordinates: the workshop runs x 3.4 to 10.4, the yard x 10.4 to 17, both z -2.4 to 3.6. */
const WS={x0:3.4,x1:10.4,z0:-2.4,z1:3.6}, YD={x0:10.4,x1:17,z0:-2.4,z1:3.6}, DOOR={z0:-1.95,z1:-0.65,h:2.4}, YDOOR={z0:-0.5,z1:1.7,h:2.9};
const ws=new THREE.Group(); ws.name='workshop'; scene.add(ws);
function texCanvas(w,h,fn,rx,ry){ const c=mkCanvas(w,h), x=c.getContext('2d'); fn(x,w,h); return canvasTex(c,rx||1,ry||1); }
const plaster=std('#cfc7bb',0.95), plasterT=new THREE.MeshStandardMaterial({roughness:0.95,map:texCanvas(256,256,(x,w,h)=>{ x.fillStyle='#8f877b'; x.fillRect(0,0,w,h);
  for(let i=0;i<4000;i++){ x.fillStyle=(Math.random()<0.5?'rgba(255,255,255,':'rgba(60,50,40,')+(Math.random()*0.05)+')'; x.fillRect(Math.random()*w,Math.random()*h,2,2); } },3,2)});
const steel=std('#3b3d40',0.45,0.85), dark=std('#24221f',0.7,0.3), oak=std('#8a6440',0.65), oakD=std('#5e4329',0.7), brick=new THREE.MeshStandardMaterial({roughness:0.9,map:texCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#8f857a'; x.fillRect(0,0,w,h); const bh=16,bw=48; for(let r=0;r<h/bh;r++) for(let c=-1;c<w/bw+1;c++){ const o=(r%2)*bw/2; x.fillStyle=`hsl(${12+Math.random()*10},${38+Math.random()*12}%,${30+Math.random()*10}%)`; x.fillRect(c*bw+o+1,r*bh+1,bw-2,bh-2); } },2,2)});
const wallPlane=(w,h,mat,x,y,z,ry)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat); m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; ws.add(m); return m; };
// --- the main room's right wall, opened by a doorway (replaces the solid wall)
{ const rwM=wallMat.clone(); rwM.color.set('#d4cdc4');
  const segA=DOOR.z0-(-4.5), segB=4.5-DOOR.z1;
  wallPlane(segA,4,rwM,3.4,2,(-4.5+DOOR.z0)/2,-Math.PI/2); wallPlane(segB,4,rwM,3.4,2,(DOOR.z1+4.5)/2,-Math.PI/2);
  wallPlane(DOOR.z1-DOOR.z0,4-DOOR.h,rwM,3.4,DOOR.h+(4-DOOR.h)/2,(DOOR.z0+DOOR.z1)/2,-Math.PI/2);
  // the workshop side of the same wall
  wallPlane(segA,4,plasterT,3.42,2,(-4.5+DOOR.z0)/2,Math.PI/2); wallPlane(segB,4,plasterT,3.42,2,(DOOR.z1+4.5)/2,Math.PI/2);
  wallPlane(DOOR.z1-DOOR.z0,4-DOOR.h,plasterT,3.42,DOOR.h+(4-DOOR.h)/2,(DOOR.z0+DOOR.z1)/2,Math.PI/2);
  // the door's frame and an open door, swung back against the workshop wall
  const fr=std('#3a2f25',0.6); [[DOOR.z0-0.04],[DOOR.z1+0.04]].forEach(([z])=>{ const p=box(0.12,DOOR.h+0.08,0.08,fr); p.position.set(3.41,(DOOR.h+0.08)/2,z); ws.add(p); });
  const lin=box(0.12,0.08,DOOR.z1-DOOR.z0+0.16,fr); lin.position.set(3.41,DOOR.h+0.04,(DOOR.z0+DOOR.z1)/2); ws.add(lin);
  const door=box(0.04,DOOR.h-0.02,DOOR.z1-DOOR.z0-0.02,std('#5b4636',0.7)); door.position.set(3.45+(DOOR.z1-DOOR.z0)/2,(DOOR.h-0.02)/2,DOOR.z0+0.02); door.rotation.y=Math.PI/2; ws.add(door);
  const th=box(0.14,0.015,DOOR.z1-DOOR.z0,std('#6b5a48',0.6)); th.position.set(3.4,0.008,(DOOR.z0+DOOR.z1)/2); ws.add(th); }
// --- ceilings, so the sky shows only over the yard
{ const cm=std('#26231f',1); const c1=new THREE.Mesh(new THREE.PlaneGeometry(6.4,6),cm); c1.rotation.x=Math.PI/2; c1.position.set(0.2,4,0.6); ws.add(c1);
  const c2=new THREE.Mesh(new THREE.PlaneGeometry(7,6),std('#3a332c',1)); c2.rotation.x=Math.PI/2; c2.position.set(6.9,4,0.6); ws.add(c2);
  // the workshop's roof: beams, and two skylights
  for(let x=4.2;x<10.4;x+=1.4){ const b=box(0.16,0.22,6,oakD); b.position.set(x,3.88,0.6); b.castShadow=false; ws.add(b); }
  [[5.6,-0.6],[8.4,1.4]].forEach(([x,z])=>{ const s=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.3),new THREE.MeshBasicMaterial({color:'#eef3ff',toneMapped:false})); s.rotation.x=Math.PI/2; s.position.set(x,3.98,z); ws.add(s); }); }
// --- workshop floor and walls
{ const fl=new THREE.Mesh(new THREE.PlaneGeometry(7,6),new THREE.MeshStandardMaterial({roughness:0.85,map:texCanvas(512,512,(x,w,h)=>{ x.fillStyle='#6f6a63'; x.fillRect(0,0,w,h);
    for(let i=0;i<9000;i++){ x.fillStyle=(Math.random()<0.5?'rgba(255,255,255,':'rgba(40,34,28,')+(Math.random()*0.06)+')'; x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2); }
    x.strokeStyle='rgba(40,34,28,.35)'; x.lineWidth=2; for(let i=1;i<4;i++){ x.beginPath(); x.moveTo(i*w/4,0); x.lineTo(i*w/4,h); x.stroke(); x.beginPath(); x.moveTo(0,i*h/4); x.lineTo(w,i*h/4); x.stroke(); }
    for(let k=0;k<6;k++){ const g=x.createRadialGradient(Math.random()*w,Math.random()*h,2,Math.random()*w,Math.random()*h,60); g.addColorStop(0,'rgba(50,40,30,.18)'); g.addColorStop(1,'rgba(50,40,30,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); } },2,2)}));
  fl.rotation.x=-Math.PI/2; fl.position.set(6.9,0.002,0.6); fl.receiveShadow=true; ws.add(fl);
  wallPlane(7,4,plasterT,6.9,2,-2.4,0); wallPlane(7,4,plasterT,6.9,2,3.6,Math.PI);
  // the far wall, with wide doors open to the yard
  const a=YDOOR.z0-WS.z0, b=WS.z1-YDOOR.z1;
  wallPlane(a,4,plasterT,10.4,2,WS.z0+a/2,-Math.PI/2); wallPlane(b,4,plasterT,10.4,2,YDOOR.z1+b/2,-Math.PI/2); wallPlane(YDOOR.z1-YDOOR.z0,4-YDOOR.h,plasterT,10.4,YDOOR.h+(4-YDOOR.h)/2,(YDOOR.z0+YDOOR.z1)/2,-Math.PI/2);
  const fr=std('#3d3128',0.6); [YDOOR.z0-0.05,YDOOR.z1+0.05].forEach(z=>{ const p=box(0.16,YDOOR.h+0.1,0.1,fr); p.position.set(10.4,(YDOOR.h+0.1)/2,z); ws.add(p); });
  const ln=box(0.16,0.12,YDOOR.z1-YDOOR.z0+0.2,fr); ln.position.set(10.4,YDOOR.h+0.06,(YDOOR.z0+YDOOR.z1)/2); ws.add(ln);
  [[YDOOR.z0,1],[YDOOR.z1,-1]].forEach(([z,s])=>{ const L=(YDOOR.z1-YDOOR.z0)/2; const dg=new THREE.Group(); dg.position.set(10.34,0,z); dg.rotation.y=Math.PI;   /* swung back flat against the workshop wall */ ws.add(dg);
    const leaf=box(0.05,YDOOR.h-0.04,L,std('#556052',0.7)); leaf.position.set(0,(YDOOR.h-0.04)/2,s*L/2); dg.add(leaf);
    for(let i=0;i<3;i++){ const pl=box(0.06,0.06,L*0.9,std('#2c2a27',0.5,0.6)); pl.position.set(0.01,0.4+i*0.9,s*L/2); dg.add(pl); } });
  const tb=box(0.03,0.12,7,std('#4a4038',0.6)); tb.position.set(6.9,0.06,-2.385); tb.rotation.y=Math.PI/2; ws.add(tb); }
// --- lights in the workshop: two lamps over the work, warm
[[5.3,0.2],[8.5,0.6]].forEach(([x,z])=>{ const L=new THREE.PointLight('#ffe9cf',0.75,9,1.6); L.position.set(x,3.3,z); ws.add(L);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(0.26,0.22,24,1,true),std('#2b3a33',0.5,0.4)); shade.material.side=THREE.DoubleSide; shade.position.set(x,3.42,z); ws.add(shade);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,8),new THREE.MeshBasicMaterial({color:'#fff2d8',toneMapped:false})); bulb.position.set(x,3.33,z); ws.add(bulb);
  const cord=box(0.008,0.45,0.008,dark); cord.position.set(x,3.76,z); ws.add(cord); });

/* ---------- workshop stations ---------- */
const STATIONS={};
// the metalsmith's (jeweller's) bench, against the back wall: a cut-out top with a bench pin, a leather catch skin
// below, a flex shaft hanging from its hook, a small torch; the tool board on the wall behind
{ const g=new THREE.Group(); g.position.set(4.75,0,-1.95); ws.add(g); STATIONS.bench={g,at:new V3(4.75,0.98,-1.75),stand:new V3(4.75,0,-1.05)};
  const top=box(1.3,0.06,0.6,oak); top.position.set(0,0.95,0); g.add(top);
  [[-0.6,-0.26],[0.6,-0.26],[-0.6,0.26],[0.6,0.26]].forEach(([x,z])=>{ const l=box(0.07,0.95,0.07,oakD); l.position.set(x,0.475,z); g.add(l); });
  const pin=box(0.1,0.02,0.16,std('#c9a77c',0.6)); pin.position.set(0,0.97,0.34); g.add(pin);
  const skin=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.42),std('#6b4a30',0.9)); skin.rotation.x=-Math.PI/2+0.12; skin.position.set(0,0.78,0.18); g.add(skin);
  const drw=box(0.4,0.22,0.5,oakD); drw.position.set(0.42,0.8,-0.02); g.add(drw);
  const hook=box(0.02,0.9,0.02,steel); hook.position.set(-0.55,1.42,-0.25); g.add(hook);
  const motor=cyl(0.06,0.06,0.18,std('#2e3a4a',0.5,0.5)); motor.position.set(-0.55,1.8,-0.22); motor.rotation.z=Math.PI/2; g.add(motor);
  const shaft=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-0.55,1.74,-0.22),new V3(-0.5,1.4,-0.05),new V3(-0.4,1.1,0.12),new V3(-0.3,1.02,0.18)]),20,0.012,8),dark); g.add(shaft);
  const torch=cyl(0.012,0.016,0.18,std('#b88a3e',0.35,0.9)); torch.position.set(0.25,1.0,0.12); torch.rotation.z=1.2; g.add(torch);
  const bd=box(1.3,0.8,0.03,std('#8c7a62',0.85)); bd.position.set(0,1.7,-0.43); g.add(bd);
  for(let i=0;i<6;i++){ const hx=-0.5+i*0.2; const hh=cyl(0.011,0.011,0.26,oak); hh.position.set(hx,1.62,-0.4); g.add(hh); const hd=box(0.09,0.035,0.035,steel); hd.position.set(hx,1.76,-0.4); g.add(hd); }
  for(let i=0;i<7;i++){ const f=box(0.016,0.3,0.006,std('#5a5e62',0.6,0.8)); f.position.set(-0.45+i*0.08,1.92,-0.41); g.add(f); }
  const vise=box(0.12,0.1,0.1,std('#4a5560',0.45,0.7)); vise.position.set(-0.5,1.03,0.22); g.add(vise); }
// the sculpture stand: a tall stand with a turntable (banding wheel) at working height. Pieces in progress stand here,
// and can be walked round
{ const g=new THREE.Group(); g.position.set(6.7,0,0.45); ws.add(g);
  const col=cyl(0.05,0.07,0.95,steel); col.position.y=0.475; g.add(col);
  [0,2.09,4.19].forEach(a=>{ const leg=box(0.05,0.04,0.5,steel); leg.position.set(Math.sin(a)*0.22,0.03,Math.cos(a)*0.22); leg.rotation.y=a; g.add(leg); });
  const wheel=cyl(0.22,0.22,0.035,std('#6f7276',0.4,0.8),40); wheel.position.y=0.98; g.add(wheel);
  const turn=new THREE.Group(); turn.position.y=1.0; g.add(turn);
  // waiting on it: a block of clay under a damp cloth, and a tray of modelling tools
  const clay=box(0.22,0.2,0.18,std('#8a6a52',0.95)); clay.position.y=0.1; turn.add(clay);
  const cloth=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.08,0.21,4,1,4),std('#c9c2b0',0.95)); cloth.position.y=0.21; turn.add(cloth);
  const tray=box(0.3,0.03,0.18,oak); tray.position.set(0.55,0.88,0.0); g.add(tray); const tleg=cyl(0.02,0.02,0.86,steel); tleg.position.set(0.55,0.43,0); g.add(tleg);
  for(let i=0;i<5;i++){ const t=cyl(0.006,0.006,0.2,oak); t.rotation.z=Math.PI/2; t.position.set(0.55,0.91,-0.06+i*0.03); g.add(t); }
  STATIONS.stand={g,turn,at:new V3(6.7,1.0,0.45),stand:new V3(6.7,0,1.25)}; }
// the potter's wheel with its splash pan and stool, a ware board of greenware on the shelf
{ const g=new THREE.Group(); g.position.set(8.9,0,-1.35); g.rotation.y=-0.4; ws.add(g);
  const body=box(0.55,0.36,0.6,std('#7e8a90',0.5,0.3)); body.position.set(0,0.18,0); g.add(body);
  const pan=cyl(0.3,0.27,0.08,std('#5f6a70',0.5,0.3),36); pan.position.set(0,0.42,0.02); g.add(pan);
  const head=cyl(0.16,0.16,0.03,std('#9aa2a6',0.4,0.7),36); head.position.set(0,0.47,0.02); g.add(head);
  const stool=cyl(0.17,0.17,0.04,oak); stool.position.set(0,0.48,0.62); g.add(stool); const sl=cyl(0.03,0.04,0.46,oakD); sl.position.set(0,0.23,0.62); g.add(sl);
  STATIONS.wheel={g,at:new V3(8.9,0.5,-1.35),stand:new V3(8.6,0,-0.6)};
  const sh=new THREE.Group(); sh.position.set(9.6,0,-2.2); ws.add(sh);
  [0.5,1.05,1.6].forEach(y=>{ const s=box(1.4,0.03,0.32,oak); s.position.set(0,y,0); sh.add(s); });
  [-0.68,0.68].forEach(x=>{ const u=box(0.04,1.7,0.32,oakD); u.position.set(x,0.85,0); sh.add(u); });
  for(let i=0;i<5;i++){ const p=new THREE.Mesh(new THREE.LatheGeometry([0,0.035,0.05,0.055,0.05,0.045].map((r,k)=>new THREE.Vector2(r,k*0.022))),std('#c9b79c',0.9)); p.position.set(-0.55+i*0.27,1.07,0); p.castShadow=true; sh.add(p); }
  for(let i=0;i<4;i++){ const p=box(0.25,0.18,0.22,std('#7a6a5a',0.95)); p.position.set(-0.45+i*0.3,0.6,0); sh.add(p); } }
// the lapidary bench along the front wall: a slab saw under its hood, a cabbing machine (a row of grinding wheels
// with drip cans), a faceting machine
{ const g=new THREE.Group(); g.position.set(5.4,0,3.15); g.rotation.y=Math.PI; ws.add(g);
  const top=box(2.2,0.05,0.62,std('#6d6a64',0.8)); top.position.y=0.86; g.add(top);
  [[-1.05,-0.26],[1.05,-0.26],[-1.05,0.26],[1.05,0.26]].forEach(([x,z])=>{ const l=box(0.06,0.86,0.06,steel); l.position.set(x,0.43,z); g.add(l); });
  const saw=box(0.55,0.28,0.45,std('#365a7a',0.5,0.4)); saw.position.set(-0.7,1.03,0); g.add(saw);
  const hood=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.08,24,1,false,0,Math.PI),std('#2f4f6a',0.5,0.4)); hood.rotation.z=Math.PI/2; hood.position.set(-0.7,1.17,0); g.add(hood);
  const blade=cyl(0.17,0.17,0.004,std('#b9bcc0',0.3,0.9),40); blade.rotation.z=Math.PI/2; blade.position.set(-0.7,1.12,0.01); g.add(blade);
  const cab=box(0.9,0.12,0.36,std('#3d6b4f',0.5,0.4)); cab.position.set(0.35,0.95,0); g.add(cab);
  for(let i=0;i<5;i++){ const w=cyl(0.08,0.08,0.05,std(i<2?'#606468':'#d8d2c4',0.6,i<2?0.6:0),24); w.rotation.z=Math.PI/2; w.position.set(0.0+i*0.17,1.07,0); g.add(w);
    const can=cyl(0.03,0.03,0.08,std('#c7c2b8',0.4,0.7)); can.position.set(0.0+i*0.17,1.35,-0.06); g.add(can); }
  const fac=cyl(0.1,0.1,0.06,std('#a8acb0',0.35,0.85),32); fac.position.set(0.95,0.92,0.05); g.add(fac); const mast=box(0.03,0.32,0.03,steel); mast.position.set(0.95,1.08,-0.12); g.add(mast);
  STATIONS.lapidary={g,at:new V3(5.4,0.95,3.15),stand:new V3(5.4,0,2.4)}; }
// the stock racks along the back wall: bar and sheet metal, wire, clay in bags, rough stone in bins
{ const g=new THREE.Group(); g.position.set(7.2,0,-2.15); ws.add(g);
  [0.35,0.95,1.55,2.15].forEach(y=>{ const s=box(1.8,0.03,0.4,steel); s.position.set(0,y,0); g.add(s); });
  [-0.88,0.88].forEach(x=>{ const u=box(0.04,2.2,0.4,steel); u.position.set(x,1.1,0); g.add(u); });
  const metals=['#8c8f93','#b87333','#c9a227','#d6d8da','#6e5a3e']; for(let i=0;i<14;i++){ const b=box(1.3,0.025,0.025,std(metals[i%5],0.35,0.9)); b.position.set(-0.1,1.58+Math.floor(i/7)*0.04,-0.15+(i%7)*0.045); g.add(b); }
  for(let i=0;i<4;i++){ const sh=box(0.45,0.003,0.3,std(metals[i],0.3,0.9)); sh.position.set(-0.6+i*0.4,0.98+i*0.004,0); g.add(sh); }
  for(let i=0;i<5;i++){ const bag=box(0.3,0.22,0.28,std('#a59a86',0.95)); bag.position.set(-0.65+i*0.33,0.48,0); g.add(bag); }
  for(let i=0;i<3;i++){ const bin=box(0.45,0.16,0.32,std('#2f3a44',0.7)); bin.position.set(-0.5+i*0.5,2.25,0); g.add(bin);
    for(let k=0;k<4;k++){ const r=new THREE.Mesh(new THREE.DodecahedronGeometry(0.045+Math.random()*0.03,0),std(['#8a7d6a','#b3a07c','#6c6a72','#9a6b5a'][k],0.8)); r.position.set(-0.6+i*0.5+k*0.07,2.36,(Math.random()-0.5)*0.15); g.add(r); } }
  // coils of wire on pegs
  [0,1,2].forEach(i=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.012,8,24),std(['#b87333','#c0c0c0','#c9a227'][i],0.35,0.9)); t.position.set(1.15+i*0.25,1.7,0.05); ws.add(t); t.position.add(g.position).sub(new V3(0,0,0)); }); }

/* ---------- the yard ---------- */
{ // flagstones
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(6.6,6),new THREE.MeshStandardMaterial({roughness:0.95,map:texCanvas(512,512,(x,w,h)=>{ x.fillStyle='#5b544b'; x.fillRect(0,0,w,h);
    let y=0; while(y<h){ const rh=40+Math.random()*40; let xx=0; while(xx<w){ const rw=50+Math.random()*80; x.fillStyle=`hsl(${28+Math.random()*12},${8+Math.random()*10}%,${32+Math.random()*12}%)`; x.fillRect(xx+2,y+2,rw-4,rh-4); xx+=rw; } y+=rh; }
    for(let i=0;i<6000;i++){ x.fillStyle='rgba(20,18,14,'+(Math.random()*0.08)+')'; x.fillRect(Math.random()*w,Math.random()*h,2,2); } },2,2)}));
  fl.rotation.x=-Math.PI/2; fl.position.set(13.7,0.002,0.6); fl.receiveShadow=true; ws.add(fl);
  // low stone walls round it
  const sw=new THREE.MeshStandardMaterial({roughness:0.95,map:texCanvas(256,128,(x,w,h)=>{ x.fillStyle='#6d665c'; x.fillRect(0,0,w,h);
    // dry-laid rubble: courses of rough stones of different sizes, dark gaps between
    x.fillStyle='#3d3832'; x.fillRect(0,0,w,h); let y=0; while(y<h){ const ch=10+Math.random()*12; let xx=-Math.random()*20; while(xx<w){ const rw=14+Math.random()*34;
      x.fillStyle=`hsl(${28+Math.random()*14},${7+Math.random()*9}%,${36+Math.random()*20}%)`; x.beginPath(); const j=()=>Math.random()*2.5;
      x.moveTo(xx+1+j(),y+1+j()); x.lineTo(xx+rw-1-j(),y+1+j()); x.lineTo(xx+rw-1-j(),y+ch-1-j()); x.lineTo(xx+1+j(),y+ch-1-j()); x.closePath(); x.fill(); xx+=rw; } y+=ch; } },4,1)});
  const wl=(len,x,z,ry)=>{ const b=box(len,2.2,0.3,sw); b.position.set(x,1.1,z); b.rotation.y=ry; ws.add(b); };
  wl(6.6,13.7,-2.55,0); wl(6.6,13.7,3.75,0); wl(6.3,17.15,0.6,Math.PI/2);
  // the sky over the yard and the hills beyond the wall
  const sky=new THREE.Mesh(new THREE.SphereGeometry(30,32,16,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({side:THREE.BackSide,toneMapped:false,map:texCanvas(8,256,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#5d86b8'); g.addColorStop(0.7,'#a9c3dc'); g.addColorStop(1,'#e2e6e4'); x.fillStyle=g; x.fillRect(0,0,w,h); })}));
  sky.position.set(13.7,0,0.6); ws.add(sky);
  const hills=new THREE.Mesh(new THREE.CylinderGeometry(22,22,3.5,48,1,true),new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,map:texCanvas(1024,64,(x,w,h)=>{ x.clearRect(0,0,w,h); x.fillStyle='#7d8a7a'; x.beginPath(); x.moveTo(0,h);
    for(let i=0;i<=w;i+=8) x.lineTo(i,h*0.35+Math.sin(i*0.011)*10+Math.sin(i*0.037)*5+Math.sin(i*0.005)*12); x.lineTo(w,h); x.fill(); })}));
  hills.position.set(13.7,1.6,0.6); ws.add(hills);
  const ySun=new THREE.SpotLight('#fff4e2',0.95,0,0.24,0.5,1); ySun.position.set(13.2,26,-1.5); ySun.target.position.set(13.7,0,0.6); ws.add(ySun); ws.add(ySun.target);
  // a lean-to roof over the forge corner
  const roof=box(3.2,0.06,1.9,std('#4a4a48',0.7,0.4)); roof.position.set(12.0,2.75,-1.6); roof.rotation.x=0.12; ws.add(roof);
  [[10.6,-0.7],[13.5,-0.7]].forEach(([x,z])=>{ const p=box(0.1,2.7,0.1,oakD); p.position.set(x,1.35,z); ws.add(p); }); }
// the forge: a brick hearth with a fire pot of glowing coals, a hood and chimney, bellows; the anvil on its stump;
// the quench tub; tongs on a rack
{ const g=new THREE.Group(); g.position.set(11.4,0,-1.75); ws.add(g);
  const hearth=box(1.2,0.78,0.85,brick); hearth.position.y=0.39; g.add(hearth);
  const pot=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.14,0.12,24,1,true),std('#1c1a18',0.8,0.3))); pot.material.side=THREE.DoubleSide; pot.position.set(0,0.75,0.05); g.add(pot);
  const coals=new THREE.Mesh(new THREE.CircleGeometry(0.18,24),new THREE.MeshBasicMaterial({color:'#ff7a1c',toneMapped:false,map:texCanvas(128,128,(x,w,h)=>{ x.fillStyle='#401004'; x.fillRect(0,0,w,h);
    for(let i=0;i<140;i++){ const r=4+Math.random()*9, cx=Math.random()*w, cy=Math.random()*h; const gg=x.createRadialGradient(cx,cy,0,cx,cy,r); gg.addColorStop(0,'#ffd27a'); gg.addColorStop(0.5,'#ff6a10'); gg.addColorStop(1,'rgba(90,15,0,0)'); x.fillStyle=gg; x.fillRect(cx-r,cy-r,2*r,2*r); } })}));
  coals.rotation.x=-Math.PI/2; coals.position.set(0,0.79,0.05); g.add(coals);
  for(let i=0;i<26;i++){ const c=new THREE.Mesh(new THREE.DodecahedronGeometry(0.018+Math.random()*0.014,0),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(0.04+Math.random()*0.06,1,0.35+Math.random()*0.3),toneMapped:false})); const a=Math.random()*6.28, r=Math.random()*0.15; c.position.set(Math.cos(a)*r,0.8+Math.random()*0.02,0.05+Math.sin(a)*r); g.add(c); }
  const fire=new THREE.PointLight('#ff8a3a',1.4,3.5,2); fire.position.set(0,1.05,0.15); g.add(fire); STATIONS.forgeLight=fire;
  const hood=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.6,0.55,4,1,true),std('#2a2826',0.6,0.6)); hood.material.side=THREE.DoubleSide; hood.position.set(0,1.75,-0.05); hood.rotation.y=Math.PI/4; g.add(hood);
  const chim=cyl(0.11,0.11,1.3,std('#2a2826',0.6,0.6)); chim.position.set(0,2.65,-0.05); g.add(chim);
  const bel=box(0.35,0.08,0.55,std('#5a3a24',0.8)); bel.position.set(0.85,0.55,0.15); bel.rotation.z=0.25; g.add(bel);
  STATIONS.forge={g,at:new V3(11.4,0.8,-1.7),stand:new V3(11.4,0,-0.6)}; }
{ const g=new THREE.Group(); g.position.set(12.55,0,-0.55); g.rotation.y=-0.5; ws.add(g);
  const stump=cyl(0.26,0.3,0.55,std('#6d5136',0.85),18); stump.position.y=0.275; g.add(stump);
  const an=std('#2b2d30',0.35,0.9);
  const waist=box(0.16,0.14,0.13,an); waist.position.y=0.63; g.add(waist);
  const foot=box(0.3,0.06,0.22,an); foot.position.y=0.58; g.add(foot);
  const face=box(0.36,0.1,0.13,an); face.position.set(-0.03,0.75,0); g.add(face);
  const horn=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.24,16),an); horn.rotation.z=Math.PI/2; horn.position.set(0.26,0.76,0); horn.castShadow=true; g.add(horn);
  const heel=box(0.1,0.07,0.1,an); heel.position.set(-0.25,0.77,0); g.add(heel);
  const hammer=cyl(0.012,0.012,0.36,oak); hammer.rotation.z=Math.PI/2; hammer.position.set(0.0,0.82,0.12); g.add(hammer); const hh=box(0.05,0.1,0.045,an); hh.position.set(-0.17,0.82,0.12); g.add(hh);
  STATIONS.anvil={g,turn:null,at:new V3(12.55,0.82,-0.55),stand:new V3(12.9,0,0.2)}; }
{ const tub=cyl(0.3,0.27,0.62,std('#5b4a36',0.85),24); tub.position.set(13.35,0.31,-1.75); ws.add(tub);
  [0.12,0.5].forEach(y=>{ const band=cyl(0.305,0.305,0.03,std('#3a3633',0.5,0.7),24); band.position.set(13.35,y,-1.75); ws.add(band); });
  const water=new THREE.Mesh(new THREE.CircleGeometry(0.27,24),new THREE.MeshStandardMaterial({color:'#1d2a2e',roughness:0.05,metalness:0.2})); water.rotation.x=-Math.PI/2; water.position.set(13.35,0.58,-1.75); ws.add(water);
  const rack=box(0.9,0.05,0.06,oakD); rack.position.set(12.6,1.55,-2.36); ws.add(rack);
  for(let i=0;i<5;i++){ const t=box(0.016,0.55,0.016,std('#2b2d30',0.4,0.9)); t.position.set(12.25+i*0.17,1.3,-2.33); t.rotation.z=(i%2?0.06:-0.06); ws.add(t); } }
// the kiln: a front-loading brick kiln with a steel door and a peep hole
{ const g=new THREE.Group(); g.position.set(15.9,0,-1.65); g.rotation.y=-0.3; ws.add(g);
  const body=box(1.1,1.35,1.0,brick); body.position.y=0.675; g.add(body);
  const door=box(0.8,0.95,0.06,std('#3c3e40',0.5,0.6)); door.position.set(0,0.72,0.53); g.add(door);
  const peep=new THREE.Mesh(new THREE.CircleGeometry(0.03,12),new THREE.MeshBasicMaterial({color:'#ff9a40',toneMapped:false})); peep.position.set(0.25,0.9,0.565); g.add(peep);
  const flue=cyl(0.08,0.08,1.2,std('#3c3e40',0.5,0.6)); flue.position.set(-0.3,1.95,-0.2); g.add(flue);
  STATIONS.kiln={g,at:new V3(15.9,0.8,-1.65),stand:new V3(15.3,0,-0.6)}; }

const rug=new THREE.Mesh(new THREE.CircleGeometry(1.25,56),std('#77584b',1)); rug.rotation.x=-Math.PI/2; rug.position.set(-0.05,0.004,0); rug.receiveShadow=true; scene.add(rug);
// lights
scene.add(new THREE.HemisphereLight('#f3ede4','#4a3b2e',0.55));
const sun=new THREE.DirectionalLight('#e3ebff',1.7); sun.position.set(-6,4.2,-0.4); sun.target.position.set(0,1,-0.2);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-3.5,right:3.5,top:3,bottom:-2,near:1,far:14});
sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.02; scene.add(sun); scene.add(sun.target);
const fill=new THREE.PointLight('#ffd6ad',0.42,9); fill.position.set(2,2.6,1.8); scene.add(fill);

// easel
const wood=std('#7a5434',0.7);
const easel=new THREE.Group(); easel.position.set(0,0,-0.4); scene.add(easel);
const front=new THREE.Group(); front.rotation.x=-0.1; easel.add(front);
[-1,1].forEach(s=>{ const leg=box(0.045,2.0,0.035,wood); leg.position.set(0.4*s,1.0,0); leg.rotation.z=-0.05*s; front.add(leg); });
const mast=box(0.05,2.15,0.04,wood); mast.position.set(0,1.075,-0.03); front.add(mast);
const ledge=box(0.9,0.03,0.09,wood); ledge.position.set(0,0.9,0.04); front.add(ledge);
const lip=box(0.9,0.04,0.012,wood); lip.position.set(0,0.925,0.085); front.add(lip);
const clamp3=box(0.12,0.05,0.07,wood); front.add(clamp3);
// the legs, mast and clamp sit almost in the canvas plane; with low window light their shadows would slide across the picture
[mast,clamp3].forEach(o=>o.castShadow=false); front.children.forEach(o=>{ if(o!==ledge&&o!==lip) o.castShadow=false; });
const rear=box(0.04,1.99,0.035,wood); rear.rotation.x=0.306; rear.position.set(0,0.95,-0.55); easel.add(rear);
const supportGroup=new THREE.Group(); front.add(supportGroup);
/* the loom: a second station by the right wall, turned so the window light rakes across the cloth and shows its texture. Its front frame holds the work exactly
   as the easel does, so the painter, tools and views can move between the two stations unchanged. */
const LOOM_T={x:2.45,z:1.1,ry:-0.6}, Y_AXIS=new V3(0,1,0);
const loom=new THREE.Group(); loom.position.set(LOOM_T.x,0,LOOM_T.z); loom.rotation.y=LOOM_T.ry; scene.add(loom);
const loomFront=new THREE.Group(); loomFront.position.set(0,0,-0.4); loomFront.rotation.x=-0.1; loom.add(loomFront);
{ const lw=std('#8a6440',0.62), dark=std('#5a3f28',0.6);
  [-1,1].forEach(sg=>{ const up=box(0.06,2.02,0.06,lw); up.position.set(0.5*sg,1.01,-0.03); loomFront.add(up); });
  const beamT=cyl(0.045,0.045,1.08,lw,24); beamT.rotation.z=Math.PI/2; beamT.position.set(0,1.86,0.0); loomFront.add(beamT);
  const beamB=cyl(0.05,0.05,1.08,lw,24); beamB.rotation.z=Math.PI/2; beamB.position.set(0,0.86,0.0); loomFront.add(beamB);
  const capT=box(1.1,0.05,0.07,dark); capT.position.set(0,2.0,-0.03); loomFront.add(capT);
  const hb=cyl(0.014,0.014,1.04,dark,12); hb.rotation.z=Math.PI/2; hb.position.set(0,1.74,0.11); loomFront.add(hb);
  [-1,1].forEach(sg=>{ const br=box(0.025,0.025,0.12,dark); br.position.set(0.5*sg,1.74,0.05); loomFront.add(br); });
  const shed=cyl(0.012,0.012,1.0,lw,10); shed.rotation.z=Math.PI/2; shed.position.set(0,1.78,-0.035); loomFront.add(shed);
  [-1,1].forEach(sg=>{ const ft=box(0.07,0.06,0.8,lw); ft.position.set(0.5*sg,0.03,-0.3); loom.add(ft);
    const brace=box(0.04,1.75,0.04,lw); brace.rotation.x=0.33; brace.position.set(0.5*sg,0.86,-0.72); loom.add(brace); });
  const rail=box(1.04,0.04,0.04,lw); rail.position.set(0,0.3,-0.68); loom.add(rail);
}
// the yarn wall: a dyer's palette on cones, colour wheel across the top three shelves, naturals on the bottom; and
// hanks of variegated and marled yarn hanging from a rail above. Unlit by the room's tone curve, so they read as dyed.
const YARN_RACK=['#f2e23a','#f6b40e','#f4a81c','#f2781e','#f06a50','#e0301e','#c41e3a','#a8123a','#5e1622','#d9607a',
  '#e83a9a','#c8187a','#5a1e4a','#6a2a9a','#b498d8','#7ab8e8','#4a6a9a','#1e48b8','#1e2a6e','#141e40',
  '#18a8b8','#0e6e74','#2fa88a','#148a5a','#1e4a36','#5e7a2a','#6b6a24','#a8c81e','#c9961a','#a84a1e',
  '#f7f5ef','#efe6d2','#d8c9a8','#b39a74','#8f8c86','#7a5a3e','#5a3a22','#4a3829','#3a3836','#151413'];
const yarnMat=c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(0.86),roughness:0.95,toneMapped:false});
const yarnRack=new THREE.Group(); yarnRack.position.set(-1.05,0,-0.38); yarnRack.rotation.y=0.45; loom.add(yarnRack);
{ const rw=std('#6b4d36',0.6); [-1,1].forEach(sg=>{ const side=box(0.025,1.3,0.28,rw); side.position.set(0.39*sg,0.65,0); yarnRack.add(side); });
  const back=box(0.8,1.3,0.015,rw); back.position.set(0,0.65,-0.135); yarnRack.add(back);
  [0.06,0.45,0.85,1.25].forEach(y=>{ const sh=box(0.78,0.022,0.27,rw); sh.position.set(0,y,0); yarnRack.add(sh); });
  const ROWY=[1.262,0.862,0.462,0.072];   // top row first, naturals on the bottom shelf
  YARN_RACK.forEach((c,i)=>{ const row=Math.floor(i/10), col=i%10; const cone=shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.031,0.12,18),yarnMat(c)));
    cone.position.set(-0.33+col*0.073,ROWY[row]+0.06+0.012,0.02+(col%2)*0.035); yarnRack.add(cone);
    const core=cyl(0.005,0.011,0.14,std('#d8c7a4',0.7),8); core.position.copy(cone.position); core.position.y+=0.012; yarnRack.add(core); });
  // the hank rail: two posts up from the sides, a dowel across, and twisted hanks hanging from it
  [-1,1].forEach(sg=>{ const post=box(0.025,0.62,0.025,rw); post.position.set(0.39*sg,1.6,-0.1); yarnRack.add(post); });
  const dowel=cyl(0.01,0.01,0.82,rw,10); dowel.rotation.z=Math.PI/2; dowel.position.set(0,1.88,-0.1); yarnRack.add(dowel);
  const HANKS=[['#1e48b8','#18a8b8','#2fa88a','#a8c81e','#e8c41a'],['#c8187a','#6a2a9a','#a8123a','#f2781e'],['#1e2a6e','#f7f5ef'],['#5a1e4a','#d9607a','#b498d8'],['#b8322a','#d8c9a8']];
  HANKS.forEach((cs,i)=>{ const c=mkCanvas(64,256), x=c.getContext('2d'), marl=cs.length===2;
    for(let y=0;y<256;y+=marl?6:20){ x.fillStyle=cs[(y/(marl?6:20)|0)%cs.length]; marl?(x.save(),x.translate(0,y),x.transform(1,0.5,0,1,0,0),x.fillRect(-64,0,192,3),x.restore()):x.fillRect(0,y,64,20); }
    if(marl){ x.globalCompositeOperation='destination-over'; x.fillStyle=cs[0]; x.fillRect(0,0,64,256); }
    const t=canvasTex(c,1,1); const hk=shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.05,0.022,10,28),new THREE.MeshStandardMaterial({map:t,roughness:0.95,toneMapped:false})));
    hk.scale.set(0.55,2.7,0.9); hk.rotation.set(0,Math.PI/2+0.35*(i%2?1:-1),0.06*(i-2)); hk.position.set(-0.3+i*0.15,1.88-0.135,-0.1); yarnRack.add(hk); /* hung over the dowel, seen nearly edge-on, as a long twisted loop */ }); }
const basket=new THREE.Group(); basket.position.set(-0.72,0,0.42); loom.add(basket);
{ const bk=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.16,0.2,28,1,true),new THREE.MeshStandardMaterial({color:'#9c7a4a',roughness:0.95,side:THREE.DoubleSide}))); bk.position.y=0.1; basket.add(bk);
  const bot=cyl(0.16,0.16,0.01,std('#8a6a3e',0.95),24); bot.position.y=0.005; basket.add(bot);
  ['#c41e3a','#f4a81c','#1e48b8','#148a5a','#e83a9a','#efe6d2','#18a8b8'].forEach((c,i)=>{ const b=shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.055,16,12),yarnMat(c))); const a=i*0.9; b.position.set(Math.cos(a)*0.09*(i?1:0),0.12+(i%3)*0.035,Math.sin(a)*0.09*(i?1:0)); basket.add(b); }); }
const painterRig=new THREE.Group(); scene.add(painterRig);
let station='easel';
let paintMesh=null, paintTex=null, bumpTex=null, planeW=0.61, planeH=0.76;

let envTex=null;
function getEnv(){ if(envTex) return envTex; const c=mkCanvas(512,256), x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'#f1ece4'); g.addColorStop(0.46,'#cdc3b4'); g.addColorStop(0.5,'#7b5c40'); g.addColorStop(1,'#4c3727'); x.fillStyle=g; x.fillRect(0,0,512,256);
  x.fillStyle='#ffffff'; x.fillRect(0,52,34,62); x.fillRect(478,52,34,62); x.fillStyle='#dfe9ff'; x.fillRect(4,58,26,50); x.fillRect(482,58,26,50);
  x.fillStyle='rgba(255,226,180,0.85)'; x.beginPath(); x.ellipse(300,40,40,14,0,0,Math.PI*2); x.fill();
  const t=new THREE.CanvasTexture(c); t.mapping=THREE.EquirectangularReflectionMapping; t.encoding=THREE.sRGBEncoding;
  const pm=new THREE.PMREMGenerator(renderer); envTex=pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return envTex; }
let specTex=null, supportMat=null;
const isMetal=w=>!!w && (w.medium==='leaf'||w.medium==='kintsugi'||(Array.isArray(w.media)&&w.media.some(m=>m==='leaf'||m==='kintsugi')));
function attachSpec(eng){ if(!eng||!eng.spec||specTex||!supportMat) return; // metal: each part has its own shine, and gold, silver and mirror reflect the room
  specTex=new THREE.CanvasTexture(eng.spec); const mat=supportMat; mat.metalnessMap=specTex; mat.roughnessMap=specTex; mat.metalness=1; mat.roughness=1; mat.envMap=getEnv(); mat.envMapIntensity=1.0; if(eng.groundName!=='warp') mat.bumpScale=Math.min(mat.bumpScale,0.012); mat.needsUpdate=true; }
let warpTexC=null;
function warpTexture(){ if(warpTexC) return warpTexC; const c=mkCanvas(64,64), x=c.getContext('2d'); x.clearRect(0,0,64,64);
  for(let i=0;i<8;i++){ const cx=i*8+4, g=x.createLinearGradient(cx-2,0,cx+2,0); g.addColorStop(0,'#8a8072'); g.addColorStop(0.5,'#efe6d4'); g.addColorStop(1,'#9c9182'); x.fillStyle=g; x.fillRect(cx-1.7,0,3.4,64); }
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; warpTexC=t; return t; }
function buildSupport(eng){
  while(supportGroup.children.length){ const c=supportGroup.children.pop(); c.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); }
  if(paintTex) paintTex.dispose(); if(bumpTex) bumpTex.dispose(); if(specTex){ specTex.dispose(); specTex=null; }
  const L=0.76; planeW=L*eng.uw/1000; planeH=L*eng.uh/1000;
  const paper=['coldpress','hotpress','toned','bluegrey','sand','black','bristol','newsprint'].includes(eng.groundName);
  const baseY=0.915;
  paintTex=new THREE.CanvasTexture(eng.paint); paintTex.encoding=THREE.sRGBEncoding; paintTex.anisotropy=maxAniso;
  bumpTex=new THREE.CanvasTexture(eng.height);
  const mat=new THREE.MeshStandardMaterial({map:paintTex,bumpMap:bumpTex,bumpScale:paper?0.006:0.022,roughness:paper?0.92:0.62});
  supportMat=mat; if(eng.spec){ attachSpec(eng); if(eng.groundName==='mortar') mat.bumpScale=0.03; }
  const weaving=eng.groundName==='warp';
  let z0=0.02;
  if(weaving){
    mat.side=THREE.DoubleSide; mat.bumpScale=0.05;
    paintMesh=new THREE.Mesh(new THREE.PlaneGeometry(planeW,planeH),mat); paintMesh.position.set(0,baseY+planeH/2,0.0); paintMesh.receiveShadow=true; supportGroup.add(paintMesh);
    const top=baseY+planeH, wt=warpTexture(), ends=Math.round(planeW/0.00456/8);
    [[top,1.82],[0.88,baseY]].forEach(([y0,y1])=>{ if(y1<=y0) return; const tx=wt.clone(); tx.needsUpdate=true; tx.repeat.set(ends,Math.max(1,(y1-y0)/0.05)); const tm=new THREE.MeshStandardMaterial({map:tx,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,roughness:0.9});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(planeW,y1-y0),tm); m.position.set(0,(y0+y1)/2,-0.002); supportGroup.add(m); });
  } else if(paper){
    const bw=planeW+0.08, bh=planeH+0.08;
    const board=box(bw,bh,0.012,std('#8a6a4a',0.75)); board.position.set(0,baseY+bh/2,0.02); supportGroup.add(board);
    z0=0.0275;
    paintMesh=new THREE.Mesh(new THREE.PlaneGeometry(planeW,planeH),mat); paintMesh.position.set(0,baseY+bh/2,z0); paintMesh.receiveShadow=true; supportGroup.add(paintMesh);
    const tape=std('#e8dfc6',0.9);
    [[0,planeH/2,planeW+0.02,0.03],[0,-planeH/2,planeW+0.02,0.03],[planeW/2,0,0.03,planeH+0.02],[-planeW/2,0,0.03,planeH+0.02]].forEach(([x,y,w,h])=>{ const t=new THREE.Mesh(new THREE.PlaneGeometry(w,h),tape); t.position.set(x,baseY+bh/2+y,z0+0.0008); t.receiveShadow=true; supportGroup.add(t); });
    clamp3.position.set(0,baseY+bh+0.025,0.01);
  } else {
    const st=box(planeW,planeH,eng.wood?0.03:0.022,std(eng.wood?'#9a7650':'#ddd3c0',eng.wood?0.7:0.95)); st.position.set(0,baseY+planeH/2,0.02); supportGroup.add(st);
    paintMesh=new THREE.Mesh(new THREE.PlaneGeometry(planeW,planeH),mat); paintMesh.position.set(0,baseY+planeH/2,eng.wood?0.0365:0.0315); paintMesh.receiveShadow=true; supportGroup.add(paintMesh);
    clamp3.position.set(0,baseY+planeH+0.025,0.01);
  }
  if(overlayTex) overlayTex.dispose(); overlayC=mkCanvas(Math.round(eng.pw/2),Math.round(eng.ph/2)); overlayTex=new THREE.CanvasTexture(overlayC); overlayTex.encoding=THREE.sRGBEncoding;
  overlayMesh=new THREE.Mesh(new THREE.PlaneGeometry(planeW,planeH),new THREE.MeshBasicMaterial({map:overlayTex,transparent:true,depthWrite:false}));
  overlayMesh.position.copy(paintMesh.position); overlayMesh.position.z+=0.0009; supportGroup.add(overlayMesh);
  maskDisp=null;
  scene.updateMatrixWorld(true);
  surfNormal(canvasSurf(),canvasNormal);
}
let overlayC=null, overlayTex=null, overlayMesh=null, maskDisp=null, maskTint=null, overlayDirty=false;
const canvasNormal=new V3(0,Math.sin(0.1),Math.cos(0.1)).normalize();
function canvasPoint(u,v,lift,out){ return surfPoint(canvasSurf(),u,v,lift,out); }
function canvasSurf(){ return {key:'canvas',eng:P.eng,mesh:paintMesh,w:planeW,h:planeH}; }
const _q=new THREE.Quaternion();
function surfNormal(sf,out){ sf.mesh.getWorldQuaternion(_q); return (out||new V3()).set(0,0,1).applyQuaternion(_q); }
function surfPoint(sf,u,v,lift,out){ // surface units -> world
  const eng=sf.eng; const X=(u/eng.uw-0.5)*sf.w, Y=(0.5-v/eng.uh)*sf.h;
  out=out||new V3(); out.set(X,Y,0.002); sf.mesh.localToWorld(out); if(lift) out.addScaledVector(surfNormal(sf),lift); return out;
}
function canvasCenter(){ const v=new V3(); paintMesh.getWorldPosition(v); return v; }

// work table with jars and a brush tin
const tableWood=std('#5b4330',0.65);
/* ---------- a typewriter on a typing table at the easel, shown for typed works ---------- */
const typeDesk=new THREE.Group(); typeDesk.position.set(-0.1,0,0.02); typeDesk.visible=false; scene.add(typeDesk);
{ const top=box(0.58,0.03,0.36,std('#6b4d36',0.6)); top.position.y=0.625; typeDesk.add(top);
  [[-0.26,-0.15],[0.26,-0.15],[-0.26,0.15],[0.26,0.15]].forEach(([x,z])=>{ const l=box(0.03,0.61,0.03,std('#6b4d36',0.6)); l.position.set(x,0.305,z); typeDesk.add(l); }); }
const typewriter=new THREE.Group(); typewriter.position.set(0,0.64,0); typeDesk.add(typewriter);
const twBody=std('#2f3b37',0.35,0.15), twChrome=std('#c9ccd0',0.25,0.85), twKey=std('#efe8d8',0.5), twBlack=std('#1b1b1d',0.6);
{ const b=box(0.36,0.065,0.25,twBody); b.position.set(0,0.033,0); typewriter.add(b);
  const cowl=box(0.32,0.045,0.11,twBody); cowl.position.set(0,0.085,-0.055); typewriter.add(cowl);
  const front=box(0.34,0.02,0.05,twBody); front.position.set(0,0.07,0.09); front.rotation.x=0.35; typewriter.add(front);
  const sb=box(0.16,0.008,0.016,twKey); sb.position.set(0,0.052,0.117); typewriter.add(sb); }
const TYPE_ROWS=[["1234567890-=","!@#$%^&*()_+"],["qwertyuiop[]","QWERTYUIOP{}"],["asdfghjkl;'",'ASDFGHJKL:"'],["zxcvbnm,./","ZXCVBNM<>?"]];
const KEY_STEP=0.023;
function keyLocal(r,col){ const n=TYPE_ROWS[r][0].length; return new V3((col-(n-1)/2)*KEY_STEP+r*0.006,0.098-r*0.011,0.014+r*0.024); }
TYPE_ROWS.forEach((row,r)=>{ for(let col=0;col<row[0].length;col++){ const k=cyl(0.0085,0.0085,0.005,twKey,14); const stem=cyl(0.0014,0.0014,0.03,twChrome,6); const v=keyLocal(r,col); k.position.copy(v); stem.position.set(v.x,v.y-0.017,v.z); typewriter.add(k,stem); } });
const carriage=new THREE.Group(); carriage.position.set(0,0.125,-0.085); typewriter.add(carriage);
{ const platen=cyl(0.022,0.022,0.4,twBlack,20); platen.rotation.z=Math.PI/2; carriage.add(platen);
  [-0.21,0.21].forEach(x=>{ const kn=cyl(0.02,0.02,0.02,twBlack,16); kn.rotation.z=Math.PI/2; kn.position.x=x; carriage.add(kn); });
  const rail=box(0.44,0.012,0.03,twChrome); rail.position.set(0,-0.018,0.012); carriage.add(rail);
  const bail=cyl(0.003,0.003,0.36,twChrome,8); bail.rotation.z=Math.PI/2; bail.position.set(0,0.012,0.028); carriage.add(bail);
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.14),std('#f6f3ec',0.95)); sheet.position.set(0,0.085,-0.012); sheet.rotation.x=-0.22; carriage.add(sheet);
  const lever=box(0.006,0.006,0.09,twChrome); lever.position.set(-0.235,0.01,0.05); lever.rotation.y=-0.3; carriage.add(lever); }
// ribbon: two spools and the ribbon between them, upper half black, lower half the second colour
const ribbonTop=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.005,0.002),std('#1d1b1e',0.8)), ribbonLow=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.005,0.002),std('#b5291f',0.8));
ribbonTop.position.set(0,0.122,-0.012); ribbonLow.position.set(0,0.117,-0.012); typewriter.add(ribbonTop,ribbonLow);
[-0.11,0.11].forEach(x=>{ const sp=cyl(0.026,0.026,0.012,twBlack,18); sp.position.set(x,0.112,-0.04); typewriter.add(sp); const hub=cyl(0.008,0.008,0.014,twChrome,10); hub.position.set(x,0.113,-0.04); typewriter.add(hub); });
const selector=new THREE.Group(); selector.position.set(0.155,0.075,0.085); typewriter.add(selector);
{ const s=box(0.008,0.026,0.008,twChrome); s.position.y=0.013; selector.add(s); const t=box(0.016,0.006,0.012,std('#b5291f',0.5)); t.position.y=0.026; selector.add(t); }
const TYPE={ribbon:{upper:'#1d1b1e',lower:null},half:'upper',hand:'R',home:null};
function setRibbon(r){ TYPE.ribbon={upper:(r&&r.upper)||'#1d1b1e',lower:(r&&r.lower)||null};
  ribbonTop.material.color.set(TYPE.ribbon.upper).convertSRGBToLinear(); ribbonLow.material.color.set(TYPE.ribbon.lower||TYPE.ribbon.upper).convertSRGBToLinear();
  selector.children[1].material.color.set(TYPE.ribbon.lower||'#555').convertSRGBToLinear(); selector.visible=!!TYPE.ribbon.lower; TYPE.half='upper'; selector.rotation.x=0; }
function keyFor(c){ if(c===' ') return {v:new V3(0,0.056,0.117),hand:Math.random()<0.5?'L':'R'};
  for(let r=0;r<TYPE_ROWS.length;r++) for(const half of TYPE_ROWS[r]){ const col=half.indexOf(c); if(col>=0){ const n=half.length; return {v:keyLocal(r,col),hand:col<n/2?'L':'R'}; } }
  return {v:keyLocal(1,11),hand:'R'}; }
function keyWorld(c){ const k=keyFor(c); typewriter.updateWorldMatrix(true,false); return {v:typewriter.localToWorld(k.v.clone()),hand:k.hand}; }
const table=new THREE.Group(); table.position.set(1.35,0,-0.2); scene.add(table);
const top=box(1.2,0.045,0.65,tableWood); top.position.y=0.76; table.add(top);
[[-0.55,-0.28],[0.55,-0.28],[-0.55,0.28],[0.55,0.28]].forEach(([x,z])=>{ const l=box(0.05,0.74,0.05,tableWood); l.position.set(x,0.37,z); table.add(l); });
const glassMat=new THREE.MeshStandardMaterial({color:'#dfe7ea',transparent:true,opacity:0.3,roughness:0.08});
['#f4f1ea','#f2b705','#c79a3b','#c8261d','#8e1b2c','#2a3f9e','#2d7fb8','#0f5c4d','#8a4524','#1f1c1a'].forEach((hex,i)=>{
  const g=new THREE.Group(); g.position.set(-0.47+(i%5)*0.105,0.7825,-0.2+((i/5)|0)*0.12);
  const gl=cyl(0.034,0.034,0.075,glassMat); gl.position.y=0.0375; gl.castShadow=false;
  const fm=cyl(0.031,0.031,0.05,std(hex,0.35)); fm.position.y=0.026; g.add(gl,fm); table.add(g); });
const tin=cyl(0.05,0.046,0.13,std('#9aa1a6',0.35,0.8)); tin.position.set(0.42,0.847,-0.18); table.add(tin);
['#a3261d','#1d1d1d','#c49a6c','#a3261d','#1d1d1d','#3b5b8c','#c49a6c'].forEach((c,i)=>{ const b=new THREE.Group();
  const h=cyl(0.006,0.004,0.3,std(c,0.4)); h.position.y=0.15; const f=cyl(0.0065,0.0065,0.04,std('#c8c8c8',0.25,0.9)); f.position.y=0.32;
  const tp=new THREE.Mesh(new THREE.ConeGeometry(0.007,0.035,10),std(i%3===0?'#3a2a20':'#d9c4a0',0.9)); tp.position.y=0.357;
  b.add(h,f,tp); b.position.set(0.42+R(-0.02,0.02),0.79,-0.18+R(-0.02,0.02)); b.rotation.set(R(-0.25,0.25),0,R(-0.25,0.25)); table.add(b); });
// sticks of pastel and charcoal in a tray
const trayB=box(0.26,0.015,0.12,std('#3b2f27',0.8)); trayB.position.set(0.15,0.79,0.15); table.add(trayB);
['#f2e6cc','#d9603b','#3d6fb0','#7f9a4a','#e0b04a','#6b3b5a','#1a1817','#1a1817'].forEach((c,i)=>{ const s=box(0.012,0.012,0.07,std(c,0.95)); s.position.set(0.05+i*0.028,0.803,0.15); s.rotation.y=R(-0.15,0.15); table.add(s); });
// placeholder art on the back wall until real finished work replaces it
