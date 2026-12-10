/* ================= 3D scene ================= */
const stage=$('stage');
if(typeof THREE==='undefined'){ stage.innerHTML='<div class="nogl">The 3D library could not load. Check your connection and reload the page.</div>'; return; }
let renderer;
try{ renderer=new THREE.WebGLRenderer({antialias:true}); }
catch(e){ stage.innerHTML='<div class="nogl">This browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.</div>'; return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// nothing that casts a shadow moves while you look around, so shadows are drawn when the room changes, not every frame
renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true; setInterval(()=>{ renderer.shadowMap.needsUpdate=true; },4000);
stage.appendChild(renderer.domElement);
const maxAniso=renderer.capabilities.getMaxAnisotropy();
const V3=THREE.Vector3;
const UP=new V3(0,1,0), _d=new V3();
const scene=new THREE.Scene(); scene.background=new THREE.Color('#2a2724');
const camera=new THREE.PerspectiveCamera(45,1,0.03,40);

const std=(color,rough=0.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
function shadowed(m){ m.castShadow=true; m.receiveShadow=true; return m; }
function box(w,h,d,mat){ return shadowed(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat)); }
function cyl(rt,rb,h,mat,seg=20){ return shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat)); }
function canvasTex(c,rx=1,ry=1){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso; if(rx!==1||ry!==1){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); } return t; }
const R=(a,b)=>a+Math.random()*(b-a);

// floor
const floorC=mkCanvas(512,512), fx=floorC.getContext('2d');
const tones=['#7b5a3e','#866444','#6f5038','#8d6b4a','#765539','#80603f','#6c4e36','#896747'];
for(let i=0;i<8;i++){ fx.fillStyle=tones[i]; fx.fillRect(i*64,0,64,512);
  for(let k=0;k<40;k++){ fx.strokeStyle='rgba(40,25,15,'+(Math.random()*0.12)+')'; fx.lineWidth=1; const gx=i*64+Math.random()*64; fx.beginPath(); fx.moveTo(gx,0); fx.bezierCurveTo(gx+R(-6,6),170,gx+R(-6,6),340,gx+R(-4,4),512); fx.stroke(); }
  fx.fillStyle='rgba(30,18,10,.55)'; fx.fillRect(i*64,0,2,512); fx.fillRect(i*64,Math.random()*512,64,2); }
const floor=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshStandardMaterial({map:canvasTex(floorC,8,8),roughness:0.7}));
floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
// walls
const wallC=mkCanvas(256,256), wx=wallC.getContext('2d'); wx.fillStyle='#5a544e'; wx.fillRect(0,0,256,256);   // a deep warm grey, as galleries paint the walls the work hangs on
for(let i=0;i<5000;i++){ wx.fillStyle=(Math.random()<0.5?'rgba(255,255,255,':'rgba(30,26,22,')+(Math.random()*0.04)+')'; wx.fillRect(Math.random()*256,Math.random()*256,2,2); }
const wallMat=new THREE.MeshStandardMaterial({map:canvasTex(wallC,4,2),roughness:0.95});
const addWall=(rotY,x,z)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(9,4),wallMat); m.rotation.y=rotY; m.position.set(x,2,z); m.receiveShadow=true; scene.add(m); };
addWall(0,0,-2.4); addWall(Math.PI/2,-3,0);
// the right wall faces the window, so it is painted a shade darker; it has a doorway to the workshop (built with the workshop below)
const trim=std('#36312c',0.6);
const bb1=box(9,0.12,0.03,trim); bb1.position.set(0,0.06,-2.385); scene.add(bb1);
const bb2=box(0.03,0.12,9,trim); bb2.position.set(-2.985,0.06,0); scene.add(bb2);
// north window
const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.9),new THREE.MeshBasicMaterial({color:'#eef3ff',toneMapped:false}));
glow.rotation.y=Math.PI/2; glow.position.set(-2.995,1.9,-0.6); scene.add(glow);
const frameMat=std('#f1ede6',0.5);
[[0,0.98,1.7,0.07],[0,-0.98,1.7,0.07],[0,0,0.05,1.9],[0.83,0,0.07,2.03],[-0.83,0,0.07,2.03],[0,0.32,1.6,0.04],[0,-0.32,1.6,0.04]].forEach(([dz,dy,w,h])=>{ const b=box(0.06,h,w,frameMat); b.position.set(-2.97,1.9+dy,-0.6+dz); b.castShadow=false; scene.add(b); }); // the glazing bars would throw their shadow straight across the canvas
const sill=box(0.18,0.04,1.8,frameMat); sill.position.set(-2.92,0.93,-0.6); sill.castShadow=false; scene.add(sill);
