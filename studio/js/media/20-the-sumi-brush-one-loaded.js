/* ---------- the sumi brush: one loaded brush on absorbent paper ----------
   {m:'ink', t:'sumi', c, s:radius, p, w:[pressure], l:load (1 full), bl?:how much the paper drinks (default by ground)}
   Worked pixel by pixel from where each pixel lies against the stroke: how far along it (s) and how far across (u, -1..1).
   The body is dense, nearly flat black while the brush is wet. As the load is spent, the brush's hairs separate into
   lanes, each running dry at its own moment and catching again, so the paper shows through in streaks along the stroke
   (flying white); in the driest part what ink is left catches only the raised fibres. Where the brush is wet and slow,
   above all where it first touches down, ink runs out into the paper's fibres past the edge, feathered and paler.
   Every pixel is owned by one sample and drawn once, in the step that reaches it, so a stroke drawn live in many steps
   is the same as one drawn at once. */
const _sh=(k,s)=>{ const v=Math.sin(k*127.1+s*311.7)*43758.5453; return v-Math.floor(v); };
const _vn2=(x,y,s)=>{ const ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy, ux=fx*fx*(3-2*fx), uy=fy*fy*(3-2*fy);
  const h=(a,b)=>_sh(a*57.0+b*113.0,s); return lerp(lerp(h(ix,iy),h(ix+1,iy),ux),lerp(h(ix,iy+1),h(ix+1,iy+1),ux),uy); };
Engine.prototype._init_sumi=function(st){
  const L0=(st.s.l==null?1:st.s.l);
  st.reach=Math.max(0.05,L0)*900*this.S*(0.7+0.3*st.r/(20*this.S));
  st.layerA=0; st.comp='source-over'; st.seedS=((st.s.d!=null?st.s.d:7)%9973)+0.5;
  st.drink=st.s.bl!=null?st.s.bl:((GROUNDS[this.groundName]||{}).kind==='fibre'?0.3:0.1);
};
Engine.prototype._draw_sumi=function(st,i0,i1){
  const S=st.samples, n=st.n, r=st.r, sd=st.seedS, last=(i1>=n-1);
  const iEnd=last?n-1:i1-1; if(iEnd<i0) return;
  const loadAt=i=>clamp(1-S[i].d/st.reach,0,1), dryOf=ld=>clamp((0.62-ld)/0.62,0,1);
  const K=15, T=this.T, W=this.pw, H=this.ph;
  // the region this step can touch
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const pad=r*1.9+3;
  for(let i=i0;i<=iEnd;i++){ const q=S[i]; if(q.x<x0)x0=q.x; if(q.y<y0)y0=q.y; if(q.x>x1)x1=q.x; if(q.y>y1)y1=q.y; }
  x0=Math.max(0,Math.floor(x0-pad)); y0=Math.max(0,Math.floor(y0-pad)); x1=Math.min(W,Math.ceil(x1+pad)); y1=Math.min(H,Math.ceil(y1+pad));
  const bw=x1-x0, bh=y1-y0; if(bw<=0||bh<=0) return;
  const img=this.lctx.getImageData(x0,y0,bw,bh), D=img.data, col=st.rgb;
  const put=(x,y,a)=>{ const xi=x|0, yi=y|0; if(xi<x0||yi<y0||xi>=x1||yi>=y1) return; const j=((yi-y0)*bw+(xi-x0))*4, v=Math.round(clamp(a,0,1)*255);
    if(v>D[j+3]){ D[j]=col[0]; D[j+1]=col[1]; D[j+2]=col[2]; D[j+3]=v; } };
  const tooth=(x,y)=>{ if(!T) return 0.5; const xi=clamp(x|0,0,W-1), yi=clamp(y|0,0,H-1); return T[yi*W+xi]; };
  const dens=(i,dist,u,x,y)=>{   // ink at a pixel `dist` px from the stroke's axis at sample i (u: signed, -1..1 at the edge)
    const q=S[i], hw=Math.max(0.5,r*q.p), ld=loadAt(i), dr=dryOf(ld), sAl=q.d/(r*7);
    const a=Math.abs(u);
    // the edge: the hairs' tips make it a little ragged, more so as the brush dries
    const edge=1+0.05*(_vn2(q.d/(r*0.22),u>0?3.1:7.7,sd)-0.5)*2-0.06*dr*_vn2(q.d/(r*0.5),u>0?11:13,sd);
    const out=dist-hw*edge;
    let body=0;
    if(out<0.6){
      const lane=(u+1)*K/2;
      const g=0.62*_vn2(lane,sAl,sd)+0.38*_vn2(lane*2.3+5.1,sAl*1.7,sd+3)-0.13*Math.pow(a,3);
      let cov=clamp((g-(dr*0.98-0.08))/0.06+0.5,0,1);
      if(dr>0.45){ const t=tooth(x,y); cov*=lerp(1,clamp((t-0.42)/0.1,0,1),clamp((dr-0.45)/0.5,0,1)*0.8); }
      const tone=(0.96-0.05*dr)*(1+0.05*(_vn2(lane*0.6,q.d/(r*5),sd+9)-0.5));
      body=cov*tone*clamp(0.6-out,0,1);
    }
    // the paper drinks: wet ink runs out into the fibres, most where the brush first touched down
    let bleed=0;
    if(out>-1 && ld>0.2){
      const start=Math.exp(-q.d/(r*0.9)), b=r*st.drink*Math.pow(ld,2.2)*(0.45+0.55*q.p)*(1+1.6*start);
      // ink travels along the paper's fibres: where a fibre lies, it carries ink further, in whiskers
      const fib=tooth(x,y), whisk=clamp((fib-0.5)/0.12,0,1), reach=b*(0.35+1.5*whisk)*(0.75+0.5*_vn2(q.d/(r*0.3),u>0?17:19,sd));
      if(out<reach){ const k=1-Math.max(0,out)/Math.max(0.5,reach); bleed=ld*(0.34+0.2*whisk)*Math.pow(k,0.6); }
    }
    return Math.max(body,bleed);
  };
  const reachMax=r*st.drink*2.6+1.5;
  for(let i=i0;i<=iEnd;i++){ for(const half of (i<n-1?[0,0.5]:[0])){
      const q=S[i], q2=S[Math.min(n-1,i+1)], qx=lerp(q.x,q2.x,half), qy=lerp(q.y,q2.y,half), th=q.th, nx=-Math.sin(th), ny=Math.cos(th);
      const hw=Math.max(0.5,r*q.p), R=hw*1.08+reachMax;
      for(let t=-R;t<=R;t+=0.5){ const x=qx+nx*t, y=qy+ny*t; put(x,y,dens(i,Math.abs(t),t/hw,x,y)); }
      if(i===0){ // the brush's head where it first touched down: rounded behind the first sample
        const tx=Math.cos(th), ty=Math.sin(th);
        for(let b=0.5;b<=R;b+=0.5) for(let t=-R;t<=R;t+=0.5){ const dist=Math.hypot(b,t); if(dist>R) continue; const x=qx-tx*b+nx*t, y=qy-ty*b+ny*t; put(x,y,dens(0,dist,t/hw,x,y)); } }
  } }
  this.lctx.putImageData(img,x0,y0);
};
/* one closed outline (left side forward, right side back) */
Engine.prototype._ribbon=function(c,st,i0,i1,wf,useEdges,fixedAng){
  const S=st.samples, L=[], R=[], step=i1-i0>400?2:1;
  for(let i=i0;i<=i1;i+=step){
    const q=S[i], w=wf(i); let ca,sa;
    if(fixedAng!=null){ ca=Math.cos(fixedAng); sa=Math.sin(fixedAng); }
    else if(useEdges && st.s.ang!=null){ const a=st.s.ang*Math.PI/180; ca=Math.cos(a); sa=Math.sin(a); }
    else { const a=q.th+Math.PI/2; ca=Math.cos(a); sa=Math.sin(a); }
    L.push(q.x+ca*w,q.y+sa*w); R.push(q.x-ca*w,q.y-sa*w);
    if(i+step>i1 && i!==i1){ i=i1-step; }
  }
  c.moveTo(L[0],L[1]); for(let k=2;k<L.length;k+=2) c.lineTo(L[k],L[k+1]);
  for(let k=R.length-2;k>=0;k-=2) c.lineTo(R[k],R[k+1]);
  c.closePath();
};
/* a band of the ribbon between fractions lo and hi across the brush (-1 = left edge, 1 = right edge) */
Engine.prototype._ribbonPart=function(c,st,i0,i1,wf,lo,hi){
  const S=st.samples, L=[], R=[], step=Math.max(1,Math.round(st.r*0.25));
  for(let i=i0;i<=i1;i+=step){ const q=S[i], w=wf(i);
    const a=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
    L.push(q.x+ca*w*lo,q.y+sa*w*lo); R.push(q.x+ca*w*hi,q.y+sa*w*hi);
    if(i+step>i1 && i!==i1) i=i1-step; }
  if(L.length<4) return;
  c.moveTo(L[0],L[1]); for(let k=2;k<L.length;k+=2) c.lineTo(L[k],L[k+1]);
  for(let k=R.length-2;k>=0;k-=2) c.lineTo(R[k],R[k+1]); c.closePath();
};
Engine.prototype._draw_bristle=function(st,i0,i1){
  const n=st.n, S=st.samples, r=st.r, t=st.t, A=this.sctx, Bc=this.lctx;
  const midI=(i0+i1)>>1, load=clamp(1-S[midI].d/st.reach,0,1);
  const alpha=st.a*(0.42+0.58*load);
  if(st.M.mix>0){ // wet-into-wet: the brush picks up paint just ahead of it
    const ahead=S[Math.min(n-1,i1+Math.round(r*0.7))];
    try{ const px=clamp(ahead.x|0,0,this.pw-1), py=clamp(ahead.y|0,0,this.ph-1);
      const d=this.ctx.getImageData(px,py,1,1).data, gi=(py*this.pw+px)*4, g=this.gdata;
      const wv=this.v2?this.wetAt(px,py):1;
      const wet=this.v2?wv>0.2:(Math.abs(d[0]-g[gi])+Math.abs(d[1]-g[gi+1])+Math.abs(d[2]-g[gi+2])>24); // only wet paint mixes in, not bare ground
      // wet paint tints the brush but never replaces its color: at most ~35% of the way to what lies beneath
      const k=wet?clamp(st.M.mix*0.25*(i1-i0)/Math.max(6,r),0,0.2)*(this.v2?wv:1):0;
      if(this.v10 && PAINTS[st.m]){ // the brush takes up paint as paint: a little of what it passes mixes into its load
        st.cur=PIG.mixRgb(st.cur, wet?PIG.mixRgb(st.rgb,d,0.35):st.rgb, wet?k:0.15);
        if(st.cur2) st.cur2=PIG.mixRgb(st.cur2, wet?PIG.mixRgb(st.rgb2,d,0.35):st.rgb2, wet?k:0.15);
      } else {
      st.cur=st.cur.map((v,j)=>{ const target=wet?lerp(st.rgb[j],d[j],0.35):st.rgb[j]; return lerp(v,target,wet?k:0.15); });
      if(st.cur2) st.cur2=st.cur2.map((v,j)=>{ const target=wet?lerp(st.rgb2[j],d[j],0.35):st.rgb2[j]; return lerp(v,target,wet?k:0.15); });
      }
    }catch(e){}
  }
  const roundish=(t==='round'||t==='brush');
  const v3ink=this.v3 && st.m==='ink', dryAt=i=>v3ink?clamp((0.7-clamp(1-S[i].d/st.reach,0,1))/0.7,0,1):0, dry=dryAt(midI);
  if(v3ink) this._inkBleed(st,i0,i1);
  if(st.layerA>0){
    A.globalCompositeOperation='source-over'; A.globalAlpha=1; A.fillStyle=rgbCss(st.cur);
    const wf=i=>{ let w=r*S[i].p*(roundish?0.78:0.96)*(0.62+0.38*load); if(t==='filbert') w*=0.75+0.25*S[i].p; if(v3ink){ const d=dryAt(i); if(d>0) w*=1-0.3*d; } return w; };
    if(st.cur2){   // double-loaded body: each colour on its own half, overlapping a little down the middle
      for(const [col,lo,hi] of [[st.cur,-1,0.12],[st.cur2,-0.12,1]]){ A.fillStyle=rgbCss(col); A.beginPath(); this._ribbonPart(A,st,Math.max(0,i0-2),i1,wf,lo,hi); A.fill('nonzero'); }
    } else {
    A.beginPath(); this._ribbon(A,st,v3ink?i0:Math.max(0,i0-2),i1,wf,true);
    if(roundish){ for(const i of [i0===0?0:-1, i1>=n-1?n-1:-1]) if(i>=0){ const q=S[i]; A.moveTo(q.x+wf(i),q.y); A.arc(q.x,q.y,wf(i),0,Math.PI*2); } }
    A.fill('nonzero');
    }
  }
  Bc.lineCap='butt'; Bc.lineJoin='round'; Bc.globalCompositeOperation='source-over';
  const h=this.hctx, imp=st.M.impasto||0;
  if(imp>0){ h.setTransform(0.5,0,0,0.5,0,0); h.lineCap='butt'; h.lineJoin='round'; h.strokeStyle='#fff'; h.globalCompositeOperation='source-over'; }
  for(const b of st.B){
    const active = v3ink ? (load+0.04 > b.th*1.35) : (load+0.12 > b.th*(st.m==='watercolor'?1.2:1));
    const pts=[];
    for(let i=i0;i<=i1;i++){
      const q=S[i], hw=r*q.p;
      if(t==='filbert' && Math.abs(b.u)>0.5+0.5*q.p) continue;
      const ang=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2, ca=Math.cos(ang), sa=Math.sin(ang);
      // pressed hard, the outer bristles fan out, each its own amount, and wander as they go
      const press=(this.v8 && st.fam==='bristle' && !v3ink)?Math.max(0,q.p-0.95):0;
      const sp=1+press*1.4*Math.abs(b.u)*(0.35+1.3*b.th), wan=press?Math.sin(q.d*0.045/this.S+b.th*40)*hw*0.09*press*Math.abs(b.u):0;
      const ox=b.u*hw*sp+wan, oy=b.v*hw;
      pts.push(q.x+ca*ox-sa*oy, q.y+sa*ox+ca*oy);
    }
    if(pts.length<4){ b.last=null; continue; }
    if(!active){
      b.last=[pts[pts.length-2],pts[pts.length-1]]; continue; }
    const lw=Math.max(0.7,b.w*r*(0.6+0.6*S[midI].p));
    Bc.globalAlpha=clamp((v3ink?st.a*(0.7+0.3*load):alpha*st.brA)*(0.55+0.45*b.k),0,1); Bc.strokeStyle=rgbCss(shade(st.cur2?st.cur.map((v,j)=>lerp(v,st.cur2[j],clamp((b.u+1)/2,0,1))):st.cur,b.k)); Bc.lineWidth=lw;
    Bc.beginPath(); if(b.last){ Bc.moveTo(b.last[0],b.last[1]); Bc.lineTo(pts[0],pts[1]); } else Bc.moveTo(pts[0],pts[1]);
    for(let k=2;k<pts.length;k+=2) Bc.lineTo(pts[k],pts[k+1]);
    Bc.stroke();
    if(imp>0){ h.globalAlpha=clamp(imp*(0.4+0.6*load)*S[midI].p,0,1); h.lineWidth=lw;
      h.beginPath(); if(b.last) h.moveTo(b.last[0],b.last[1]); else h.moveTo(pts[0],pts[1]); for(let k=0;k<pts.length;k+=2) h.lineTo(pts[k],pts[k+1]); h.stroke(); }
    b.last=[pts[pts.length-2],pts[pts.length-1]];
  }
  Bc.globalAlpha=1;
  if(v3ink) this._flyingWhite(st,i0,i1,dryAt);
  else if(this.v7 && (st.m==='oil'||st.m==='acrylic'||st.m==='gouache')){
    // the last third of a load: the brush skips, and what paint is left sits on the tops of the canvas
    const runOut=i=>clamp((0.38-clamp(1-S[i].d/st.reach,0,1))/0.38,0,1);
    if(runOut(i0)>0.02||runOut(i1)>0.02) this._flyingWhite(st,i0,i1,i=>Math.max(0,runOut(i)-st.dry0));
    if(st.dry0>0.02 && i1>=n-1){ this._dryBrush(st); return {full:true}; }   // recomposite the whole stroke once its dry brush is laid
  }
};

