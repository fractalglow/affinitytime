/* Lumenarium material instruments v2.
   The computational models are intentionally modest: material-like process, not measured calibration.
   Water: bounded finite-volume exchange, dissolved pigment mobility, evaporation and deposition,
   then RGB absorption through an approximate pigment layer on textured paper.
   Glass: 2D geometric rays; Snell's law, total internal reflection, Cauchy index.
*/
const waterPigments=[
  {name:"Ultramarine",swatch:"#263e8d",abs:[2.55,1.78,.31]},
  {name:"Burnt sienna",swatch:"#a74c31",abs:[.35,2.19,3.56]},
  {name:"Viridian",swatch:"#287863",abs:[2.6,.47,1.38]},
  {name:"Yellow ochre",swatch:"#db9a40",abs:[.28,.85,3.4]},
  {name:"Quinacridone rose",swatch:"#a8336c",abs:[.51,2.78,1.49]}
];
const waterColors={aurora:[0,2,4,3],moss:[2,3,1,0],ember:[1,4,3,0],moon:[0,4,2,1]};
function waterRecipeEvents(recipe){
  if(Array.isArray(recipe.dabs))return recipe.dabs;
  const rng=seedRandom(recipe.seed||1),pal=waterColors[recipe.palette]||waterColors.aurora;
  const wet=.24+.68*(recipe.phase??.55),density=.25+.75*(recipe.detail??.65),events=[];
  // An open flow that curves across the paper. Each actual deposit is discrete,
  // not a pre-rendered image; the seed controls the placements and color.
  const shift=(rng()-.5)*.22;
  for(let i=0;i<56;i++){
    const t=i/55,a=t*Math.PI*2;
    const x=.12+.76*t+(rng()-.5)*.10,y=.52+shift+.21*Math.sin(a*1.25-.9)+(rng()-.5)*.18;
    const pigment=pal[Math.min(3,Math.floor(t*4))];
    events.push({x:Math.max(.03,Math.min(.97,x)),y:Math.max(.03,Math.min(.97,y)),r:.035+.075*rng(),water:wet,load:(.35+.65*rng())*density,pigment,wait:i%9===8?8:1});
  }
  // A few independent smaller drops retain the edges of their own arrival.
  for(let i=0;i<12;i++){const t=rng();events.push({x:.15+.70*t,y:.44+shift+.27*Math.sin(t*7.85-.9)+(rng()-.5)*.3,r:.012+.023*rng(),water:.18+wet*.35,load:density*.65,pigment:pal[Math.floor(rng()*4)],wait:2})}
  return events;
}
function waterSim(recipe,progress=1,gridW=104,gridH=78){
 const W=gridW,H=gridH,N=W*H,P=waterPigments.length;
 const water=new Float32Array(N),mobile=new Float32Array(N*P),bound=new Float32Array(N*P),paper=new Float32Array(N),rng=seedRandom((recipe.seed||1)^0x5123ab);
 const events=waterRecipeEvents(recipe),limit=Math.ceil(events.length*Math.max(0,Math.min(1,progress)));
 let depositedMass=0;
 for(let i=0;i<N;i++)paper[i]=.82+.36*rng();
 function deposit(d){
   let x0=d.x*(W-1),y0=d.y*(H-1),rad=Math.max(1,d.r*W),ry=rad*H/W;
   let xmin=Math.max(0,Math.floor(x0-rad*1.5)),xmax=Math.min(W-1,Math.ceil(x0+rad*1.5));
   let ymin=Math.max(0,Math.floor(y0-ry*1.5)),ymax=Math.min(H-1,Math.ceil(y0+ry*1.5));
   for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
     let dist=((x-x0)/rad)**2+((y-y0)/ry)**2;if(dist>2.15)continue;
     let mask=Math.exp(-dist*2.4)*Math.max(0,1-dist/2.15),i=y*W+x;
     water[i]+=mask*d.water*1.1;
     let add=mask*d.load*.48,off=d.pigment*N+i;
     mobile[off]+=add;depositedMass+=add;
   }
 }
 function exchange(i,j){
   let f=(water[i]-water[j])*.08;
   // Conservative pairwise transport of water and dissolved pigment.
   if(f>0){let a=Math.min(.35,f/(water[i]+1e-7));water[i]-=f;water[j]+=f;for(let p=0;p<P;p++){let ii=p*N+i,jj=p*N+j,q=mobile[ii]*a;mobile[ii]-=q;mobile[jj]+=q}}
   else if(f<0){let q=-f,a=Math.min(.35,q/(water[j]+1e-7));water[j]-=q;water[i]+=q;for(let p=0;p<P;p++){let ii=p*N+i,jj=p*N+j,z=mobile[jj]*a;mobile[jj]-=z;mobile[ii]+=z}}
   let diff=.025*Math.min(1,Math.min(water[i],water[j])*2.5);
   if(diff>0)for(let p=0;p<P;p++){let ii=p*N+i,jj=p*N+j,q=(mobile[ii]-mobile[jj])*diff;mobile[ii]-=q;mobile[jj]+=q}
 }
 function step(parity){
   // Alternate traversal to reduce directional splitting bias.
   for(let k=0;k<N;k++){let i=parity?k:N-1-k;if(i%W<W-1)exchange(i,i+1);if(i<N-W)exchange(i,i+W)}
   for(let i=0;i<N;i++){
     water[i]*=.962;
     const fixation=Math.min(.28,.008+.13*Math.exp(-water[i]*5)*paper[i]);
     for(let p=0;p<P;p++){let j=p*N+i,q=mobile[j]*fixation;mobile[j]-=q;bound[j]+=q}
   }
 }
 let n=0;
 for(let k=0;k<limit;k++){deposit(events[k]);let steps=events[k].wait??2;for(let t=0;t<steps;t++)step(n++%2)}
 if(progress>=.999)for(let t=0;t<32;t++)step(n++%2);
 return {W,H,N,water,mobile,bound,paper,depositedMass,events:limit};
}
function renderWater(c,recipe,progress){
 const {W,H,N,water,mobile,bound,paper}=waterSim(recipe,progress),off=document.createElement("canvas");off.width=W;off.height=H;let cx=off.getContext("2d"),img=cx.createImageData(W,H);
 for(let i=0;i<N;i++){
  let abs=[0,0,0];for(let p=0;p<waterPigments.length;p++){let mass=bound[p*N+i]*1.12+mobile[p*N+i]*.85;for(let ch=0;ch<3;ch++)abs[ch]+=mass*waterPigments[p].abs[ch]*3.2*paper[i]}
  let base=[246,239,220];for(let ch=0;ch<3;ch++)img.data[i*4+ch]=Math.max(0,Math.min(255,Math.round(base[ch]*(.985+.08*(paper[i]-.95))*Math.exp(-abs[ch]))));img.data[i*4+3]=255;
 }
 cx.putImageData(img,0,0);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(off,0,0,1080,810);
 const rng=seedRandom((recipe.seed||1)^0x734a);
 c.save();c.globalCompositeOperation="multiply";
 for(let i=0;i<19000;i++){let x=rng()*1080,y=rng()*810;c.fillStyle="rgba(119,98,71,"+(rng()*.032)+")";c.fillRect(x,y,.6+rng()*2,1)}
 c.restore();
}
const glassVertices=[[460,205],[714,588],[240,588]];
const cross2=(a,b)=>a[0]*b[1]-a[1]*b[0];
const dot2=(a,b)=>a[0]*b[0]+a[1]*b[1];
const normal2=v=>{let n=Math.hypot(...v);return [v[0]/n,v[1]/n]};
function intersectPoly(o,d,vertices){
 let best=null;
 for(let i=0;i<vertices.length;i++){
   let p=vertices[i],q=vertices[(i+1)%vertices.length],s=[q[0]-p[0],q[1]-p[1]],a=[p[0]-o[0],p[1]-o[1]],den=cross2(d,s);
   if(Math.abs(den)<1e-8)continue;let t=cross2(a,s)/den,u=cross2(a,d)/den;
   if(t>1e-3&&u>=0&&u<=1&&(!best||t<best.t))best={t,p:[o[0]+d[0]*t,o[1]+d[1]*t],n:normal2([s[1],-s[0]])};
 }
 return best;
}
function refractRay(d,n,nFrom,nTo){
 let c=-dot2(d,n),eta=nFrom/nTo,k=1-eta*eta*(1-c*c);
 if(k<0)return {d:normal2([d[0]+2*c*n[0],d[1]+2*c*n[1]]),reflected:true};
 return {d:normal2([eta*d[0]+(eta*c-Math.sqrt(k))*n[0],eta*d[1]+(eta*c-Math.sqrt(k))*n[1]]),reflected:false};
}
function tracePrism(origin,dir,wavelength,verts=glassVertices){
 let o=origin,d=normal2(dir),segments=[],inside=false;
 // Approximate crown-glass Cauchy coefficients in micrometers.
 const mu=wavelength/1000,nGlass=1.5046+.0042/(mu*mu);
 for(let b=0;b<7;b++){
   const hit=intersectPoly(o,d,verts);if(!hit){segments.push({a:o,b:[o[0]+d[0]*1800,o[1]+d[1]*1800],inside});break}
   segments.push({a:o,b:hit.p,inside});
   let n=inside?[-hit.n[0],-hit.n[1]]:hit.n;
   let next=refractRay(d,n,inside?nGlass:1,inside?1:nGlass);
   if(!next.reflected)inside=!inside;
   d=next.d;o=[hit.p[0]+d[0]*.002,hit.p[1]+d[1]*.002];
 }
 return segments;
}
function spectrumColor(w){
 let r=0,g=0,b=0;
 if(w<440){r=(440-w)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=(510-w)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=(645-w)/65}else r=1;
 const f=w<420?.4+.6*(w-380)/40:w>700?.4+.6*(760-w)/60:1;
 return [r,g,b].map(v=>Math.round(255*Math.pow(Math.max(0,v*f),.8)));
}
function renderGlass(c,recipe,progress){
 const p=palettes[recipe.palette]||palettes.aurora,angle=((recipe.phase??.5)-.5)*.72,detail=recipe.detail??.68,rng=seedRandom(recipe.seed||1);
 c.fillStyle="#08181b";c.fillRect(0,0,1080,810);
 const halo=c.createRadialGradient(485,370,20,485,370,640);halo.addColorStop(0,rgba(p.c,.2));halo.addColorStop(1,"rgba(3,9,13,.9)");c.fillStyle=halo;c.fillRect(0,0,1080,810);
 // Instrument grid. The prism cross section is a real set of optical interfaces.
 for(let x=60;x<1080;x+=60)line(c,[[x,0],[x,810]],"rgba(155,201,191,.035)",.7);
 for(let y=60;y<810;y+=60)line(c,[[0,y],[1080,y]],"rgba(155,201,191,.035)",.7);
 c.save();c.beginPath();glassVertices.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();
 let grad=c.createLinearGradient(240,220,714,588);grad.addColorStop(0,"rgba(151,216,214,.18)");grad.addColorStop(.55,"rgba(69,140,165,.055)");grad.addColorStop(1,"rgba(206,236,228,.19)");c.fillStyle=grad;c.fill();c.strokeStyle="rgba(185,223,213,.8)";c.lineWidth=2;c.stroke();c.restore();
 const count=Math.round(18+35*detail),width=18+55*detail,max=Math.max(1,Math.ceil(count*progress)),seedOffset=(rng()-.5)*42;
 c.globalCompositeOperation="screen";
 for(let j=0;j<max;j++){const lambda=405+295*j/(count-1),col=spectrumColor(lambda);for(let k=0;k<3;k++){
   let origin=[-30,405+seedOffset+width*(k-1)/2],segments=tracePrism(origin,[Math.cos(angle),Math.sin(angle)],lambda);
   for(let m=0;m<segments.length;m++){let seg=segments[m],RGB=m===0?[211,225,209]:col;
     line(c,[seg.a,seg.b],"rgba("+RGB.join(",")+",.025)",10);
     line(c,[seg.a,seg.b],"rgba("+RGB.join(",")+",.16)",1.35);
   }
 }}
 c.globalCompositeOperation="source-over";
 for(let i=0;i<20;i++){let x=32+i*52;line(c,[[x,750],[x,758]],"rgba(159,190,173,.4)",.7)}
 c.fillStyle="rgba(204,223,215,.57)";c.font="15px system-ui";c.fillText("CROWN GLASS  /  405–700 nm",36,788);
 c.fillText("2D GEOMETRIC OPTICS",842,788);
}
