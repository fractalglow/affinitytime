/* ---------- bristle brushes (oil, acrylic, gouache, ink brush, watercolor dry) ---------- */
Engine.prototype._init_bristle=function(st){
  const rng=st.rng, t=st.t, B=[];
  let n=22;
  if(t==='flat'||t==='filbert') n=18; if(t==='fan') n=11; if(st.m==='ink') n=28; if(t==='dry') n=14;
  for(let i=0;i<n;i++){
    let u,v,w;
    if(t==='round'||t==='brush'){ const a=rng()*Math.PI*2, d=Math.sqrt(rng()); u=Math.cos(a)*d; v=Math.sin(a)*d*0.9; w=0.1+rng()*0.12; }
    else if(t==='fan'){ u=(i/(n-1)-0.5)*2.4+(rng()-0.5)*0.08; v=-0.25*u*u+(rng()-0.5)*0.1; w=0.05+rng()*0.04; }
    else { u=(i/(n-1)-0.5)*2+(rng()-0.5)*0.06; v=(rng()-0.5)*0.18; w=(t==='dry'?0.2+rng()*0.18:0.1+rng()*0.09); }
    B.push({u,v,w,k:0.84+rng()*0.32,th:rng()*0.75,last:null});
  }
  st.B=B; st.cur=st.rgb.slice();
  if(this.v8 && st.s.c2){ st.rgb2=hexRgb(st.s.c2); st.cur2=st.rgb2.slice(); }   // double-loaded: c on the brush's left edge (u<0), c2 on its right
  const M=st.M;
  const L0=(st.s.l==null?1:st.s.l), paintV7=this.v7&&(st.m==='oil'||st.m==='acrylic'||st.m==='gouache');
  // physics 7: a low load means a brush wiped nearly dry. It still travels the whole stroke, catching only the tops of the
  // weave from the start (dry0), instead of running out after a few units as it did before.
  st.reach=(paintV7?Math.max(0.6,L0):L0)*(M.reach||800)*this.S*(0.7+0.3*st.r/(20*this.S));
  st.dry0=paintV7?clamp((1-L0)*0.85,0,0.85):0;
  const coreA=(t==='fan'||t==='dry')?0:(st.m==='ink'?0.9:(M.core||0.5));
  st.layerA=st.a*coreA;
  st.brA=M.bristle||0.7;
  st.comp=(st.m==='watercolor')?'multiply':'source-over';
};
Engine.prototype._edges=function(st,i,hw){
  const q=st.samples[i], ang=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2;
  const c=Math.cos(ang),s=Math.sin(ang); return [q.x+c*hw,q.y+s*hw,q.x-c*hw,q.y-s*hw,c,s];
};
/* flying white: as the ink brush runs dry, single bristles stop leaving ink and the paper shows through in
   streaks along the stroke, and what ink is left catches only the paper's high points. Worked in fixed runs
   of samples, each run once, so it looks the same however the stroke is cut up for drawing. */
Engine.prototype._flyingWhite=function(st,i0,i1,dryAt){
  const S=st.samples, n=st.n, r=st.r, RUN=6, seed=(st.s.d!=null?st.s.d:7)%9973, layers=[this.sctx,this.lctx];
  const hsh=k=>{ const v=Math.sin(k*12.9898+seed*78.233)*43758.5453; return v-Math.floor(v); };
  const slow=(x,bi)=>{ const t=x/(RUN*22), a=Math.floor(t), f=t-a, g=f*f*(3-2*f); return lerp(hsh(a*31+bi),hsh((a+1)*31+bi),g); };   // varies along the stroke over ~50 samples
  for(let j=Math.floor(i0/RUN)*RUN;j<i1;j+=RUN){ const j1=Math.min(n-1,j+RUN);
    if(!(j1<=i1 && j1>i0) && !(i1>=n-1 && j1>=n-1 && j>=i0-RUN)) continue;      // each run once: in the step that finishes it
    const d=dryAt((j+j1)>>1); if(d<=0.02) continue;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let i=j;i<=j1;i++){ const q=S[i]; x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); }
    for(const c of layers){ c.save(); c.globalCompositeOperation='destination-out';
      // streaks: lanes across the brush that have run dry, each drying out and catching again along its length
      c.lineCap='butt'; c.lineJoin='round'; c.globalAlpha=1; const M=12;
      for(let k=0;k<M;k++){ const gap=(d*0.78-0.05)-slow((j+j1)/2,k); if(gap<=0) continue;   // a streak opens gradually, so its ends taper
        const off=-1+(k+0.5)*2/M+(hsh(k*7+3)-0.5)*0.9/M, lw=r*2/M*(0.55+0.5*hsh(k*13+1))*clamp(gap/0.18,0.15,1); if(lw<0.4) continue;
        c.lineWidth=lw; c.beginPath();
        for(let i=j;i<=j1;i++){ const q=S[i], hw=r*q.p, a=q.th+Math.PI/2, x=q.x+Math.cos(a)*off*hw, y=q.y+Math.sin(a)*off*hw; if(i===j) c.moveTo(x,y); else c.lineTo(x,y); }
        c.stroke(); }
      // the ink that's left only catches the paper's high points
      c.beginPath(); this._ribbon(c,st,j,j1,i=>Math.max(0.5,r*S[i].p*1.25),false); c.clip();
      c.globalAlpha=clamp(d*0.9,0,0.85); c.fillStyle=this.patLo; c.fillRect(x0-2*r,y0-2*r,x1-x0+4*r,y1-y0+4*r);
      if(c===this.sctx && d>0.6){ c.globalAlpha=clamp((d-0.6)*1.2,0,0.5); c.fillStyle=this.patHi; c.fillRect(x0-2*r,y0-2*r,x1-x0+4*r,y1-y0+4*r); }
      c.restore(); } }
  for(const c of layers){ c.globalCompositeOperation='source-over'; c.globalAlpha=1; }
};
/* physics 7 dry brush, laid once when the stroke ends (so no seams between steps): a brush wiped nearly dry (low `l`)
   leaves paint only where the weave or tooth stands up, and in broken lanes where whole groups of bristles skip. */
Engine.prototype._dryBrush=function(st){
  const S=st.samples, n=st.n, r=st.r, d=st.dry0, layers=[this.sctx,this.lctx], seed=(st.s.d!=null?st.s.d:7)%9973;
  const hsh=k=>{ const v=Math.sin(k*12.9898+seed*78.233)*43758.5453; return v-Math.floor(v); };
  const slow=(x,k)=>{ const t=x/30, a=Math.floor(t), f=t-a, g=f*f*(3-2*f); return lerp(hsh(a*31+k),hsh((a+1)*31+k),g); };
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of S){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); }
  for(const c of layers){ c.save(); c.globalCompositeOperation='destination-out'; c.lineCap='round'; c.lineJoin='round'; c.globalAlpha=1;
    // lanes that skip: each opens and closes along the stroke as the bristles catch and miss
    const M=10;
    for(let k=0;k<M;k++){ const off=-1+(k+0.5)*2/M+(hsh(k*7+3)-0.5)*0.8/M, lw=r*2/M*(0.5+0.6*hsh(k*13+1)); if(lw<0.4) continue;
      c.lineWidth=lw; let open=false;
      for(let i=0;i<n;i++){ const q=S[i], gap=d*0.85-slow(i,k)*0.9, a=q.th+Math.PI/2, hw=r*q.p, x=q.x+Math.cos(a)*off*hw, y=q.y+Math.sin(a)*off*hw;
        if(gap>0){ if(!open){ c.beginPath(); c.moveTo(x,y); open=true; } else c.lineTo(x,y); }
        else if(open){ c.stroke(); open=false; } }
      if(open) c.stroke(); }
    // what is left sits on the high points: clear the low ones
    c.beginPath(); this._ribbon(c,st,0,n-1,i=>Math.max(0.5,r*S[i].p*1.25),false); c.clip();
    c.globalAlpha=clamp(d*0.75,0,0.7); c.fillStyle=this.patLo; c.fillRect(x0-2*r,y0-2*r,x1-x0+4*r,y1-y0+4*r);
    if(d>0.55){ c.globalAlpha=clamp((d-0.55)*0.9,0,0.35); c.fillStyle=this.patHi; c.fillRect(x0-2*r,y0-2*r,x1-x0+4*r,y1-y0+4*r); }
    c.restore(); }
  for(const c of layers){ c.globalCompositeOperation='source-over'; c.globalAlpha=1; }
};
/* ink into wet paper: a soft, ragged halo spreads out from the stroke, wider where the paper is wetter */
Engine.prototype._inkBleed=function(st,i0,i1){
  const S=st.samples, Bc=this.sctx, step=Math.max(2,Math.round(st.r*0.35)), seed=(st.s.d!=null?st.s.d:7)%9973;
  const hsh=k=>{ const v=Math.sin(k*12.9898+seed*78.233)*43758.5453; return v-Math.floor(v); };
  Bc.save(); Bc.globalCompositeOperation='destination-over';
  for(let i=Math.ceil(i0/step)*step;i<=i1;i+=step){ const q=S[i], w=this.wetAt(q.x,q.y); if(w<0.2) continue;
    const base=st.r*q.p, spread=clamp((w-0.2)/0.6,0,1);
    for(let k=0;k<4;k++){ const rr=Math.min(st.r*1.7,base*(1.05+spread*(0.8+0.6*k))*(0.82+0.36*hsh(i*4+k))), ox=(hsh(i*7+k)-0.5)*base*0.5*spread, oy=(hsh(i*11+k)-0.5)*base*0.5*spread;
      Bc.globalAlpha=clamp(st.a*0.2*spread*(1-k*0.18),0,1); Bc.fillStyle=rgbCss(shade(st.rgb,1.25));
      Bc.beginPath(); Bc.arc(q.x+ox,q.y+oy,rr,0,Math.PI*2); Bc.fill(); } }
  Bc.restore();
};

