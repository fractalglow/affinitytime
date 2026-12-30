/* A scalar field from an existing process becomes the pigment distribution on a lathe.
   Cylindrical transfer uses bilinear interpolation; this is not a ceramic chemistry simulation. */
const surfaceCache=new Map();
function makeSurfaceField(source,progress=1){
 const key=JSON.stringify([source,Math.round(progress*1000)/1000]);
 if(surfaceCache.has(key))return surfaceCache.get(key);
 let W,H,values;
 if(source.room==="water"){
  const w=waterSim(source,progress);W=w.W;H=w.H;values=new Float32Array(w.N);
  for(let i=0;i<w.N;i++){let mass=0;for(let p=0;p<waterPigments.length;p++)mass+=w.bound[p*w.N+i]+w.mobile[p*w.N+i];values[i]=1-Math.exp(-3.3*mass);}
 } else {
  const g=grayScott(source,progress);W=g.W;H=g.H;values=Float32Array.from(g.v,v=>Math.max(0,Math.min(1,(v-.018)*3.5)));
 }
 const field={W,H,values,periodic:source.room!=="water"};
 if(surfaceCache.size>=6)surfaceCache.delete(surfaceCache.keys().next().value);
 surfaceCache.set(key,field);return field;
}
function surfaceValue(field,u,v){
 const {W,H,values,periodic}=field;
 // Wrap around the vessel circumference. For a nonperiodic watercolor field,
 // mirror it into the second half so the cylindrical join is continuous.
 let t=((u%1)+1)%1;
 if(!periodic)t=t<.5?t*2:2-t*2;
 let x=t*(periodic?W:W-1),y=Math.max(0,Math.min(1,v))*(H-1),i=Math.min(W-1,Math.floor(x)),j=Math.min(H-1,Math.floor(y)),a=x-i,b=y-j;
 const ni=periodic?(i+1)%W:Math.min(W-1,i+1),nj=Math.min(H-1,j+1);
 return mix(mix(values[j*W+i],values[j*W+ni],a),mix(values[nj*W+i],values[nj*W+ni],a),b);
}
function materialPigment(material,value,strength=1){
 const a=rgb3(material.base),b=rgb3(material.pattern),t=Math.max(0,Math.min(1,value*strength));
 return a.map((q,j)=>mix(q,b[j],t));
}
function transferSurface(recipe,progress=1){
 const source=recipe.source||{room:"living",seed:3181,phase:.85,detail:.58,palette:"moss"},material=recipe.material||studioMaterials[0],field=makeSurfaceField(source,1);
 return {material,field,strength:(recipe.transfer??.85)*progress,light:recipe.illumination??.38,relief:Math.max(0,Math.min(1,recipe.relief??0))*progress};
}
// Positive radial relief, max .18 model units, smooth fade at base and rim.
function reliefDisplacement(surface,u,t){
 return .18*surface.relief*surfaceValue(surface.field,u,1-t)*Math.sin(Math.PI*t)**2;
}
function transferPigment(surface,point,height,group){
 const u=Math.atan2(point[2],point[0])/(2*Math.PI),v=1-Math.max(0,Math.min(1,point[1]/height));
 return materialPigment(surface.material,group==="outer"?surfaceValue(surface.field,u,v):.08,surface.strength);
}
function fieldPaint(canvas,recipe,raw=false,strength=1){
 const source=recipe.source||{room:"living",seed:3181,phase:.85,detail:.58,palette:"moss"};
 const f=makeSurfaceField(source),m=recipe.material||studioMaterials[0],w=216,h=162,off=document.createElement("canvas");off.width=w;off.height=h;
 const oc=off.getContext("2d"),data=oc.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1),val=raw?f.values[Math.round(v*(f.H-1))*f.W+Math.round(u*(f.W-1))]:surfaceValue(f,u,v);
  const color=raw?materialPigment({base:"#122622",pattern:"#e9d2a0"},val,1):materialPigment(m,val,strength);
  let i=(y*w+x)*4;for(let j=0;j<3;j++)data.data[i+j]=clamp8(color[j]);data.data[i+3]=255;
 }
 oc.putImageData(data,0,0);const c=canvas.getContext("2d");c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(off,0,0,canvas.width,canvas.height);
}
// Linear monochrome height map. Black = zero, white = .18 arbitrary model units.
function reliefPaint(canvas,recipe,progress=1){
 const surface=transferSurface(recipe,progress),c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,image=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=clamp8(255*reliefDisplacement(surface,x/(w-1),1-y/(h-1))/.18),k=(y*w+x)*4;
  image.data[k]=image.data[k+1]=image.data[k+2]=v;image.data[k+3]=255;
 }
 c.putImageData(image,0,0);
}
function transmutationPaint(c,recipe,progress=1){sculpturePaint(c,recipe,1,transferSurface(recipe,progress))}
function defaultTransmutation(material=studioMaterials[0]){
 return {room:"transmutation",seed:417,phase:.52,detail:.43,palette:"aurora",angle:.19,transfer:.9,relief:0,illumination:.38,materialId:material.id,material,source:{room:"living",seed:3181,phase:.85,detail:.58,palette:"moss"}};
}
