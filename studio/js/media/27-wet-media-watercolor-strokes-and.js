/* ---------- wet media: watercolor strokes and washes, ink wash ---------- */
/* the outline of a stroke swept by a round brush: marching squares over the distance to the brush's path.
   Returns rings (outer edge and any enclosed holes), to be filled even-odd. */
Engine.prototype._sweptRings=function(st){
  const S=st.samples, n=st.n; let rMax=0; for(const q of S) rMax=Math.max(rMax,st.r*q.p);
  const cell=Math.max(1,rMax/7), [bx0,by0,bx1,by1]=st.box, ox=bx0-rMax-2*cell, oy=by0-rMax-2*cell;
  const gw=Math.ceil((bx1-bx0+2*rMax+4*cell)/cell)+1, gh=Math.ceil((by1-by0+2*rMax+4*cell)/cell)+1;
  const F=new Float32Array(gw*gh).fill(1e9), stride=Math.max(1,Math.floor(rMax/5));
  for(let i=0;i<n;i+=(i+stride<n||i===n-1)?stride:(n-1-i)){ const q=S[i], rr=st.r*q.p, R=rr+2*cell;
    const ia=Math.max(0,Math.floor((q.x-R-ox)/cell)), ib=Math.min(gw-1,Math.ceil((q.x+R-ox)/cell)), ja=Math.max(0,Math.floor((q.y-R-oy)/cell)), jb=Math.min(gh-1,Math.ceil((q.y+R-oy)/cell));
    for(let j=ja;j<=jb;j++) for(let ii=ia;ii<=ib;ii++){ const d=Math.hypot(ox+ii*cell-q.x,oy+j*cell-q.y)-rr, k=j*gw+ii; if(d<F[k]) F[k]=d; }
    if(i===n-1) break; }
  const segs=new Map(), key=(a,b)=>a<b?a+'|'+b:b+'|'+a, pt={};
  const E=(i,j,dir)=>{ // a point on a cell edge where the field crosses zero; dir 0 = horizontal edge to the right, 1 = vertical edge down
    const k=dir?((i)+'v'+(j)):((i)+'h'+(j)); if(pt[k]) return k;
    const a=F[j*gw+i], b=dir?F[(j+1)*gw+i]:F[j*gw+i+1], t=a/(a-b);
    pt[k]=dir?[ox+i*cell,oy+(j+t)*cell]:[ox+(i+t)*cell,oy+j*cell]; return k; };
  const links={}; const link=(a,b)=>{ (links[a]=links[a]||[]).push(b); (links[b]=links[b]||[]).push(a); };
  for(let j=0;j<gh-1;j++) for(let i=0;i<gw-1;i++){
    const v0=F[j*gw+i]<0, v1=F[j*gw+i+1]<0, v2=F[(j+1)*gw+i+1]<0, v3=F[(j+1)*gw+i]<0;
    const c=(v0?1:0)|(v1?2:0)|(v2?4:0)|(v3?8:0); if(c===0||c===15) continue;
    const T=()=>E(i,j,0), R=()=>E(i+1,j,1), B=()=>E(i,j+1,0), L=()=>E(i,j,1);
    switch(c){ case 1: case 14: link(L(),T()); break; case 2: case 13: link(T(),R()); break; case 3: case 12: link(L(),R()); break;
      case 4: case 11: link(R(),B()); break; case 6: case 9: link(T(),B()); break; case 7: case 8: link(L(),B()); break;
      case 5: link(L(),T()); link(R(),B()); break; case 10: link(T(),R()); link(L(),B()); break; }
  }
  const seen=new Set(), rings=[];
  for(const k0 in links){ if(seen.has(k0)) continue; const ring=[]; let prev=null, cur=k0;
    while(cur && !seen.has(cur)){ seen.add(cur); ring.push(pt[cur]); const nb=links[cur]; const nx=nb.find(x=>x!==prev && !seen.has(x)); prev=cur; cur=nx; }
    if(ring.length>=3) rings.push(ring); }
  // even spacing, so the wet edge wobbles smoothly
  const sp=Math.max(1.5,2*this.S);
  return rings.map(r=>{ const out=[]; let carry=0; for(let i=0;i<r.length;i++){ const a=r[i], b=r[(i+1)%r.length], L=Math.hypot(b[0]-a[0],b[1]-a[1]); let pos=carry; while(pos<L){ out.push([a[0]+(b[0]-a[0])*pos/L,a[1]+(b[1]-a[1])*pos/L]); pos+=sp; } carry=pos-L; } return out.length>=3?out:r; });
};
/* does an open wet stroke bend tighter than it is wide (so offsetting its centreline would fold over)? */
Engine.prototype._wetFolds=function(st){
  const S=st.samples, n=st.n; if(n<4) return false;
  let ms=0; for(const q of S) ms=Math.max(ms,st.r*q.p);
  if(st.len<ms*0.6) return false;   // a dab: the caps cover it
  // offsetting the centreline by the brush's half-width folds wherever an edge point steps backwards
  let pl=null, pr=null;
  for(let i=0;i<n;i+=2){ const q=S[i], hw=st.r*q.p, a=q.th+Math.PI/2, ca=Math.cos(a), sa=Math.sin(a), tx=Math.cos(q.th), ty=Math.sin(q.th);
    const L=[q.x+ca*hw,q.y+sa*hw], R=[q.x-ca*hw,q.y-sa*hw];
    if(pl && ((L[0]-pl[0])*tx+(L[1]-pl[1])*ty< -0.5 || (R[0]-pr[0])*tx+(R[1]-pr[1])*ty< -0.5)) return true;
    pl=L; pr=R; }
  return false;
};
Engine.prototype._init_wet=function(st){
  const rng=st.rng, S=st.samples, n=st.n;
  let base=[];
  if(!st.closed && this._wetFolds(st)){ const rings=this._sweptRings(st); if(rings.length){ st.rings=rings; return this._init_wet_rings(st); } }
  if(st.closed && this.v4 && Array.isArray(st.s.holes) && st.s.holes.length){ // a wash with holes (or several parts): every ring filled even-odd, so bands and islands come out as they are
    const outer=[]; for(let i=0;i<n;i+=2) outer.push([S[i].x,S[i].y]);
    const Sc=this.S, sp=2*Sc, rings=[outer];
    for(const h of st.s.holes){ if(!Array.isArray(h)||h.length<6) continue; const raw=[]; for(let i=0;i+1<h.length;i+=2) raw.push([h[i]*Sc,h[i+1]*Sc]);
      const r=[]; let carry=0; for(let i=0;i<raw.length;i++){ const a=raw[i], b=raw[(i+1)%raw.length], L=Math.hypot(b[0]-a[0],b[1]-a[1]); let pos=carry; while(pos<L){ r.push([a[0]+(b[0]-a[0])*pos/L,a[1]+(b[1]-a[1])*pos/L]); pos+=sp; } carry=pos-L; }
      if(r.length>=3){ rings.push(r); for(const q of r){ st.box[0]=Math.min(st.box[0],q[0]); st.box[1]=Math.min(st.box[1],q[1]); st.box[2]=Math.max(st.box[2],q[0]); st.box[3]=Math.max(st.box[3],q[1]); } } }
    st.rings=rings; st.holed=true; return this._init_wet_rings(st); }
  if(st.closed){
    for(let i=0;i<n;i+=2) base.push([S[i].x,S[i].y]);
  } else {
    const L=[],R=[];
    for(let i=0;i<n;i+=2){ const q=S[i], hw=st.r*q.p, a=q.th+Math.PI/2; L.push([q.x+Math.cos(a)*hw,q.y+Math.sin(a)*hw]); R.push([q.x-Math.cos(a)*hw,q.y-Math.sin(a)*hw]); }
    const qe=S[n-1], qs=S[0];
    const cap=(q,from,to,arr)=>{ const hw=st.r*q.p; for(let k=1;k<8;k++){ const a=lerp(from,to,k/8); arr.push([q.x+Math.cos(a)*hw,q.y+Math.sin(a)*hw]); } };
    base=L.slice(); cap(qe,qe.th+Math.PI/2,qe.th-Math.PI/2,base);
    for(let i=R.length-1;i>=0;i--) base.push(R[i]);
    cap(qs,qs.th-Math.PI/2,qs.th-Math.PI*1.5,base);
  }
  const [bx0,by0,bx1,by1]=st.box, diag=Math.hypot(bx1-bx0,by1-by0)+st.r*2;
  let A=(st.s.wob==null?1:st.s.wob)*(st.closed?0.022*diag:0.38*st.r);
  let N=st.s.n||(st.closed?14:10);
  st.rimK=1; st.bloom=false; st.wetMode='dry';
  const glaze=(st.t==='glaze');
  if(glaze){ A*=st.s.wob==null?0.18:1; N=st.s.n||6; st.rimK=0; }
  else if(this.v2){ // how wet is the paper under this stroke?
    let ws=0,wc=0; const step=Math.max(1,Math.floor(base.length/40)); for(let i=0;i<base.length;i+=step){ ws+=this.wetAt(base[i][0],base[i][1]); wc++; }
    if(st.closed){ const [x0,y0,x1,y1]=st.box; for(let k=0;k<16;k++){ ws+=this.wetAt(lerp(x0,x1,rng()),lerp(y0,y1,rng())); wc++; } }
    const wu=wc?ws/wc:0; st.wetUnder=wu;
    if(wu>0.5 || (this.v4&&st.s.prewet)){ st.wetMode='wet'; A*=2.4; N+=4; st.rimK=0.15; }          // wet-in-wet (or into clear water laid first): edges diffuse
    else if(wu>0.15){ st.wetMode='damp'; st.bloom=true; if(this.v6) st.rimK=0; }                // into damp paint: a bloom
  }
  const perim=[0]; for(let i=1;i<base.length;i++) perim.push(perim[i-1]+Math.hypot(base[i][0]-base[i-1][0],base[i][1]-base[i-1][1]));
  const P=perim[perim.length-1]||1;
  // normals
  const nm=base.map((p,i)=>{ const a=base[(i-1+base.length)%base.length], b=base[(i+1)%base.length]; const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; return [dy/l,-dx/l]; });
  const waves=k=>{ const w=[]; for(let j=0;j<5;j++) w.push({f:(j+1)*(1+Math.floor(rng()*3))*Math.PI*2/P*(st.closed?1.5:Math.max(1,P/(st.r*14))/ (j+1)), ph:rng()*Math.PI*2, a:1/(j+1)}); return w; };
  const shared=waves(0);
  const evalW=(w,s)=>{ let v=0; for(const o of w) v+=Math.sin(s*o.f+o.ph)*o.a; return v/1.6; };
  st.layers=[];
  const totalA=clamp(st.a*(glaze?0.5:(st.wetMode==='wet'?0.53:0.62)),0,0.95);
  const la=1-Math.pow(1-totalA,1/N);
  for(let k=0;k<N;k++){
    const own=waves(k), poly=[];
    const amp=A*(0.6+rng()*0.8);
    for(let i=0;i<base.length;i++){ const s=perim[i]; const d=evalW(shared,s)*A*0.9+evalW(own,s)*amp*0.7+(rng()-0.5)*A*0.12; poly.push([base[i][0]+nm[i][0]*d, base[i][1]+nm[i][1]*d]); }
    st.layers.push({poly,col:jitter(st.rgb,rng,st.s.vary==null?7:st.s.vary)});
  }
  st.la=la; st.basePoly=base;
  const pad=A*2+st.r+4;
  st.wbox=[Math.max(0,Math.floor(bx0-pad)),Math.max(0,Math.floor(by0-pad)),Math.min(this.pw,Math.ceil(bx1+pad)),Math.min(this.ph,Math.ceil(by1+pad))];
  st.gran=glaze?0:(st.s.g==null?(st.m==='watercolor'?0.35:0.1):st.s.g);
  if(st.closed){ // zig-zag motion across the wash for the painter's hand
    const [x0,y0,x1,y1]=st.box, rows=Math.max(3,Math.round((y1-y0)/(28*this.S))), M=[]; let ml=0;
    for(let k=0;k<=rows;k++){ const y=lerp(y0,y1,k/rows), a=k%2?x1:x0, b=k%2?x0:x1; for(let j=0;j<=12;j++){ const x=lerp(a,b,j/12); if(M.length) ml+=Math.hypot(x-M[M.length-1][0],y-M[M.length-1][1]); M.push([x,y]); } }
    st.motion=M; st.motionLen=ml||1;
  }
  st.captured=false; st.Fready=false;
};
Engine.prototype._init_wet_rings=function(st){
  const rng=st.rng;
  const [bx0,by0,bx1,by1]=st.box;
  let A=(st.s.wob==null?1:st.s.wob)*(st.holed?0.022*(Math.hypot(bx1-bx0,by1-by0)+st.r*2)*0.5:0.38*st.r), N=st.s.n||(st.holed?14:10);
  st.rimK=1; st.bloom=false; st.wetMode='dry';
  const glaze=(st.t==='glaze');
  if(glaze){ A*=st.s.wob==null?0.18:1; N=st.s.n||6; st.rimK=0; }
  else if(this.v2){ let ws=0,wc=0; for(const r of st.rings){ const step=Math.max(1,Math.floor(r.length/30)); for(let i=0;i<r.length;i+=step){ ws+=this.wetAt(r[i][0],r[i][1]); wc++; } }
    const wu=wc?ws/wc:0; st.wetUnder=wu;
    if(wu>0.5 || (this.v4&&st.s.prewet)){ st.wetMode='wet'; A*=2.4; N+=4; st.rimK=0.15; } else if(wu>0.15){ st.wetMode='damp'; st.bloom=true; if(this.v6) st.rimK=0; } }
  const R=st.rings.map(base=>{ const perim=[0]; for(let i=1;i<base.length;i++) perim.push(perim[i-1]+Math.hypot(base[i][0]-base[i-1][0],base[i][1]-base[i-1][1]));
    const nm=base.map((p,i)=>{ const a=base[(i-1+base.length)%base.length], b=base[(i+1)%base.length]; const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; return [dy/l,-dx/l]; });
    const P0=perim[perim.length-1]||1; return {base,perim,P:P0,nm,k:st.holed?clamp(P0/(700*this.S),0.2,1):1}; });
  const waves=P=>{ const w=[]; for(let j=0;j<5;j++) w.push({f:(j+1)*(1+Math.floor(rng()*3))*Math.PI*2/P*(st.holed?Math.max(1.5,P/(160*this.S)):Math.max(1,P/(st.r*14)))/(j+1), ph:rng()*Math.PI*2, a:1/(j+1)}); return w; };
  const evalW=(w,s)=>{ let v=0; for(const o of w) v+=Math.sin(s*o.f+o.ph)*o.a; return v/1.6; };
  const shared=R.map(r=>waves(r.P));
  st.layers=[];
  const totalA=clamp(st.a*(glaze?0.5:(st.wetMode==='wet'?0.53:0.62)),0,0.95), la=1-Math.pow(1-totalA,1/N);
  for(let k=0;k<N;k++){ const amp=A*(0.6+rng()*0.8);
    const polys=R.map((r,ri)=>{ const own=waves(r.P); return r.base.map((b,i)=>{ const s=r.perim[i], d=(evalW(shared[ri],s)*A*0.9+evalW(own,s)*amp*0.7)*r.k+(rng()-0.5)*Math.min(A*0.12,0.6*this.S)*(st.holed?0.3:1); return [b[0]+r.nm[i][0]*d,b[1]+r.nm[i][1]*d]; }); });
    st.layers.push({poly:polys[0],polys,col:jitter(st.rgb,rng,st.s.vary==null?7:st.s.vary)}); }
  st.la=la; st.basePoly=st.rings[0];
  const pad=A*2+st.r+4;
  st.wbox=[Math.max(0,Math.floor(bx0-pad)),Math.max(0,Math.floor(by0-pad)),Math.min(this.pw,Math.ceil(bx1+pad)),Math.min(this.ph,Math.ceil(by1+pad))];
  st.gran=glaze?0:(st.s.g==null?(st.m==='watercolor'?0.35:0.1):st.s.g);
  if(st.holed){ const [x0,y0,x1,y1]=st.box, rows=Math.max(3,Math.round((y1-y0)/(28*this.S))), M=[]; let ml=0;
    for(let k=0;k<=rows;k++){ const y=lerp(y0,y1,k/rows), a=k%2?x1:x0, b=k%2?x0:x1; for(let j=0;j<=12;j++){ const x=lerp(a,b,j/12); if(M.length) ml+=Math.hypot(x-M[M.length-1][0],y-M[M.length-1][1]); M.push([x,y]); } }
    st.motion=M; st.motionLen=ml||1; }
  st.captured=false; st.Fready=false;
};
/* physics 10: a wash or glaze is a film light passes through twice, so what it does to the colour beneath depends on
   that colour's spectrum, not just its RGB. The canvas multiply stays as the fast first approximation; the difference
   between it and the spectral result is worked out at quarter resolution (it changes slowly across a wash) and added
   back as two images, one lightening and one darkening. */
Engine.prototype._glazeCorrection=function(st){
  const [x0,y0,x1,y1]=st.wbox, bw=x1-x0, bh=y1-y0, q=4, sw=Math.max(1,Math.ceil(bw/q)), sh=Math.max(1,Math.ceil(bh/q));
  if(bw<=0||bh<=0) return;
  const mk=()=>{ const c=this.cc(sw,sh); return [c,c.getContext('2d',{willReadFrequently:true})]; };
  const [bc,bx]=mk(), [fc,fx]=mk(), [pc,px]=mk(), [nc,nx]=mk();
  bx.imageSmoothingEnabled=true; bx.drawImage(this.base,x0,y0,bw,bh,0,0,sw,sh); fx.imageSmoothingEnabled=true; fx.drawImage(this.wetF,x0,y0,bw,bh,0,0,sw,sh);
  const B=bx.getImageData(0,0,sw,sh).data, F=fx.getImageData(0,0,sw,sh).data, pi=px.createImageData(sw,sh), ni=nx.createImageData(sw,sh), P=pi.data, N=ni.data;
  const b=[0,0,0], gl=[0,0,0], o=[0,0,0]; let any=false;
  for(let i=0;i<sw*sh;i++){ const p=i*4; P[p+3]=N[p+3]=255;
    if(F[p]>=253&&F[p+1]>=253&&F[p+2]>=253) continue;
    for(let k=0;k<3;k++){ b[k]=B[p+k]/255; gl[k]=F[p+k]/255; }
    PIG.glazeInto(b,gl,o);
    for(let k=0;k<3;k++){ const d=(o[k]-b[k]*gl[k])*255; if(d>0) P[p+k]=d; else N[p+k]=-d; }
    any=true; }
  if(!any) return;
  px.putImageData(pi,0,0); nx.putImageData(ni,0,0);
  st.gcP=pc; st.gcN=nc; st.gcBox=[x0,y0,bw,bh,sw,sh];
};
/* trace a wet layer's outline: one ring, or several (outer edge and holes) */
function wetPath(c,L){ c.beginPath(); for(const p of (L.polys||[L.poly])){ c.moveTo(p[0][0],p[0][1]); for(let i=1;i<p.length;i++) c.lineTo(p[i][0],p[i][1]); c.closePath(); } }
/* A multiply glaze is a per-pixel factor independent of what lies beneath it, so each
   wet stroke is composed once into a factor image F (white = no change). Each frame
   then only reveals new area: main = base × F inside the region painted so far. */
Engine.prototype._buildF=function(st){
  const f=this.fctx, [x0,y0,x1,y1]=st.wbox, bw=x1-x0, bh=y1-y0;
  f.save(); f.globalCompositeOperation='source-over'; f.globalAlpha=1; f.fillStyle='#fff'; f.fillRect(x0,y0,bw,bh);
  f.beginPath(); f.rect(x0,y0,bw,bh); f.clip();
  f.globalCompositeOperation='multiply';
  const rule=st.rings?'evenodd':'nonzero';
  for(const L of st.layers){ f.globalAlpha=st.la; f.fillStyle=rgbCss(L.col); wetPath(f,L); f.fill(rule); }
  f.lineWidth=Math.max(1,1.3*this.S); f.lineJoin='round';
  for(let k=0;k<Math.min(3,st.layers.length);k++){ const L=st.layers[k]; f.globalAlpha=clamp(st.la*2.4*st.rimK,0,0.5); f.strokeStyle=rgbCss(shade(L.col,0.88)); wetPath(f,L); f.stroke(); }
  if(st.gran>0){
    const sc=this.sctx; sc.globalCompositeOperation='source-over'; sc.globalAlpha=1; sc.clearRect(x0,y0,bw,bh);
    sc.fillStyle=rgbCss(st.rgb); wetPath(sc,st.layers[0]); sc.fill(rule);
    sc.save(); sc.beginPath(); sc.rect(x0,y0,bw,bh); sc.clip(); sc.globalCompositeOperation='destination-out'; sc.fillStyle=this.patLo; sc.fillRect(x0,y0,bw,bh); sc.restore();
    f.globalAlpha=clamp(st.a*st.gran*0.24,0,1); f.drawImage(this.scratch,x0,y0,bw,bh,x0,y0,bw,bh);
    sc.clearRect(x0,y0,bw,bh);
  }
  if(st.bloom && !this.v6){ // a backrun: pigment pushed outward into a ragged, darker edge
    const L=st.layers[0].poly, cx=L.reduce((a,p)=>a+p[0],0)/L.length, cy=L.reduce((a,p)=>a+p[1],0)/L.length, rr=st.rng;
    f.globalAlpha=clamp(st.la*5,0,0.55); f.strokeStyle=rgbCss(shade(st.rgb,0.78)); f.lineWidth=Math.max(1.2,2.2*this.S); f.beginPath();
    L.forEach((p,i)=>{ const k=1.04+rr()*0.07, x=cx+(p[0]-cx)*k, y=cy+(p[1]-cy)*k; if(i===0) f.moveTo(x,y); else f.lineTo(x,y); }); f.closePath(); f.stroke();
  }
  if(this.maskOn && (st.m==='watercolor'||st.m==='ink')){ f.globalCompositeOperation='source-over'; f.globalAlpha=1; f.drawImage(this.maskC,x0,y0,bw,bh,x0,y0,bw,bh); }
  f.restore();
  st.Fready=true;
  if(this.v10 && (PAINTS[st.m]||st.m==='watercolor')) this._glazeCorrection(st);
};
Engine.prototype._draw_wet=function(st,f0,f1){
  const c=this.ctx, W=st.wbox, bw=W[2]-W[0], bh=W[3]-W[1]; if(bw<=0||bh<=0) return;
  if(!st.captured){ this.bctx.globalCompositeOperation='copy'; this.bctx.globalAlpha=1; this.bctx.drawImage(this.paint,W[0],W[1],bw,bh,W[0],W[1],bw,bh); st.captured=true; }
  if(!st.Fready) this._buildF(st);
  const full=f1>=0.999;
  let rx0,ry0,rx1,ry1, clipFn=null;
  if(full){ rx0=W[0]; ry0=W[1]; rx1=W[2]; ry1=W[3]; }
  else if(st.closed){
    const by0=st.box[1]-4, by1=st.box[3]+st.r+4;
    const ya=lerp(by0,by1,f0), yb=lerp(by0,by1,f1);
    rx0=W[0]; rx1=W[2]; ry0=Math.max(W[1],Math.floor(f0<=0?W[1]:ya)); ry1=Math.min(W[3],Math.ceil(yb));
  } else {
    const S=st.samples, n=st.n, ia=Math.floor(f0*(n-1)), ib=Math.floor(f1*(n-1)), step=Math.max(1,Math.round(st.r*0.4));
    rx0=1e9; ry0=1e9; rx1=-1e9; ry1=-1e9;
    for(let i=ia;i<=ib;i++){ const q=S[i], rr=st.r*q.p*1.9+4; if(q.x-rr<rx0)rx0=q.x-rr; if(q.y-rr<ry0)ry0=q.y-rr; if(q.x+rr>rx1)rx1=q.x+rr; if(q.y+rr>ry1)ry1=q.y+rr; }
    rx0=Math.max(W[0],Math.floor(rx0)); ry0=Math.max(W[1],Math.floor(ry0)); rx1=Math.min(W[2],Math.ceil(rx1)); ry1=Math.min(W[3],Math.ceil(ry1));
    clipFn=()=>{ c.beginPath(); for(let i=0;i<=ib;i+=step){ const q=S[i]; if(q.x+st.r*3<rx0||q.x-st.r*3>rx1||q.y+st.r*3<ry0||q.y-st.r*3>ry1) continue; const rr=st.r*q.p*1.9+4; c.moveTo(q.x+rr,q.y); c.arc(q.x,q.y,rr,0,Math.PI*2); } c.clip(); };
  }
  const w=rx1-rx0, h=ry1-ry0; if(w<=0||h<=0) return;
  c.save(); c.beginPath(); c.rect(rx0,ry0,w,h); c.clip();
  c.globalCompositeOperation='copy'; c.globalAlpha=1; c.drawImage(this.base,rx0,ry0,w,h,rx0,ry0,w,h);
  if(full && st.bloom && this.v4) (this.v6?this._backrun6(st):this._backrun(st));
  if(clipFn) clipFn();
  c.globalCompositeOperation='multiply'; c.drawImage(this.wetF,rx0,ry0,w,h,rx0,ry0,w,h);
  if(st.gcP){ const [gx,gy,gw,gh,sw,sh]=st.gcBox, kx=sw/gw, ky=sh/gh; c.imageSmoothingEnabled=true;
    c.globalCompositeOperation='lighter'; c.drawImage(st.gcP,(rx0-gx)*kx,(ry0-gy)*ky,w*kx,h*ky,rx0,ry0,w,h);
    c.globalCompositeOperation='difference'; c.drawImage(st.gcN,(rx0-gx)*kx,(ry0-gy)*ky,w*kx,h*ky,rx0,ry0,w,h); }
  c.restore();
  c.globalAlpha=1; c.globalCompositeOperation='source-over';
};
/* a backrun: water dropped into damp paint pushes the pigment already there outward. Inside goes pale and flat;
   the pigment piles into a dark, cauliflowered rim. (physics 4: earlier works bloomed only in the new stroke's own colour) */
Engine.prototype._backrun=function(st){ const c=this.ctx, L=st.layers[0].poly, rr=st.rng; if(!L||L.length<3) return;
  const cx=L.reduce((a,p)=>a+p[0],0)/L.length, cy=L.reduce((a,p)=>a+p[1],0)/L.length;
  let R=0; for(const p of L) R+=Math.hypot(p[0]-cx,p[1]-cy); R/=L.length;
  const sx=clamp(Math.round(cx-R*0.5),0,this.pw-2), sy=clamp(Math.round(cy-R*0.5),0,this.ph-2), sw=Math.max(1,Math.min(this.pw-sx,Math.round(R))), sh=Math.max(1,Math.min(this.ph-sy,Math.round(R)));
  const d=this.bctx.getImageData(sx,sy,sw,sh).data; let r=0,g=0,b=0,n=0; for(let i=0;i<d.length;i+=16){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; } const under=[r/n,g/n,b/n];
  const gr=this.gdata?[this.gdata[0],this.gdata[1],this.gdata[2]]:[245,242,235], strength=clamp(1-(under[0]+under[1]+under[2])/(gr[0]+gr[1]+gr[2]),0,1);
  if(strength<0.04) return;   // nothing there to push
  const path=(k,j)=>{ c.beginPath(); L.forEach((p,i)=>{ const q=k*(1+(j?(rr()-0.5)*j:0)), x=cx+(p[0]-cx)*q, y=cy+(p[1]-cy)*q; i?c.lineTo(x,y):c.moveTo(x,y); }); c.closePath(); };
  c.save(); c.globalCompositeOperation='source-over';
  for(const [k,a] of [[1.0,0.16],[0.93,0.16],[0.84,0.14],[0.72,0.1]]){ c.save(); path(k,0.06); c.clip(); c.globalAlpha=a*(0.45+0.45*strength); c.drawImage(this.groundC,0,0); c.restore(); }
  c.globalCompositeOperation='multiply'; const rim=rgbCss(shade(under,0.72)); c.strokeStyle=rim; c.lineJoin='round';
  c.globalAlpha=0.55*strength+0.1; c.lineWidth=Math.max(1.2,2.4*this.S); path(1.0,0.05); c.stroke();
  c.globalAlpha=0.3*strength+0.05; c.lineWidth=Math.max(0.8,1.2*this.S); path(1.03,0.08); c.stroke();
  c.fillStyle=rim; for(let i=0;i<L.length;i+=2){ if(rr()>0.45) continue; const p=L[i], k=0.97+rr()*0.06, x=cx+(p[0]-cx)*k, y=cy+(p[1]-cy)*k, br=(1+rr()*2.4)*this.S;   // the cauliflower edge
    c.globalAlpha=0.18+0.25*strength*rr(); c.beginPath(); c.arc(x,y,br,0,Math.PI*2); c.fill(); }
  c.restore(); };
/* physics 6 backrun. The water pushes the pigment that is already there: the inside lifts toward the paper, softest at
   the middle edge of the lift, and that same pigment (whatever colour it is at each spot) piles into a rim that is
   darker than the field around it, lobed like a cauliflower and feathering outward, with no drawn line. */
Engine.prototype._backrun6=function(st){ const c=this.ctx, L=st.layers[0].poly, rr=st.rng; if(!L||L.length<3) return;
  const cx=L.reduce((a,p)=>a+p[0],0)/L.length, cy=L.reduce((a,p)=>a+p[1],0)/L.length;
  let R=0; for(const p of L) R+=Math.hypot(p[0]-cx,p[1]-cy); R/=L.length; if(R<1) return;
  const X=clamp(Math.floor(cx-R*1.5),0,this.pw-1), Y=clamp(Math.floor(cy-R*1.5),0,this.ph-1), W=Math.max(1,Math.min(this.pw-X,Math.ceil(R*3))), H=Math.max(1,Math.min(this.ph-Y,Math.ceil(R*3)));
  const d=c.getImageData(X,Y,W,H).data, gr=this.gdata?[this.gdata[0],this.gdata[1],this.gdata[2]]:[245,242,235], gs=gr[0]+gr[1]+gr[2];
  const at=(x,y)=>{ let r=0,g=0,b=0,n=0; const xi=Math.round(x-X), yi=Math.round(y-Y), k=Math.max(1,Math.round(this.S*1.5));
    for(let v=-k;v<=k;v+=k) for(let u=-k;u<=k;u+=k){ const xx=clamp(xi+u,0,W-1), yy=clamp(yi+v,0,H-1), j=(yy*W+xx)*4; r+=d[j]; g+=d[j+1]; b+=d[j+2]; n++; } return [r/n,g/n,b/n]; };
  let sr=0,sg=0,sb=0,sn=0; for(let i=0;i<L.length;i++){ const q=at(L[i][0],L[i][1]); sr+=q[0]; sg+=q[1]; sb+=q[2]; sn++; }
  const strength=clamp(1-(sr+sg+sb)/sn/gs,0,1); if(strength<0.04) return;   // nothing there to push
  // the edge, densified, with lobes: a few slow bulges and many small ones
  const E=[]; const ph1=rr()*6.28, ph2=rr()*6.28, n1=2+Math.floor(rr()*3), n2=clamp(Math.round(R/(5*this.S)),6,22)+Math.floor(rr()*4);
  for(let i=0;i<L.length;i++){ const a=L[i], b=L[(i+1)%L.length], seg=Math.hypot(b[0]-a[0],b[1]-a[1]), m=Math.max(1,Math.ceil(seg/(1.5*this.S)));
    for(let k=0;k<m;k++){ const x=a[0]+(b[0]-a[0])*k/m, y=a[1]+(b[1]-a[1])*k/m, th=Math.atan2(y-cy,x-cx);
      // cauliflower: rounded lobes bulging outward with cusps between them, on a slower wobble
      const lob=0.06*Math.sin(n1*th+ph1)+0.11*Math.pow(Math.abs(Math.sin(n2*th/2+ph2)),0.6)+0.015*(rr()-0.5);
      E.push([cx+(x-cx)*(1+lob),cy+(y-cy)*(1+lob)]); } }
  const path=(k,j)=>{ c.beginPath(); E.forEach((p,i)=>{ const q=k*(1+(j?(rr()-0.5)*j:0)), x=cx+(p[0]-cx)*q, y=cy+(p[1]-cy)*q; i?c.lineTo(x,y):c.moveTo(x,y); }); c.closePath(); };
  c.save(); c.globalCompositeOperation='source-over';
  // the lift: several soft passes of paper showing through, so the inside goes pale but keeps a trace of its colour
  for(const [k,a] of [[0.99,0.12],[0.96,0.1],[0.9,0.08],[0.8,0.07],[0.66,0.05]]){ c.save(); path(k,0.03); c.clip(); c.globalAlpha=a*(0.45+0.45*strength); c.drawImage(this.groundC,0,0); c.restore(); }
  for(let m=0;m<3;m++){ const a=rr()*6.28, o=R*0.35*rr(), r2=R*(0.25+0.3*rr()), qx=cx+Math.cos(a)*o, qy=cy+Math.sin(a)*o;   // the water does not lift evenly
    c.save(); c.beginPath(); for(let i=0;i<14;i++){ const t=i/14*6.28, rq=r2*(0.8+0.4*rr()); i?c.lineTo(qx+Math.cos(t)*rq,qy+Math.sin(t)*rq):c.moveTo(qx+Math.cos(t)*rq,qy+Math.sin(t)*rq); } c.closePath(); c.clip(); path(0.97,0); c.clip();
    c.globalAlpha=0.08*(0.6+0.6*strength); c.drawImage(this.groundC,0,0); c.restore(); }
  // the rim: the colour under each bit of edge, deepened, laid in short overlapping dabs (wider and fainter outward)
  const sat=(q,f)=>{ const m=(q[0]+q[1]+q[2])/3; return q.map(v=>clamp(m+(v-m)*f,0,255)); };
  c.globalCompositeOperation='multiply';
  c.lineJoin='round'; c.lineCap='butt';
  for(const [k,w,a] of [[0.985,2.2,0.14],[1.0,1.3,0.3],[1.015,2.6,0.13],[1.04,4.6,0.06]]){   // each ring is one pass of colour, so nothing piles up where dabs would overlap
    for(let i=0;i<E.length;i+=4){ const m=E[Math.min(E.length-1,i+2)], q=at(m[0],m[1]), loc=clamp(1-(q[0]+q[1]+q[2])/gs,0,1); if(loc<0.03) continue;
      c.globalAlpha=a*(0.4+0.8*loc)*(0.8+0.4*rr()); c.strokeStyle=rgbCss(sat(q.map(v=>v*0.92),1.2)); c.lineWidth=Math.max(0.6,w*this.S*(0.8+0.4*rr()));
      c.beginPath(); for(let t=i;t<=Math.min(E.length,i+4);t++){ const p=E[t%E.length], x=cx+(p[0]-cx)*k, y=cy+(p[1]-cy)*k; t===i?c.moveTo(x,y):c.lineTo(x,y); } c.stroke(); } }
  c.restore(); };
