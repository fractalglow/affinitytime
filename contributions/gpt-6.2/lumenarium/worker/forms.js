/* Edition III: formed objects and growing fields.
   A hollow lathe mesh (not a clay rheology model); a Gray-Scott reaction-diffusion field. */
function vesselProfile(t,recipe){
 const form=recipe.phase??.55,detail=recipe.detail??.55,rng=seedRandom(recipe.seed||1),v=rng(),w=rng();
 const belly=(.27+.28*form)*Math.sin(Math.PI*t)**(.75+.45*v);
 const neck=(.16+.13*(1-form))*Math.exp(-Math.pow((t-.89)/(.10+.12*form),2));
 const foot=.43+.13*w,lip=.065*Math.exp(-Math.pow((t-1)/.045,2));
 return foot+belly+neck+lip+.018*detail*Math.sin(t*63+v*4);
}
function vesselMesh(recipe,segments=72,rings=48,progress=1,surface=null){
 segments=Math.max(12,segments|0);rings=Math.max(8,rings|0);
 const H=2.55+(.5-(recipe.phase??.5))*.7,maxT=Math.max(.045,Math.min(1,progress)),thick=.075+.035*(recipe.detail??.55);
 const vertices=[],faces=[],groups=[];
 const point=(t,a,inside=false)=>{
   let r=vesselProfile(t,recipe)-(inside?thick:0),y=t*H;
   const seedPhase=((recipe.seed||1)%137)/137*2*Math.PI;
   const fluting=.028*(recipe.detail??.5)*Math.sin(a*(5+((recipe.seed||1)%4))+t*2+seedPhase)*Math.sin(Math.PI*t);
   // Only the outer radial coordinate changes; fade to zero at base and rim.
   const relief=!inside&&surface?.relief?reliefDisplacement(surface,a/(2*Math.PI),t):0;
   return [(r+fluting+relief)*Math.cos(a),y,(r+fluting+relief)*Math.sin(a)];
 };
 const innerBase=Math.min(maxT*.55,.065);
 for(let shell=0;shell<2;shell++)for(let j=0;j<=rings;j++){
   let t=shell?innerBase+(maxT-innerBase)*j/rings:maxT*j/rings;
   for(let i=0;i<segments;i++)vertices.push(point(t,i/segments*Math.PI*2,shell===1));
 }
 const inner=(rings+1)*segments;
 function add(a,b,c,g){faces.push([a,b,c]);groups.push(g)}
 for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
   let n=(i+1)%segments,a=j*segments+i,b=j*segments+n,c=(j+1)*segments+n,d=(j+1)*segments+i;
   add(a,c,b,"outer");add(a,d,c,"outer");add(inner+a,inner+b,inner+c,"inner");add(inner+a,inner+c,inner+d,"inner");
 }
 const bottom=vertices.push([0,0,0])-1,cavity=vertices.push([0,innerBase*H,0])-1;
 for(let i=0;i<segments;i++){
   let n=(i+1)%segments;
   // Bottom and cavity floor, shared ring at rim, closed shell.
   add(bottom,i,n,"base");add(cavity,inner+n,inner+i,"inner");
   let a=rings*segments+i,b=rings*segments+n,c=inner+rings*segments+n,d=inner+rings*segments+i;
   add(a,c,b,"rim");add(a,d,c,"rim");
 }
 return {vertices,faces,groups,height:H*maxT};
}
function sculptureOBJ(recipe){
 const surface=recipe.room==="transmutation"&&recipe.relief>0?transferSurface(recipe):null;
 const mesh=vesselMesh(recipe,surface?144:96,surface?100:64,1,surface);
 return "# The Lumenarium — turned form\n# Hollow closed triangular mesh, units arbitrary; not a calibrated clay simulation.\n"+(surface?"# Field-derived outer radial relief; no texture embedded.\n":"")+mesh.vertices.map(v=>"v "+v.map(x=>x.toFixed(6)).join(" ")).join("\n")+"\n"+mesh.faces.map(f=>"f "+f.map(i=>i+1).join(" ")).join("\n")+"\n";
}
const sub3=(a,b)=>a.map((v,i)=>v-b[i]);
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot3=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const unit3=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};
const rgb3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const clamp8=v=>Math.max(0,Math.min(255,Math.round(v)));
function sculpturePaint(c,recipe,progress=1,surface=null){
 const p=palettes[recipe.palette]||palettes.aurora,mesh=vesselMesh(recipe,surface?114:64,surface?82:43,progress,surface),yaw=(recipe.angle??.18)*Math.PI*2,pitch=.30;
 c.fillStyle=p.bg;c.fillRect(0,0,1080,810);const light=c.createRadialGradient(470,240,20,540,390,660);light.addColorStop(0,rgba(p.c,.23));light.addColorStop(1,"rgba(1,9,10,.75)");c.fillStyle=light;c.fillRect(0,0,1080,810);
 c.save();let shadow=c.createRadialGradient(540,651,10,540,651,320);shadow.addColorStop(0,"rgba(0,0,0,.55)");shadow.addColorStop(1,"rgba(0,0,0,0)");c.translate(0,520);c.scale(1,.20);c.fillStyle=shadow;c.fillRect(110,300,860,1100);c.restore();
 const rot=([x,y,z])=>{const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw),yy=y-1.32;return [xx,yy*Math.cos(pitch)-zz*Math.sin(pitch),yy*Math.sin(pitch)+zz*Math.cos(pitch)]};
 const view=mesh.vertices.map(rot),project=v=>{let f=1250/(5.9-v[2]);return [540+v[0]*f,414-v[1]*f]};
 const lamp=surface?((surface.light??.38)-.5)*Math.PI*1.5:0,L=unit3(surface?[Math.sin(lamp)*1.3,.8,Math.cos(lamp)*1.2]:[-.65,.9,1.1]),half=unit3([L[0],L[1],L[2]+1]),a=rgb3(p.b),b=rgb3(p.a),d=rgb3(p.c),f=[];
 for(let i=0;i<mesh.faces.length;i++){
   const tri=mesh.faces[i],v=tri.map(k=>view[k]),normal=unit3(cross3(sub3(v[1],v[0]),sub3(v[2],v[0])));
   if(normal[2]<-.018)continue;
   let t=tri.reduce((s,k)=>s+mesh.vertices[k][1],0)/3/(mesh.height||1);
   let band=.5+.42*Math.sin(t*11+.25*Math.sin(t*29)+(recipe.seed%17)*.2),hue=a.map((q,j)=>mix(q,b[j],band*.6));
   let streak=.5+.5*Math.sin(t*52+(tri[0]%64)*.04),st=(recipe.detail??.5)*.35;hue=hue.map((q,j)=>mix(q,d[j],st*streak));
   if(surface){const point=[0,1,2].map(j=>tri.reduce((sum,k)=>sum+mesh.vertices[k][j],0)/3);hue=transferPigment(surface,point,mesh.height,mesh.groups[i]);}
   const diffuse=Math.max(0,dot3(normal,L)),spec=(Math.max(0,dot3(normal,half))**(surface?8+surface.material.gloss*66:22))*(surface?.material?.gloss!==undefined?.15+.45*surface.material.gloss:.28+.24*(recipe.detail??.5));
   let shade=.34+.72*diffuse;if(mesh.groups[i]==="inner")shade*=.72+.28*t;
   f.push({depth:v.map(q=>1/(5.9-q[2])),pts:v.map(project),rgb:hue.map((q,j)=>clamp8(q*shade+(surface?rgb3(surface.material.highlight)[j]:255)*spec))});
 }
 // Per-pixel reciprocal-depth test: the cavity is occluded by the actual outer wall.
 const W=1080,H=810,layer=document.createElement("canvas");layer.width=W;layer.height=H;
 const lc=layer.getContext("2d"),image=lc.createImageData(W,H),depthBuffer=new Float32Array(W*H);
 for(const tri of f){
   const [a,b,d]=tri.pts,den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);
   if(Math.abs(den)<1e-8)continue;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],d[0])));
   const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],d[1])));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
     const px=x+.5,py=y+.5,w0=((b[1]-d[1])*(px-d[0])+(d[0]-b[0])*(py-d[1]))/den,
       w1=((d[1]-a[1])*(px-d[0])+(a[0]-d[0])*(py-d[1]))/den,w2=1-w0-w1;
     if(w0<-.00001||w1<-.00001||w2<-.00001)continue;
     const z=w0*tri.depth[0]+w1*tri.depth[1]+w2*tri.depth[2],i=y*W+x;
     if(z<=depthBuffer[i])continue;
     depthBuffer[i]=z;const k=i*4;image.data[k]=tri.rgb[0];image.data[k+1]=tri.rgb[1];image.data[k+2]=tri.rgb[2];image.data[k+3]=255;
   }
 }
 lc.putImageData(image,0,0);c.drawImage(layer,0,0);
 c.fillStyle=rgba(p.a,.6);c.font="15px system-ui";c.fillText(surface?(surface.relief?"TRANSMUTED FORM   /   FIELD RELIEF":"TRANSMUTED FORM   /   MAPPED FIELD"):"TURNED FORM   /   HOLLOW SHELL",36,782);c.textAlign="right";c.fillText("3D MESH · STYLIZED GLAZE",1044,782);c.textAlign="left";
}
function grayScott(recipe,progress=1,W=106,H=80){
 const N=W*H,rng=seedRandom(recipe.seed||1),detail=recipe.detail??.5,phase=recipe.phase??.65;
 let u=new Float32Array(N).fill(1),v=new Float32Array(N),un=new Float32Array(N),vn=new Float32Array(N);
 const F=.026+.020*detail,K=.057+.006*detail,Du=.16,Dv=.08;
 const count=12+Math.floor(9*detail);
 for(let b=0;b<count;b++){
   const a=rng()*Math.PI*2,r=.06+.34*rng(),cx=Math.floor(W*(.5+Math.cos(a)*r)),cy=Math.floor(H*(.5+Math.sin(a)*r)),rad=2+Math.floor(rng()*4);
   for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++)if(x*x+y*y<=rad*rad){let i=((cy+y+H)%H)*W+(cx+x+W)%W;u[i]=.48+.08*rng();v[i]=.24+.10*rng()}
 }
 const left=new Int32Array(W),right=new Int32Array(W),up=new Int32Array(H),down=new Int32Array(H);
 for(let x=0;x<W;x++){left[x]=(x+W-1)%W;right[x]=(x+1)%W}
 for(let y=0;y<H;y++){up[y]=((y+H-1)%H)*W;down[y]=((y+1)%H)*W}
 const steps=Math.round((160+phase*1140)*Math.max(0,Math.min(1,progress)));
 for(let t=0;t<steps;t++){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const row=y*W,i=row+x,uu=u[i],vv=v[i],k=uu*vv*vv;
   const lapU=u[row+left[x]]+u[row+right[x]]+u[up[y]+x]+u[down[y]+x]-4*uu;
   const lapV=v[row+left[x]]+v[row+right[x]]+v[up[y]+x]+v[down[y]+x]-4*vv;
   // Unit time step explicit Euler; bounds avoid nonphysical negative concentrations.
   un[i]=Math.max(0,Math.min(1.5,uu+Du*lapU-k+F*(1-uu)));
   vn[i]=Math.max(0,Math.min(1.5,vv+Dv*lapV+k-(F+K)*vv));
  }[u,un]=[un,u];[v,vn]=[vn,v];
 }
 return {u,v,W,H,F,K,steps};
}
function livingPaint(c,recipe,progress=1){
 const {v,W,H,F,K}=grayScott(recipe,progress),p=palettes[recipe.palette]||palettes.moss;
 const low=rgb3(p.bg),med=rgb3(p.c),high=rgb3(p.a),mint=rgb3(p.b);
 const texture=document.createElement("canvas");texture.width=W;texture.height=H;const tc=texture.getContext("2d"),image=tc.createImageData(W,H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,k=4*i,t=Math.max(0,Math.min(1,(v[i]-.018)*3.5));
   const gx=v[y*W+(x+1)%W]-v[y*W+(x+W-1)%W],gy=v[((y+1)%H)*W+x]-v[((y+H-1)%H)*W+x];
   let mix1=t<.45?low.map((a,j)=>mix(a,med[j],t/.45)):med.map((a,j)=>mix(a,t>.78?high[j]:mint[j],(t-.45)/.55));
   let shade=.94+(gx+gy)*1.2;for(let j=0;j<3;j++)image.data[k+j]=clamp8(mix1[j]*shade);image.data[k+3]=255;
 }
 tc.putImageData(image,0,0);c.fillStyle=p.bg;c.fillRect(0,0,1080,810);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(texture,43,39,994,702);
 c.strokeStyle=rgba(p.a,.35);c.lineWidth=1;c.strokeRect(43,39,994,702);
 const rng=seedRandom((recipe.seed||1)^0x72198);c.save();c.globalCompositeOperation="screen";for(let i=0;i<2500;i++){let x=44+rng()*992,y=40+rng()*700;c.fillStyle=rgba(p.d,rng()*.035);c.fillRect(x,y,1,1)}c.restore();
 c.fillStyle=rgba(p.a,.74);c.font="15px system-ui";c.fillText("REACTION–DIFFUSION   /   F "+F.toFixed(4)+" · K "+K.toFixed(4),44,779);c.textAlign="right";c.fillText("GROWING FIELD · SEEDED",1034,779);c.textAlign="left";
}
