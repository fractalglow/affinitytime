/* ---------- etching: a copper plate, grounded, drawn through with a needle, bitten in acid, inked, wiped and printed ----------
   Strokes are in print coordinates; the plate is shown as their mirror image, as it really lies on the bench.
   plate:    {m:'etch', t:'plate', p:[x0,y0,x1,y1]}  the plate's place on the sheet (default: inset 9%). Leaves its mark when printed.
   ground:   {m:'etch', t:'ground', p?:[closed area]}  hard ground rolled over the plate (or re-laid over an area)
   needle:   {m:'etch', t:'needle', p, s?:width (default 1.2)}  drawing through the ground to bare copper
   stop:     {m:'etch', t:'stop', p, s?}  stop-out varnish: a closed area, or a line s wide. Protects from the next bites
   aquatint: {m:'etch', t:'aquatint', p?:[closed area], k?:grain cover 0-1 (default 0.5)}  rosin dust fused on: bites into tone
   bite:     {m:'etch', t:'bite', n:minutes}  the plate goes in the acid: every bit of exposed copper deepens, lines widen a little
   clean:    {m:'etch', t:'clean'}  ground, varnish and rosin come off
   drypoint: {m:'etch', t:'drypoint', p, s?}  a line cut straight into the copper, throwing up a burr that prints soft and dark
   burnish:  {m:'etch', t:'burnish', p, s?:width (default 8), a?:0-1}  rubbing the copper smooth again: lighter in the print
   scrape:   {m:'etch', t:'scrape', p, s?, a?}  the three-sided scraper: shaves the copper down, taking deep lines and tone away far faster than burnishing
   ink:      {m:'etch', t:'ink', c?:ink colour}   ink worked into every line
   wipe:     {m:'etch', t:'wipe', a?:plate tone left on the surface 0-1 (default 0.25)}
   print:    {m:'etch', t:'print'}  damp paper, the press, and a proof pulled: each print is a new state proof.
   A bitten line prints darker the longer it was in the acid; broad open areas don't hold ink except at their edges,
   so tone comes from aquatint. Stop out between bites to get several depths from one plate. */
Engine.prototype._ensureEtch=function(){ if(this.et) return this.et;
  const W=this.pw,H=this.ph,n=W*H, rng=mulberry32(9011), k=Math.max(0.6,this.S/1.28);
  const et=this.et={Dl:new Float32Array(n),Dq:new Float32Array(n),B:new Float32Array(n),G:new Uint8Array(n),SO:new Uint8Array(n),R:new Uint8Array(n),AQ:new Uint8Array(n),
    polish:octave(rng,W,H,30*k),grain:new Float32Array(n),view:'plate',inked:0,film:0,ink:[28,24,20],proofs:0,
    plateC:this.cc(W,H),printC:this.cc(W,H)};
  const g1=octave(rng,W,H,1.6*k), g2=octave(rng,W,H,3.2*k); for(let i=0;i<n;i++) et.grain[i]=0.55*g1[i]+0.45*g2[i];
  et.pctx=et.plateC.getContext('2d',{willReadFrequently:true}); et.prctx=et.printC.getContext('2d');
  this._etchReset(); return et; };
Engine.prototype._etchReset=function(){ const et=this.et; ['Dl','Dq','B'].forEach(k=>et[k].fill(0)); ['G','SO','R','AQ'].forEach(k=>et[k].fill(0));
  et.view='plate'; et.inked=0; et.film=0; et.proofs=0; et.active=!!this.etchNative; et.paper=null; const m=0.09; et.rect=[Math.round(this.pw*m),Math.round(this.ph*m),Math.round(this.pw*(1-m)),Math.round(this.ph*(1-m))];
  this._etchCompose(0,0,this.pw,this.ph); if(et.active) this._etchShow(); };
Engine.prototype._etchCompose=function(x0,y0,x1,y1){ // the plate as it looks, in print coordinates (shown mirrored)
  const et=this.et, W=this.pw, H=this.ph; x0=clamp(Math.floor(x0),0,W); y0=clamp(Math.floor(y0),0,H); x1=clamp(Math.ceil(x1),0,W); y1=clamp(Math.ceil(y1),0,H);
  const w=x1-x0, h=y1-y0; if(w<=0||h<=0) return; const img=et.pctx.createImageData(w,h), d=img.data, [rx0,ry0,rx1,ry1]=et.rect;
  for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){ const i=y*W+x, j=((y-y0)*w+(x-x0))*4; let r,g,b;
    if(x<rx0||x>=rx1||y<ry0||y>=ry1){ const v=0.92+0.08*et.polish[i]; r=62*v; g=58*v; b=53*v; }   // the bench under the plate
    else { const p=et.polish[i], edge=Math.min(x-rx0,rx1-1-x,y-ry0,ry1-1-y), bev=edge<3*this.S?0.82+0.06*edge/this.S:1;
      r=(176+22*p)*bev; g=(106+16*p)*bev; b=(66+12*p)*bev;
      const dd=et.Dl[i]+et.Dq[i]; if(dd>0){ const q=clamp(dd*1.3,0,0.85); r=lerp(r,78,q); g=lerp(g,44,q); b=lerp(b,30,q); }
      if(et.B[i]>0){ const q=clamp(et.B[i],0,1)*0.5; r=lerp(r,222,q); g=lerp(g,160,q); b=lerp(b,112,q); }   // burr catches the light
      if(et.inked){ const hold=clamp((et.Dl[i]*2.4+et.Dq[i]*1.8+et.B[i]*0.9),0,1), f=et.inked>1?et.film:0.9; const q=Math.max(hold,f*(0.85+0.3*et.grain[i]));
        r=lerp(r,et.ink[0],q); g=lerp(g,et.ink[1],q); b=lerp(b,et.ink[2],q); }
      if(et.R[i]){ r=lerp(r,214,0.8); g=lerp(g,186,0.8); b=lerp(b,142,0.8); }
      if(et.G[i]){ const s=0.9+0.2*p; r=34*s; g=26*s; b=22*s; }
      if(et.SO[i]){ r=lerp(r,104,0.75); g=lerp(g,40,0.75); b=lerp(b,28,0.75); } }
    d[j]=r; d[j+1]=g; d[j+2]=b; d[j+3]=255; }
  et.pctx.putImageData(img,x0,y0); };
Engine.prototype._etchShow=function(f){ const et=this.et, c=this.ctx; if(!et.active) return;
  c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over';
  if(et.view==='print'){ c.drawImage(et.printC,0,0); }
  else if(et.view==='pulling'){ c.setTransform(-1,0,0,1,this.pw,0); c.drawImage(et.plateC,0,0); c.setTransform(1,0,0,1,0,0);
    const y=Math.round(this.ph*(f||0)); if(y>0) c.drawImage(et.printC,0,0,this.pw,y,0,0,this.pw,y); }
  else { c.setTransform(-1,0,0,1,this.pw,0); c.drawImage(et.plateC,0,0); }
  c.restore(); };
Engine.prototype._prepEtch=function(s,idx){
  const et=this._ensureEtch(), S=this.S, W=this.pw, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0), P=s.p||[];
  const t=s.t||'needle', raw=[]; for(let i=0;i+1<P.length;i+=2) raw.push([P[i]*S,P[i+1]*S]);
  const st={s,m:'etch',t,fam:'etch',rng,a:s.a==null?1:clamp(s.a,0,1),rgb:hexRgb(s.c||'#1c1814'),M:{},started:false,raw};
  const line=(t==='needle'||t==='drypoint'||t==='burnish'||t==='scrape'||(t==='stop'&&s.s));
  let pts=[];
  if(line && raw.length){ const sm=raw.length>1?catmull(raw,false):[raw[0],[raw[0][0]+0.5,raw[0][1]]]; pts.push({x:sm[0][0],y:sm[0][1],d:0});
    for(let i=1;i<sm.length;i++){ const a=sm[i-1],b=sm[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L/0.6));
      for(let k=1;k<=n;k++) pts.push({x:a[0]+(b[0]-a[0])*k/n,y:a[1]+(b[1]-a[1])*k/n,d:pts[pts.length-1].d+L/n}); } }
  else { const [x0,y0,x1,y1]=et.rect, rows=6; for(let r=0;r<=rows;r++){ const y=lerp(y0,y1,r/rows); pts.push({x:r%2?x1:x0,y,d:0},{x:r%2?x0:x1,y,d:0}); }
    for(let i=1;i<pts.length;i++) pts[i].d=pts[i-1].d+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y); }
  const n=pts.length, len=pts[n-1].d||1;
  for(let i=0;i<n;i++){ const f=pts[i].d/len; pts[i].p=line?clamp(Math.min(1,f/0.04+0.35,(1-f)/0.06+0.3),0.3,1):1; const a=pts[Math.max(0,i-3)], b=pts[Math.min(n-1,i+3)]; pts[i].th=Math.atan2(b.y-a.y,b.x-a.x); }
  st.samples=pts; st.n=n; st.lineLen=len;
  st.motion=pts.filter((q,i)=>i%Math.max(1,Math.floor(n/200))===0).map(q=>[W-q.x,q.y]);   // the hand works on the plate, which is mirrored
  st.len=line?len:(t==='bite'?Math.min(2200,(s.n||10)*120)*S:t==='print'?1800*S:t==='plate'?60*S:900*S);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of pts){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); } st.box=[x0,y0,x1,y1];
  return st; };
function etchPoly(ctx,raw){ ctx.beginPath(); raw.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); }
Engine.prototype._etchArea=function(raw){ // a closed area as a full-res mask (null: the whole plate)
  const et=this.et, W=this.pw, H=this.ph, M=new Uint8Array(W*H), [rx0,ry0,rx1,ry1]=et.rect;
  if(!raw||raw.length<3){ for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++) M[y*W+x]=1; return M; }
  const c=et.prctx; c.save(); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H); c.fillStyle='#fff'; etchPoly(c,raw); c.fill(); c.restore();
  const d=c.getImageData(0,0,W,H).data; for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(d[i*4+3]>127) M[i]=1; }
  return M; };
Engine.prototype._draw_etch=function(st,f0,f1){
  const et=this.et, s=st.s, t=st.t, S=this.S, W=this.pw, H=this.ph, [rx0,ry0,rx1,ry1]=et.rect, n=W*H;
  const inPlate=(x,y)=>x>=rx0&&x<rx1&&y>=ry0&&y<ry1;
  if(!st.started){ st.started=true;
    // on a sheet that already has work on it, the plate is printed onto that sheet: remember it before the plate takes the bench
    if(!et.active){ et.active=true; et.paper=this.cc(W,H); et.paper.getContext('2d').drawImage(this.paint,0,0); }
    else if(!this.etchNative && t!=='print' && et.view==='print'){ et.paper=this.cc(W,H); et.paper.getContext('2d').drawImage(this.paint,0,0); }   // the next plate prints over the last impression, in register
    if(t!=='print' && et.view!=='plate'){ et.view='plate'; }
    if(t==='plate'){ const P=s.p||[]; if(P.length>=4){ et.rect=[Math.round(P[0]*S),Math.round(P[1]*S),Math.round(P[2]*S),Math.round(P[3]*S)]; } this._etchCompose(0,0,W,H); }
    if(t==='ground'||t==='aquatint'||t==='stop'&&!s.s) st.M=this._etchArea(st.raw.length>=3?st.raw:null);
    if(t==='aquatint'){ const k=s.k==null?0.5:clamp(s.k,0.05,0.95), g=et.grain; let lo=1,hi=0; for(let i=0;i<n;i+=97){ lo=Math.min(lo,g[i]); hi=Math.max(hi,g[i]); }
      // rosin grains: the coarsest-scale bumps of the grain field, thresholded to cover k of the area
      const hist=new Uint32Array(256); for(let i=0;i<n;i+=13){ hist[clamp(Math.floor((g[i]-lo)/(hi-lo||1)*255),0,255)]++; } let tot=0; for(const v of hist) tot+=v; let acc=0, th=255; for(let b=255;b>=0;b--){ acc+=hist[b]; if(acc>=tot*k){ th=b; break; } }
      st.th=lo+(hi-lo)*th/255; }
    if(t==='bite'){ const E=new Float32Array(n); for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(!et.G[i]&&!et.SO[i]) E[i]=1; }
      const mins=s.n||10, rate=0.045;
      if(mins>=8){ const E2=E.slice(); for(let y=ry0+1;y<ry1-1;y++) for(let x=rx0+1;x<rx1-1;x++){ const i=y*W+x; if(et.G[i]&&!et.SO[i]){ const m=(E2[i-1]+E2[i+1]+E2[i-W]+E2[i+W])*0.25; if(m>0) E[i]=Math.max(E[i],m*Math.min(0.9,mins/40)); } } }   // the acid creeps under the ground's edge
      st.E=E; st.amt=mins*rate; st.dl0=et.Dl.slice(); st.dq0=et.Dq.slice(); }
    if(t==='ink'){ et.ink=hexRgb(s.c||'#1c1814'); }
    if(t==='print') st.dens=this._etchPrint();
  }
  if(t==='plate'){ this._etchShow(); return; }
  if(t==='ground'||t==='stop'&&!s.s){ const M=st.M, A=t==='ground'?et.G:et.SO, yc=lerp(ry0,ry1,f1);
    for(let y=ry0;y<Math.min(ry1,Math.ceil(yc));y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(M[i]) A[i]=1; }
    if(t==='ground'){ for(let y=ry0;y<Math.min(ry1,Math.ceil(yc));y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(M[i]) et.R[i]=0; } }
    this._etchCompose(rx0,ry0,rx1,ry1); this._etchShow(); return; }
  if(t==='aquatint'){ const M=st.M, g=et.grain, th=st.th, yc=lerp(ry0,ry1,f1);
    for(let y=ry0;y<Math.min(ry1,Math.ceil(yc));y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(M[i]&&!et.G[i]){ et.R[i]=g[i]>=th?1:0; et.AQ[i]=1; } }
    this._etchCompose(rx0,ry0,rx1,ry1); this._etchShow(); return; }
  if(t==='needle'||t==='drypoint'||t==='burnish'||t==='scrape'||t==='stop'){ const P=st.samples, i0=Math.max(0,Math.floor(f0*(st.n-1))), i1=Math.floor(f1*(st.n-1)), rng=st.rng;
    const w=(s.s||(t==='burnish'||t==='scrape'?8:t==='stop'?6:1.2))*S, r0=Math.max(0.55,w/2);
    let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;
    for(let k=i0;k<=i1;k++){ const q=P[k], r=r0*(t==='drypoint'?q.p:1), jx=t==='needle'?(rng()-0.5)*0.35:0, cx=q.x+jx, cy=q.y+(t==='needle'?(rng()-0.5)*0.35:0), R=Math.ceil(r+1.5);
      for(let y=Math.floor(cy-R);y<=cy+R;y++) for(let x=Math.floor(cx-R);x<=cx+R;x++){ if(!inPlate(x,y)) continue; const dd=Math.hypot(x+0.5-cx,y+0.5-cy), i=y*W+x;
        if(t==='needle'){ if(dd<=r+0.35) et.G[i]=0; }
        else if(t==='stop'){ if(dd<=r) et.SO[i]=1; }
        else if(t==='drypoint'){ if(dd<=r+0.3){ et.Dl[i]=Math.max(et.Dl[i],0.55*q.p*(1-dd/(r+0.6))*st.a); }
          const nx=-Math.sin(q.th), ny=Math.cos(q.th), side=(x+0.5-cx)*nx+(y+0.5-cy)*ny;   // the burr rises on one side of the cut
          if(side>0 && dd<=r*2.6+1){ et.B[i]=Math.max(et.B[i],(0.7+0.3*rng())*q.p*(1-dd/(r*2.6+1.2))*st.a); } }
        else if(this.v4){ if(dd<=r){ if(!st.hit) st.hit=new Float32Array(W*H); const wgt=1-dd/(r+0.5);   // each spot is rubbed once per stroke, at its strength
            if(wgt>st.hit[i]){ const K=st.a*(t==='scrape'?0.92:0.45), f=(1-K*wgt)/(1-K*st.hit[i]); et.Dl[i]*=f; et.Dq[i]*=f; et.B[i]*=f*f; st.hit[i]=wgt; } } }
        else { const k2=st.a*(t==='scrape'?0.4:0.08)*(1-dd/(r+0.5)); if(dd<=r){ et.Dl[i]*=1-k2; et.Dq[i]*=1-k2; et.B[i]*=1-k2*2; } } }
      bx0=Math.min(bx0,cx-R); by0=Math.min(by0,cy-R); bx1=Math.max(bx1,cx+R); by1=Math.max(by1,cy+R); }
    if(bx1>bx0) this._etchCompose(bx0,by0,bx1+1,by1+1); this._etchShow(); return; }
  if(t==='bite'){ const E=st.E, a=st.amt*f1, R=et.R;
    for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; if(!E[i]) continue;
      if(R[i]) continue;                                            // under a rosin grain
      if(et.AQ[i]) et.Dq[i]=st.dq0[i]+a*E[i]; else et.Dl[i]=st.dl0[i]+a*E[i]; }   // between grains copper bites into tone; free copper into line
    this._etchCompose(rx0,ry0,rx1,ry1); this._etchShow(); return; }
  if(t==='clean'){ if(f1>=1 && !st.done){ st.done=true; et.G.fill(0); et.SO.fill(0); et.R.fill(0); et.AQ.fill(0); et.inked=0; this._etchCompose(rx0,ry0,rx1,ry1); } this._etchShow(); return; }
  if(t==='ink'){ if(f1>=1&&!st.done){ st.done=true; et.inked=1; this._etchCompose(rx0,ry0,rx1,ry1); } this._etchShow(); return; }
  if(t==='wipe'){ if(f1>=1&&!st.done){ st.done=true; et.inked=2; et.film=(s.a==null?0.25:clamp(s.a,0,1))*0.2; this._etchCompose(rx0,ry0,rx1,ry1); } this._etchShow(); return; }
  if(t==='print'){ et.view=f1>=1?'print':'pulling'; this._etchShow(f1);
    if(f1>=1&&!st.done){ st.done=true; et.proofs++; et.inked=0; this._etchCompose(rx0,ry0,rx1,ry1);
      const h=this.hctx; h.save(); h.setTransform(1,0,0,1,0,0); h.drawImage(this.heightBase,0,0); h.globalAlpha=0.5; h.fillStyle='#fff'; h.fillRect(rx0>>1,ry0>>1,(rx1-rx0)>>1,(ry1-ry0)>>1);   // the plate presses its mark into the damp paper
        h.globalAlpha=0.6; h.strokeStyle='#000'; h.lineWidth=1.2; h.strokeRect((rx0>>1)-0.5,(ry0>>1)-0.5,((rx1-rx0)>>1)+1,((ry1-ry0)>>1)+1); h.restore(); }
    return; }
};
Engine.prototype._etchPrint=function(){ // pull a proof: ink from the plate onto damp paper
  const et=this.et, W=this.pw, H=this.ph, n=W*H, [rx0,ry0,rx1,ry1]=et.rect, S=this.S;
  const inked=et.inked>0, film=et.inked>1?et.film:(inked?0.9:0);
  // how open each spot of the plate is: broad bitten areas get wiped clean except near their edges
  const O=new Float32Array(n); for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; O[i]=et.Dl[i]>0.02?1:0; }
  boxBlur(O,W,H,Math.max(2,3.2*S),rx0,ry0,rx1,ry1);
  const Qb=et.Dq.slice(); boxBlur(Qb,W,H,Math.max(1,1.5*S),rx0,ry0,rx1,ry1);   // aquatint pits are tiny: at arm's length the grain merges toward tone
  const D=new Float32Array(n);
  if(inked) for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x, o=O[i], open=o<0.55?0:o>0.95?1:(o-0.55)/0.4;
    const hold=et.Dl[i]*(1-0.82*open*open*(3-2*open));
    let v=1-Math.exp(-(hold*4.2+(et.Dq[i]*0.35+Qb[i]*0.65)*2.3+et.B[i]*0.55));
    D[i]=clamp(v+film*(0.75+0.5*et.grain[i])*(1-v),0,1); }
  const B=et.B.slice(); boxBlur(B,W,H,Math.max(1,1.4*S),rx0,ry0,rx1,ry1);   // the burr prints as a soft velvet beside the line
  if(inked) for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x; D[i]=1-(1-D[i])*(1-clamp(B[i]*0.75,0,0.8)); }
  { const D2=D.slice(); for(let y=ry0+1;y<ry1-1;y++) for(let x=rx0+1;x<rx1-1;x++){ const i=y*W+x; D[i]=D2[i]*0.6+(D2[i-1]+D2[i+1]+D2[i-W]+D2[i+W])*0.1; } }   // ink spreads a hair into damp paper
  const c=et.prctx; c.save(); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='copy'; c.drawImage((!this.etchNative&&et.paper)?et.paper:this.groundC,0,0); c.restore();
  const img=c.getImageData(0,0,W,H), d=img.data, ink=et.ink;
  for(let y=ry0;y<ry1;y++) for(let x=rx0;x<rx1;x++){ const i=y*W+x, j=i*4, v=D[i];
    const tooth=this.T?this.T[i]:0.5, q=v*(0.92+0.12*(tooth-0.5));   // pressed hard into damp paper: ink sits crisp, a little tooth shows
    const sm=1.012; d[j]=clamp(d[j]*sm,0,255); d[j+1]=clamp(d[j+1]*sm,0,255); d[j+2]=clamp(d[j+2]*sm,0,255);   // calendered smooth under the plate
    d[j]=lerp(d[j],ink[0],q); d[j+1]=lerp(d[j+1],ink[1],q); d[j+2]=lerp(d[j+2],ink[2],q); }
  c.putImageData(img,0,0);
  // the plate mark: a shadowed crease along the bevelled edge
  c.save(); c.globalCompositeOperation='multiply'; c.strokeStyle='rgba(120,110,96,0.55)'; c.lineWidth=1.3*S; c.strokeRect(rx0-0.6*S,ry0-0.6*S,rx1-rx0+1.2*S,ry1-ry0+1.2*S);
  c.strokeStyle='rgba(150,140,124,0.3)'; c.lineWidth=3*S; c.strokeRect(rx0-2.2*S,ry0-2.2*S,rx1-rx0+4.4*S,ry1-ry0+4.4*S); c.restore();
  c.save(); c.globalCompositeOperation='screen'; c.strokeStyle='rgba(255,255,255,0.35)'; c.lineWidth=1*S; c.beginPath(); c.moveTo(rx0+1.2*S,ry1-1.2*S); c.lineTo(rx0+1.2*S,ry0+1.2*S); c.lineTo(rx1-1.2*S,ry0+1.2*S); c.stroke(); c.restore();
  return D; };

