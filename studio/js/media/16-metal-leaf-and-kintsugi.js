/* ---------- metal leaf and kintsugi ----------
   leaf:      {m:'leaf', t:'size', p, s}          brush on size (the glue); leaf only sticks where size is
              {m:'leaf', t:'lay', c:metal, p:[closed area], q?:square size, ang?}  lay leaf, square by square, over the area
              {m:'leaf', t:'burnish', p, s}       rub with an agate: smoother, brighter metal
   kintsugi:  {m:'kintsugi', t:'crack', p, shift?:[dx,dy]}   break along a line; the far side settles a little out of true
              {m:'kintsugi', t:'chip', p:[closed area], c?:body colour}  a piece missing, showing the body
              {m:'kintsugi', t:'lacquer', p, s}   urushi: a dark red-black line that rejoins the break
              {m:'kintsugi', t:'gold', c?:metal, p, s?}  gold powder dusted into the wet lacquer (an area if s is omitted)
              {m:'kintsugi', t:'polish', p, s}    polishing the gold
   Metal is drawn into the paint and into a shine map (blue = metal, green = roughness) so it reflects the room. */
const METAL={gold:{c:[212,172,62],hi:[255,236,160],lo:[128,92,30],rough:0.3},
  silver:{c:[196,198,198],hi:[250,250,246],lo:[110,112,118],rough:0.32},
  copper:{c:[196,108,62],hi:[250,186,140],lo:[110,52,28],rough:0.34},
  whitegold:{c:[222,210,160],hi:[255,250,214],lo:[140,128,88],rough:0.3}};
Engine.METAL=METAL;
function metalOf(c){ if(METAL[c]) return METAL[c]; const rgb=hexRgb(c||'#d4ac3e'); return {c:rgb,hi:rgb.map(v=>Math.min(255,v+60)),lo:rgb.map(v=>v*0.55),rough:0.3}; }
Engine.prototype._prepMetal=function(s,idx){
  this._ensureSpec();
  if(s.m==='leaf' && !this.sizeC){ this.sizeC=this.cc(this.pw,this.ph); this.szctx=this.sizeC.getContext('2d'); }
  const S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+29))>>>0), t=s.t||DEFAULT_TOOL[s.m];
  const P=s.p||[], pts=[]; for(let i=0;i+1<P.length;i+=2) pts.push([P[i]*S,P[i+1]*S]); if(!pts.length) pts.push([0,0]); if(pts.length===1) pts.push([pts[0][0]+0.6,pts[0][1]+0.4]);
  const area=(t==='lay'||t==='chip'||t==='reflect'||(t==='gold'&&s.s==null));
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of pts){ x0=Math.min(x0,q[0]); y0=Math.min(y0,q[1]); x1=Math.max(x1,q[0]); y1=Math.max(y1,q[1]); }
  const st={s,m:s.m,t,fam:'metal',rng,r:Math.max(0.6,(s.s||4)*S),a:s.a==null?1:clamp(s.a,0,1),rgb:hexRgb(s.c&&!METAL[s.c]?s.c:'#d4ac3e'),M:metalOf(s.c),pts,area,box:[x0,y0,x1,y1],k:0,done:false};
  if(area){
    // an area: the hand moves over it row by row (and for leaf, square by square)
    const q=(s.q||(t==='lay'?78:40))*S, ang=(s.ang||0)*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang), cx=(x0+x1)/2, cy=(y0+y1)/2, R=Math.hypot(x1-x0,y1-y0)/2+q;
    const cells=[];
    // physics 5: a sheet also sticks where the glued shape only passes under it (a thin strip between a sheet's corners)
    const edgePts=[]; for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L/(q/4))); for(let k=0;k<n;k++) edgePts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]); }
    const edgeHits=(sx,sy)=>edgePts.some(([x,y])=>{ const dx=x-sx, dy=y-sy, u=dx*ca+dy*sa, w=-dx*sa+dy*ca; return u>=0&&u<=q&&w>=0&&w<=q; });
    for(let v=-R,row=0;v<=R;v+=q,row++){ const us=[]; for(let u=-R;u<=R;u+=q) us.push(u); if(row%2) us.reverse();
      for(const u of us){ const sx=cx+u*ca-v*sa, sy=cy+u*sa+v*ca; const c=[[sx,sy],[sx+q*ca,sy+q*sa],[sx+q*ca-q*sa,sy+q*sa+q*ca],[sx-q*sa,sy+q*ca]];
        const mx=(c[0][0]+c[2][0])/2, my=(c[0][1]+c[2][1])/2; if(this._inPoly(pts,mx,my)||c.some(([a,b])=>this._inPoly(pts,a,b))||(this.v5&&edgeHits(sx,sy))) cells.push({c,mx,my,seed:Math.floor(rng()*1e9)}); } }
    st.cells=cells; st.q=q;
    st.samples=cells.length?cells.map((c,i)=>({x:c.mx,y:c.my,d:i*q,p:1,th:0})):[{x:cx,y:cy,d:0,p:1,th:0},{x:cx+1,y:cy,d:1,p:1,th:0}];
  } else {
    const sm=catmull(pts,false), samples=[]; let acc=0, prev=sm[0]; samples.push({x:prev[0],y:prev[1],d:0,p:1,th:0});
    for(let i=1;i<sm.length;i++){ const q=sm[i], dx=q[0]-prev[0], dy=q[1]-prev[1], L=Math.hypot(dx,dy); if(L<1e-6) continue; const n=Math.ceil(L);
      for(let j=1;j<=n;j++){ acc+=L/n; samples.push({x:prev[0]+dx*j/n,y:prev[1]+dy*j/n,d:acc,p:1,th:Math.atan2(dy,dx)}); } prev=q; }
    if(samples.length<2) samples.push({x:samples[0].x+0.7,y:samples[0].y+0.3,d:1,p:1,th:0});
    const n=samples.length, along=(A,def)=>(i=>{ if(!A||!A.length) return def; const u=i/(n-1)*(A.length-1), a=Math.floor(u), f=u-a; return lerp(A[a],A[Math.min(A.length-1,a+1)],f); });
    const fw=along(s.w,1), fl=along(s.lt,null), fs=along(s.sp,0), fd=along(s.ls,0);
    samples.forEach((q,i)=>{ q.p=fw(i); q.lt=fl(i); q.sp=fs(i); q.ls=fd(i); });
    st.lit=!!(s.lt&&s.lt.length);
    st.samples=samples;
  }
  st.n=st.samples.length; st.len=Math.max(1,st.samples[st.n-1].d);
  if(t==='lay') st.len=Math.max(st.len,(st.cells.length||1)*40*S);
  return st;
};
Engine.prototype._inPoly=function(P,x,y){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i],b=P[j]; if(((a[1]>y)!==(b[1]>y)) && (x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) c=!c; } return c; };
Engine.prototype._polyPath=function(c,P){ c.beginPath(); c.moveTo(P[0][0],P[0][1]); for(let i=1;i<P.length;i++) c.lineTo(P[i][0],P[i][1]); c.closePath(); };
/* paint metal into the picture and the shine map, through a mask already drawn as the current path/clip */
Engine.prototype._metalSpec=function(fill,rough,metal){ const sp=this.spctx; sp.save(); sp.fillStyle='rgb(0,'+Math.round(clamp(rough,0,1)*255)+','+Math.round(clamp(metal,0,1)*255)+')'; fill(sp); sp.restore(); };
Engine.prototype._draw_metal=function(st,f0,f1){
  const fn=this['_metal_'+st.t]; if(fn) fn.call(this,st,f0,f1);
};
Engine.prototype._pathRange=function(st,f0,f1){ const n=st.n, i0=Math.max(0,Math.floor(f0*(n-1))-1), i1=f1>=1?n-1:Math.floor(f1*(n-1)); return [i0,i1]; };
/* one path per short run, so translucent strokes never double up where segments meet; round ends only at the stroke's own ends */
Engine.prototype._strokeRange=function(c,st,i0,i1,w,round){ const S=st.samples, n=st.n; c.lineJoin='round';
  for(let j=i0;j<i1;j+=12){ const k=Math.min(i1,j+12); let pp=0; for(let i=j;i<=k;i++) pp+=S[i].p; pp/=(k-j+1);
    c.lineCap=(round||j===0||k>=n-1)?'round':'butt'; c.lineWidth=Math.max(0.6,w*pp); c.beginPath(); c.moveTo(S[j].x,S[j].y); for(let i=j+1;i<=k;i++) c.lineTo(S[i].x,S[i].y); c.stroke(); } };
Engine.prototype._metal_size=function(st,f0,f1){ const [i0,i1]=this._pathRange(st,f0,f1); if(i1<=i0) return;
  const z=this.szctx; z.strokeStyle='#000'; z.globalAlpha=1; this._strokeRange(z,st,i0,i1,st.r*2,true);
  const c=this.ctx; c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=0.16*st.a; c.strokeStyle='#d9c27a'; this._strokeRange(c,st,i0,i1,st.r*2); c.restore();
  this._metalSpec(sp=>{ sp.strokeStyle=sp.fillStyle; this._strokeRange(sp,st,i0,i1,st.r*2,true); },0.35,0); };
Engine.prototype._leafSquare=function(st,cell){
  const M=st.M, r=mulberry32(cell.seed), c=this.ctx, tmp=this.tmctx, W=this.pw, H=this.ph, C=cell.c;
  let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9; for(const [a,b] of C){ bx0=Math.min(bx0,a); by0=Math.min(by0,b); bx1=Math.max(bx1,a); by1=Math.max(by1,b); }
  const pad=6, X=Math.max(0,Math.floor(bx0-pad)), Y=Math.max(0,Math.floor(by0-pad)), X1=Math.min(W,Math.ceil(bx1+pad)), Y1=Math.min(H,Math.ceil(by1+pad)), w=X1-X, h=Y1-Y; if(w<=0||h<=0) return;
  // the sheet: a square of leaf, slightly askew, crinkled, with small tears where it didn't take
  const jit=()=>(r()-0.5)*st.q*0.04, Q=C.map(([a,b])=>[a+jit(),b+jit()]);
  tmp.save(); tmp.clearRect(X,Y,w,h); tmp.globalCompositeOperation='source-over';
  const g=tmp.createLinearGradient(Q[0][0],Q[0][1],Q[2][0],Q[2][1]); const k=0.9+r()*0.2;
  g.addColorStop(0,rgbCss(M.hi.map(v=>clamp(v*k,0,255)))); g.addColorStop(0.45+r()*0.2,rgbCss(M.c.map(v=>clamp(v*k,0,255)))); g.addColorStop(1,rgbCss(M.lo.map(v=>clamp(v*(0.9+r()*0.2),0,255))));
  tmp.fillStyle=g; this._polyPath(tmp,Q); tmp.fill();
  tmp.strokeStyle=rgbCss(M.lo); tmp.globalAlpha=0.35; tmp.lineWidth=Math.max(0.6,0.7*this.S);
  for(let i=0;i<5;i++){ tmp.beginPath(); let x=bx0+r()*(bx1-bx0), y=by0+r()*(by1-by0); tmp.moveTo(x,y); for(let j=0;j<4;j++){ x+=(r()-0.5)*st.q*0.35; y+=(r()-0.5)*st.q*0.35; tmp.lineTo(x,y); } tmp.stroke(); }   // crinkles
  tmp.globalAlpha=0.5; tmp.strokeStyle=rgbCss(M.hi); tmp.lineWidth=Math.max(0.6,0.9*this.S); this._polyPath(tmp,Q); tmp.stroke();   // the overlap where squares meet
  tmp.globalAlpha=1; tmp.globalCompositeOperation='destination-out';
  const holes=Math.floor(r()*r()*5); for(let i=0;i<holes;i++){ const hx=bx0+r()*(bx1-bx0), hy=by0+r()*(by1-by0), hr=(1+r()*4)*this.S; tmp.beginPath(); for(let j=0;j<7;j++){ const a=j/7*Math.PI*2, rr=hr*(0.5+r()); j?tmp.lineTo(hx+Math.cos(a)*rr,hy+Math.sin(a)*rr):tmp.moveTo(hx+Math.cos(a)*rr,hy+Math.sin(a)*rr); } tmp.fill(); }
  // it only sticks inside the area and where there is size
  tmp.globalCompositeOperation='destination-in'; this._polyPath(tmp,st.pts); tmp.fill();
  if(this.sizeC) tmp.drawImage(this.sizeC,X,Y,w,h,X,Y,w,h);
  tmp.restore();
  c.save(); c.globalAlpha=st.a; c.drawImage(this.tileMask,X,Y,w,h,X,Y,w,h); c.restore();
  // shine: metal where the leaf took
  const sp=this.spctx; sp.save(); sp.globalCompositeOperation='source-over';
  const m=this.cc(w,h), mx=m.getContext('2d'); mx.fillStyle='rgb(0,'+Math.round((M.rough+(r()-0.5)*0.08)*255)+',255)'; mx.fillRect(0,0,w,h); mx.globalCompositeOperation='destination-in'; mx.drawImage(this.tileMask,X,Y,w,h,0,0,w,h);
  sp.drawImage(m,X,Y); sp.restore();
  const hc=this.hctx; hc.save(); hc.setTransform(0.5,0,0,0.5,0,0); hc.globalAlpha=0.12; hc.drawImage(m,X,Y); hc.restore();
};
Engine.prototype._metal_lay=function(st,f0,f1){ const n=st.cells.length, upto=f1>=1?n:Math.floor(f1*n+1e-6); while(st.k<upto) this._leafSquare(st,st.cells[st.k++]); };
Engine.prototype._metal_burnish=function(st,f0,f1){ const [i0,i1]=this._pathRange(st,f0,f1); if(i1<=i0) return;
  const c=this.ctx; c.save(); c.globalCompositeOperation='screen'; c.globalAlpha=0.07*st.a; c.strokeStyle='#fff4d0'; this._strokeRange(c,st,i0,i1,st.r*2); c.restore();
  // only where there is already metal: lower its roughness
  const sp=this.spctx; sp.save(); sp.globalCompositeOperation='multiply'; sp.strokeStyle='rgb(255,110,255)'; this._strokeRange(sp,st,i0,i1,st.r*2); sp.restore(); };
Engine.prototype._metal_polish=Engine.prototype._metal_burnish;
/* reflect: {m:'leaf', t:'reflect', p:[closed area], ang?:direction of the light's sweep in degrees, env?:[[pos 0-1, brightness 0-1], ...], k?:crinkle 0-1}
   Polished metal shows what it faces, not a colour of its own. Over whatever leaf lies in the area, this bakes in the room's
   reflection: bright streaks where the surface mirrors a window, deep olive-brown where it mirrors the dark, broken by the
   crinkles of the leaf. Only metal is touched (read from the shine map). */
Engine.prototype._metal_reflect=function(st,f0,f1){ if(f1<1||st.done) return; st.done=true;
  const s=st.s, M=st.M, [bx0,by0,bx1,by1]=st.box, X=Math.max(0,Math.floor(bx0-2)), Y=Math.max(0,Math.floor(by0-2)), W=Math.min(this.pw,Math.ceil(bx1+2))-X, H=Math.min(this.ph,Math.ceil(by1+2))-Y; if(W<=0||H<=0||!this.spec) return;
  const env=(s.env&&s.env.length>1?s.env:[[0,0.35],[0.18,0.9],[0.24,0.25],[0.5,0.55],[0.62,1],[0.66,0.4],[0.85,0.15],[1,0.5]]).slice().sort((a,b)=>a[0]-b[0]);
  const envAt=u=>{ if(u<=env[0][0]) return env[0][1]; for(let i=1;i<env.length;i++){ if(u<=env[i][0]){ const a=env[i-1], b=env[i], t=(u-a[0])/((b[0]-a[0])||1); const e=t*t*(3-2*t); return lerp(a[1],b[1],e); } } return env[env.length-1][1]; };
  const stops=[[0,[46,30,10]],[0.3,[118,82,26]],[0.55,M.c],[0.8,M.hi],[0.94,[255,234,168]],[1,[255,246,212]]];
  const tone=t=>{ t=clamp(t,0,1); for(let i=1;i<stops.length;i++){ if(t<=stops[i][0]){ const a=stops[i-1], b=stops[i], f=(t-a[0])/(b[0]-a[0]); return a[1].map((v,k)=>lerp(v,b[1][k],f)); } } return stops[stops.length-1][1]; };
  const ang=(s.ang==null?0:s.ang)*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang);
  let umin=1e9,umax=-1e9; for(const [x,y] of [[bx0,by0],[bx1,by0],[bx1,by1],[bx0,by1]]){ const u=x*ca+y*sa; umin=Math.min(umin,u); umax=Math.max(umax,u); }
  const rng=st.rng, kz=s.k==null?0.6:clamp(s.k,0,1), k=Math.max(0.6,this.S/1.28);
  const n1=octave(rng,W,H,4*k), n2=octave(rng,W,H,1.6*k), n3=octave(rng,W,H,1.0*k);
  const c=this.ctx, img=c.getImageData(X,Y,W,H), d=img.data, sp=this.spctx.getImageData(X,Y,W,H).data;
  const mk=this.cc(W,H), mx=mk.getContext('2d'); mx.fillStyle='#fff'; mx.beginPath(); st.pts.forEach((q,i)=>i?mx.lineTo(q[0]-X,q[1]-Y):mx.moveTo(q[0]-X,q[1]-Y)); mx.closePath(); mx.fill(); const md=mx.getImageData(0,0,W,H).data;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x, j=i*4; if(md[j+3]<128 || sp[j+2]<128) continue;
    const u=((X+x)*ca+(Y+y)*sa-umin)/((umax-umin)||1);
    // the leaf's crinkles tilt the surface a little, so the reflection breaks up: small sideways shifts in where it looks
    const crink=(n1[i]-0.5)*0.07*kz+(n2[i]-0.5)*0.03*kz;
    const lumOld=(d[j]*0.3+d[j+1]*0.59+d[j+2]*0.11)/255;
    let t=envAt(clamp(u+crink,0,1))+(n3[i]-0.5)*0.12*kz+(lumOld-0.6)*0.25;
    const rgb=tone(t); d[j]=rgb[0]; d[j+1]=rgb[1]; d[j+2]=rgb[2]; }
  c.putImageData(img,X,Y); };
// kintsugi
/* draw a run-by-run line whose width, colour and sideways offset vary along it */
Engine.prototype._runs=function(c,st,i0,i1,wf,cf,af,of){ const S=st.samples, n=st.n; c.lineJoin='round';
  for(let j=i0;j<i1;j+=5){ const k=Math.min(i1,j+5), m=(j+k)>>1; const w=wf(m); if(w<=0.05) continue; const o=of?of(m):0;
    c.lineCap=(j===0||k>=n-1)?'round':'butt'; c.lineWidth=Math.max(0.5,w); c.strokeStyle=rgbCss(cf(m)); c.globalAlpha=clamp(af(m),0,1); c.beginPath();
    for(let i=j;i<=k;i++){ const q=S[i], th=q.th||0, nx=-Math.sin(th), ny=Math.cos(th); i===j?c.moveTo(q.x+nx*o,q.y+ny*o):c.lineTo(q.x+nx*o,q.y+ny*o); } c.stroke(); }
  c.globalAlpha=1; };
/* gold seam with real luster: per point, lt = how much light that bit of surface gets, sp = specular, ls = which side of the line faces the light */
Engine.prototype._goldLit=function(st,i0,i1,w){
  // a raised bead of gold, drawn as dense round dabs so it is one continuous form (no joins):
  // a dark cast edge on the side away from the light, a dark-to-mid body, a lit face, a bright edge, and a hot specular line
  const M=st.M, S=st.samples, c=this.ctx, mixc=(a,b,t)=>a.map((v,k)=>lerp(v,b[k],clamp(t,0,1)));
  const deep=[78,52,14], shade=[150,104,30];
  const off=(q,k)=>{ const th=q.th||0; return [-Math.sin(th)*k,Math.cos(th)*k]; };
  const layer=(rf,of,cf,af)=>{ for(let i=i0;i<=i1;i++){ const q=S[i], R=w*q.p*rf/2; if(R<0.25) continue; const o=off(q,of(q)*w*q.p); c.globalAlpha=clamp(af(q),0,1); c.fillStyle=rgbCss(cf(q)); c.beginPath(); c.arc(q.x+o[0],q.y+o[1],R,0,Math.PI*2); c.fill(); } };
  c.save();
  layer(1.25,q=>-q.ls*0.18,()=>[24,18,14],()=>0.45*st.a);                                   // the shadow the raised line casts
  layer(1.0,()=>0,q=>mixc(deep,shade,q.lt),()=>st.a);                                       // body: dark where it turns away
  layer(0.72,q=>q.ls*0.1,q=>mixc(shade,M.c,0.2+0.95*q.lt),()=>st.a);                        // the lit face
  layer(0.38,q=>q.ls*0.22,q=>mixc(M.c,M.hi,0.25+0.85*q.lt),q=>0.25+0.75*q.lt);              // bright edge toward the light
  layer(0.16,q=>q.ls*0.26,()=>[255,253,240],q=>clamp(Math.pow(q.sp,1.2)*1.4,0,1));          // the specular line
  const r=st.rng; for(let i=i0;i<=i1;i+=4){ const q=S[i]; if(q.sp>0.5 && r()<q.sp*0.6){ const o=off(q,q.ls*0.25*w*q.p); c.globalAlpha=0.95; c.fillStyle='#ffffff'; c.beginPath(); c.arc(q.x+o[0],q.y+o[1],0.8*this.S*(0.7+q.sp),0,Math.PI*2); c.fill(); } }   // glints
  c.restore();
  this._metalSpec(sp=>{ sp.strokeStyle=sp.fillStyle; this._strokeRange(sp,st,i0,i1,w,true); },M.rough-0.08,1);
  const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#fff'; h.globalAlpha=0.6; this._strokeRange(h,st,i0,i1,w,true); h.restore(); };
/* flush gold: polished level with the glaze, as finished kintsugi is. No bead and no cast shadow: across its width the
   gold is flat, so it takes one colour at each point, set by how that bit of the surface meets the light, and it mirrors
   the light as a whole wherever the surface faces both light and eye. Edges are crisp, with a hair of dark lacquer showing. */
Engine.prototype._goldFlush=function(st,i0,i1,w){
  const M=st.M, S=st.samples, mixc=(a,b,t)=>a.map((v,k)=>lerp(v,b[k],clamp(t,0,1)));
  const dull=[128,92,30];
  if(!st.fl){ // the picture under this seam is kept, and the seam is built on two layers of its own, so its pieces never overlap
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9, rm=0; for(const q of S){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); rm=Math.max(rm,q.p); }
    const pad=Math.ceil(w*rm)+3, X=Math.max(0,Math.floor(x0-pad)), Y=Math.max(0,Math.floor(y0-pad)), W=Math.min(this.pw,Math.ceil(x1+pad))-X, H=Math.min(this.ph,Math.ceil(y1+pad))-Y;
    const mk=()=>{ const cv=this.cc(Math.max(1,W),Math.max(1,H)); return cv; };
    const base=mk(); base.getContext('2d').drawImage(this.paint,X,Y,W,H,0,0,W,H);
    st.fl={X,Y,W,H,base,edge:mk(),gold:mk(),flash:mk()}; }
  const F=st.fl, X=F.X, Y=F.Y;
  const dab=(cv,rf,cf,af)=>{ const g=cv.getContext('2d'); for(let i=i0;i<=i1;i++){ const q=S[i], R=w*q.p*rf/2; if(R<0.2) continue; const a=af(q); if(a<=0.01) continue; g.globalAlpha=clamp(a,0,1); g.fillStyle=rgbCss(cf(q)); g.beginPath(); g.arc(q.x-X,q.y-Y,R,0,Math.PI*2); g.fill(); } };
  dab(F.edge,1.14,()=>[44,16,12],()=>0.9);                                                           // the lacquer's hairline
  dab(F.gold,1.0,q=>{ const base=mixc(dull,M.c,0.3+0.95*q.lt); return mixc(base,M.hi,0.15+q.sp*0.85); },()=>1);   // flat gold, bright where lit
  dab(F.flash,0.9,()=>[255,251,232],q=>clamp((q.sp-0.2)*1.4,0,0.9));                               // the mirror flash
  const g=F.gold.getContext('2d'), r=st.rng; g.globalAlpha=0.3; g.globalCompositeOperation='source-atop';
  for(let i=i0;i<=i1;i+=2){ const q=S[i], R=w*q.p*0.45; g.fillStyle=r()<0.5?rgbCss(M.hi):rgbCss(M.lo); g.fillRect(q.x-X+(r()-0.5)*2*R,q.y-Y+(r()-0.5)*2*R,0.7*this.S,0.7*this.S); }   // the powder's grain
  g.globalCompositeOperation='source-over'; g.globalAlpha=1;
  // composite this chunk's area: what was under it, then the hairline, the gold and the flash
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let i=Math.max(0,i0-2);i<=i1;i++){ const q=S[i]; x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); }
  const pad=Math.ceil(w*1.5)+3, ax=Math.max(X,Math.floor(x0-pad)), ay=Math.max(Y,Math.floor(y0-pad)), bx=Math.min(X+F.W,Math.ceil(x1+pad)), by=Math.min(Y+F.H,Math.ceil(y1+pad)), cw=bx-ax, ch=by-ay;
  if(cw>0&&ch>0){ const c=this.ctx; c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over';
    for(const cv of [F.base,F.edge,F.gold]) c.drawImage(cv,ax-X,ay-Y,cw,ch,ax,ay,cw,ch);
    c.globalAlpha=st.a; c.drawImage(F.flash,ax-X,ay-Y,cw,ch,ax,ay,cw,ch); c.restore(); }
  this._metalSpec(sp=>{ sp.strokeStyle=sp.fillStyle; this._strokeRange(sp,st,i0,i1,w,true); },M.rough-0.14,1);
  const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#fff'; h.globalAlpha=0.06; this._strokeRange(h,st,i0,i1,w,true); h.restore(); };
Engine.prototype._metal_crack=function(st,f0,f1){ const [i0,i1]=this._pathRange(st,f0,f1);
  const c=this.ctx, S=this.S;
  if(i1>i0){ c.save(); c.strokeStyle='#1a120e'; c.globalAlpha=0.85; this._strokeRange(c,st,i0,i1,0.9*S); c.restore(); }
  if(f1>=1 && !st.shifted){ st.shifted=true;
    const sh=(st.s.shift||[1.6,1.2]).map(v=>v*S), sm=st.samples, a=sm[0], b=sm[sm.length-1], dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, F=6000;
    // the far side of the break: the path, extended past the edges, closed off on its left
    const poly=[[a.x-dx/L*F,a.y-dy/L*F]].concat(sm.map(q=>[q.x,q.y])).concat([[b.x+dx/L*F,b.y+dy/L*F],[b.x+dx/L*F+nx*F,b.y+dy/L*F+ny*F],[a.x-dx/L*F+nx*F,a.y-dy/L*F+ny*F]]);
    const cp=this.cc(this.pw,this.ph), cx=cp.getContext('2d'); cx.drawImage(this.paint,0,0);
    c.save(); this._polyPath(c,poly); c.clip(); c.drawImage(cp,sh[0],sh[1]); c.restore();
    const sp=this.cc(this.pw,this.ph), sx=sp.getContext('2d'); sx.drawImage(this.spec,0,0);
    const g=this.spctx; g.save(); this._polyPath(g,poly); g.clip(); g.drawImage(sp,sh[0],sh[1]); g.restore();
    c.save(); c.strokeStyle='#120c0a'; c.globalAlpha=0.95; this._strokeRange(c,st,0,st.n-1,1.4*S); c.restore();      // the open break
    const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#000'; h.globalAlpha=0.5; this._strokeRange(h,st,0,st.n-1,1.6*S); h.restore(); } };
Engine.prototype._metal_chip=function(st,f0,f1){ if(f1<1||st.done) return; st.done=true;
  const c=this.ctx, body=hexRgb(st.s.c||'#cfc3ad'); c.save(); this._polyPath(c,st.pts); c.clip();
  c.fillStyle=rgbCss(body); c.fillRect(st.box[0]-4,st.box[1]-4,st.box[2]-st.box[0]+8,st.box[3]-st.box[1]+8);
  const rr=st.rng; for(let i=0;i<(st.box[2]-st.box[0])*(st.box[3]-st.box[1])/(14*this.S*this.S);i++){ c.globalAlpha=0.25; c.fillStyle=rr()<0.5?'#b3a690':'#e6dccb'; c.fillRect(st.box[0]+rr()*(st.box[2]-st.box[0]),st.box[1]+rr()*(st.box[3]-st.box[1]),1.3*this.S,1.3*this.S); } c.restore();
  c.save(); c.strokeStyle='#5a4a3a'; c.globalAlpha=0.8; c.lineWidth=1.2*this.S; this._polyPath(c,st.pts); c.stroke(); c.restore();
  this._metalSpec(sp=>{ this._polyPath(sp,st.pts); sp.fill(); },0.85,0); };
Engine.prototype._metal_lacquer=function(st,f0,f1){ const [i0,i1]=this._pathRange(st,f0,f1); if(i1<=i0) return;
  const c=this.ctx; c.save(); c.strokeStyle=rgbCss(st.s.c?st.rgb:[58,20,16]); c.globalAlpha=0.96*st.a; this._strokeRange(c,st,i0,i1,st.r*2); c.restore();
  this._metalSpec(sp=>{ sp.strokeStyle=sp.fillStyle; this._strokeRange(sp,st,i0,i1,st.r*2); },0.22,0);
  const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#fff'; h.globalAlpha=0.35; this._strokeRange(h,st,i0,i1,st.r*2); h.restore(); };
Engine.prototype._metal_gold=function(st,f0,f1){
  const M=st.M, c=this.ctx, r=st.rng;
  if(st.area){ if(f1<1||st.done) return; st.done=true;   // makienaoshi: a missing piece filled with lacquer and gold
    c.save(); this._polyPath(c,st.pts); c.clip(); const [x0,y0,x1,y1]=st.box;
    let g;
    if(st.s.ga!=null){ // lit: a gradient across the piece in the direction of the light, with a hot band where it turns toward the eye
      const a=st.s.ga*Math.PI/180, cx=(x0+x1)/2, cy=(y0+y1)/2, R=Math.hypot(x1-x0,y1-y0)/2, L=clamp(st.s.lt==null?0.8:st.s.lt,0,1);
      g=c.createLinearGradient(cx-Math.cos(a)*R,cy-Math.sin(a)*R,cx+Math.cos(a)*R,cy+Math.sin(a)*R);
      g.addColorStop(0,rgbCss(M.lo.map(v=>v*0.65))); g.addColorStop(0.45,rgbCss(M.c.map((v,k)=>lerp(M.lo[k],v,L)))); g.addColorStop(0.68,rgbCss(M.hi)); g.addColorStop(0.74,'rgb(255,251,232)'); g.addColorStop(0.8,rgbCss(M.hi)); g.addColorStop(1,rgbCss(M.c));
    } else { g=c.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,rgbCss(M.hi)); g.addColorStop(0.5,rgbCss(M.c)); g.addColorStop(1,rgbCss(M.lo)); }
    c.fillStyle=g; c.fillRect(x0-2,y0-2,x1-x0+4,y1-y0+4);
    for(let i=0;i<(x1-x0)*(y1-y0)/(18*this.S*this.S);i++){ c.fillStyle=rgbCss(r()<0.5?M.hi:M.lo); c.globalAlpha=0.35; const px=x0+r()*(x1-x0), py=y0+r()*(y1-y0); c.fillRect(px,py,1.2*this.S,1.2*this.S); }
    c.restore(); this._metalSpec(sp=>{ this._polyPath(sp,st.pts); sp.fill(); },M.rough+0.1,1);
    const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.fillStyle='#fff'; h.globalAlpha=0.3; this._polyPath(h,st.pts); h.fill(); h.restore(); return; }
  const [i0,i1]=this._pathRange(st,f0,f1); if(i1<=i0) return;
  const S=st.samples, w=st.r*2;
  if(st.lit){ if(st.s.flush) this._goldFlush(st,i0,i1,w); else this._goldLit(st,i0,i1,w); return; }
  c.save(); c.globalAlpha=st.a; c.strokeStyle=rgbCss(M.c); this._strokeRange(c,st,i0,i1,w);
  c.strokeStyle=rgbCss(M.hi); c.globalAlpha=0.4*st.a; this._strokeRange(c,st,i0,i1,w*0.35);       // the raised middle of the line catches more light
  for(let i=i0;i<=i1;i+=2){ const q=S[i]; c.globalAlpha=0.5; c.fillStyle=rgbCss(r()<0.5?M.hi:M.lo); const a=r()*Math.PI*2, d=r()*w*0.45; c.fillRect(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,0.9*this.S,0.9*this.S); }   // powder
  c.restore();
  this._metalSpec(sp=>{ sp.strokeStyle=sp.fillStyle; this._strokeRange(sp,st,i0,i1,w); },M.rough+0.08,1);
  const h=this.hctx; h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#fff'; h.globalAlpha=0.45; this._strokeRange(h,st,i0,i1,w); h.restore(); };

