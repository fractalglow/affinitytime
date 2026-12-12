/* ---------- smear / blend / smudge ---------- */
Engine.prototype._init_smear=function(st){ st.lastI=0; const sz=Math.ceil(st.r*2.6)+4; if(this.tmp.width<sz){ this.tmp=this.cc(sz,sz); this.tctx=this.tmp.getContext('2d'); } };
/* Physics 2 blending: soften in place instead of dragging paint along.
   Each dab blurs the paint under the brush (downsample, upsample) and lays it back with a soft
   round falloff. Strength follows how wet the paint is; dry media smudge with only a short carry.
   Masking fluid is respected. */
Engine.prototype._softPatch=function(sz){
  if(!this.sp || this.sp.width<sz){ const n=Math.max(sz,64); this.sp=this.cc(n,n); this.spx=this.sp.getContext('2d'); this.ss=this.cc(n,n); this.ssx=this.ss.getContext('2d'); }
};
/* physics 10 blender: one dab, worked entirely as pigment. Every pixel under the brush is read back as paint; the
   paint is blurred (and a little carried from the last dab); then each pixel moves toward that blur by the dab's
   strength, still as paint, so a hard yellow/blue edge softens through green and never through grey. */
Engine.prototype._kmSoften=function(st,x0,y0,sz,k,carry){
  const n=sz*sz, D=this.ctx.getImageData(x0,y0,sz,sz), I=D.data, Lc=new Float32Array(n*7), c=[0,0,0,0], r=[0,0,0];
  for(let p=0;p<n;p++){ PIG.latent(I[p*4]/255,I[p*4+1]/255,I[p*4+2]/255,c,r); const o=p*7; Lc[o]=c[0]; Lc[o+1]=c[1]; Lc[o+2]=c[2]; Lc[o+3]=c[3]; Lc[o+4]=r[0]; Lc[o+5]=r[1]; Lc[o+6]=r[2]; }
  let Lb=Lc.slice();
  if(carry){ const C=this.ctx.getImageData(carry[0],carry[1],sz,sz).data;
    for(let p=0;p<n;p++){ PIG.latent(C[p*4]/255,C[p*4+1]/255,C[p*4+2]/255,c,r); const o=p*7, w=carry[2];
      Lb[o]+=(c[0]-Lb[o])*w; Lb[o+1]+=(c[1]-Lb[o+1])*w; Lb[o+2]+=(c[2]-Lb[o+2])*w; Lb[o+3]+=(c[3]-Lb[o+3])*w; Lb[o+4]+=(r[0]-Lb[o+4])*w; Lb[o+5]+=(r[1]-Lb[o+5])*w; Lb[o+6]+=(r[2]-Lb[o+6])*w; } }
  const rb=Math.max(1,Math.round(sz/9)), tmp=new Float32Array(n*7);
  const box=(src,dst,horiz)=>{ for(let j=0;j<sz;j++) for(let i=0;i<sz;i++){ const o=(j*sz+i)*7; let cnt=0;
      for(let ch=0;ch<7;ch++) dst[o+ch]=0;
      for(let d=-rb;d<=rb;d++){ const ii=horiz?i+d:i, jj=horiz?j:j+d; if(ii<0||jj<0||ii>=sz||jj>=sz) continue; const q=(jj*sz+ii)*7; for(let ch=0;ch<7;ch++) dst[o+ch]+=src[q+ch]; cnt++; }
      for(let ch=0;ch<7;ch++) dst[o+ch]/=cnt; } };
  for(let pass=0;pass<2;pass++){ box(Lb,tmp,true); box(tmp,Lb,false); }
  const M=this.maskOn?this.mkctx.getImageData(x0,y0,sz,sz).data:null, half=sz/2, e=[0,0,0];
  for(let j=0;j<sz;j++) for(let i=0;i<sz;i++){ const p=j*sz+i, o=p*7, d=Math.hypot(i+0.5-half,j+0.5-half)/half;
    if(d>=1) continue; let w=k*(d<0.55?1-0.15*d/0.55:0.85*(1-(d-0.55)/0.45));   // the brush's soft round falloff
    if(M && M[p*4+3]>0) w*=1-M[p*4+3]/255;
    if(w<0.003) continue;
    c[0]=Lc[o]+(Lb[o]-Lc[o])*w; c[1]=Lc[o+1]+(Lb[o+1]-Lc[o+1])*w; c[2]=Lc[o+2]+(Lb[o+2]-Lc[o+2])*w; c[3]=Lc[o+3]+(Lb[o+3]-Lc[o+3])*w; PIG.evalC(c,e);
    for(let ch=0;ch<3;ch++) I[p*4+ch]=clamp((e[ch]+Lc[o+4+ch]+(Lb[o+4+ch]-Lc[o+4+ch])*w)*255,0,255); }
  this.ctx.putImageData(D,x0,y0);
};
Engine.prototype._draw_soften=function(st,f0,f1){
  const c=this.ctx,S=st.samples,n=st.n,i1=Math.floor(f1*(n-1));
  const dryMedia=(st.m==='pastel'||st.m==='charcoal'||st.m==='graphite');
  const step=Math.max(1,Math.round(st.r*0.45));
  for(let i=st.lastI+step;i<=i1;i+=step){
    const q=S[i], r=Math.max(2,st.r*q.p), sz=Math.min(Math.ceil(r*2)+4,Math.min(this.pw,this.ph));
    const x0=clamp(Math.floor(q.x-sz/2),0,this.pw-sz), y0=clamp(Math.floor(q.y-sz/2),0,this.ph-sz);
    const wv=dryMedia?1:this.wetAt(q.x,q.y);
    const k=st.a*(dryMedia?0.55:0.7)*clamp(wv*1.25,0,1);
    st.lastI=i;
    if(k<0.03) continue;
    if(this.v10 && !dryMedia && (PAINTS[st.m]||st.m==='watercolor')){
      const pq=i>step?S[i-step]:null;
      this._kmSoften(st,x0,y0,sz,clamp(k,0,1),pq?[clamp(Math.floor(pq.x-sz/2),0,this.pw-sz),clamp(Math.floor(pq.y-sz/2),0,this.ph-sz),0.32]:null);
      if(this.v2){ const h=this.hctx; h.setTransform(1,0,0,1,0,0); h.globalAlpha=0.06*k; h.fillStyle='#000'; h.beginPath(); h.arc(q.x/2,q.y/2,r/2,0,Math.PI*2); h.fill(); }
      continue; }
    this._softPatch(sz);
    const small=Math.max(2,Math.round(sz/(dryMedia?4:7))), a=this.ssx, b=this.spx;
    a.globalCompositeOperation='copy'; a.globalAlpha=1; a.imageSmoothingEnabled=true;
    a.drawImage(this.paint,x0,y0,sz,sz,0,0,small,small);
    b.globalCompositeOperation='copy'; b.globalAlpha=1; b.imageSmoothingEnabled=true;
    b.drawImage(this.ss,0,0,small,small,0,0,sz,sz);
    if(i>step){ // a short carry: a little paint comes along with the brush, fading within a few dabs
      const pq=S[i-step]; b.globalCompositeOperation='source-over'; b.globalAlpha=dryMedia?0.25:0.32;
      b.drawImage(this.paint,clamp(Math.floor(pq.x-sz/2),0,this.pw-sz),clamp(Math.floor(pq.y-sz/2),0,this.ph-sz),sz,sz,0,0,sz,sz); b.globalAlpha=1; }
    b.globalCompositeOperation='destination-in';
    const g=b.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(0.55,'rgba(0,0,0,0.85)'); g.addColorStop(1,'rgba(0,0,0,0)');
    b.fillStyle=g; b.fillRect(0,0,sz,sz);
    if(this.maskOn){ b.globalCompositeOperation='destination-out'; b.drawImage(this.maskC,x0,y0,sz,sz,0,0,sz,sz); }
    b.globalCompositeOperation='source-over';
    c.globalCompositeOperation='source-over'; c.globalAlpha=clamp(k,0,1); c.drawImage(this.sp,0,0,sz,sz,x0,y0,sz,sz);
    if(!dryMedia && this.v2){ const h=this.hctx; h.setTransform(1,0,0,1,0,0); h.globalAlpha=0.06*k; h.fillStyle='#000'; h.beginPath(); h.arc(q.x/2,q.y/2,r/2,0,Math.PI*2); h.fill(); }
  }
  c.globalAlpha=1;
};
Engine.prototype._draw_smear=function(st,f0,f1){
  if(this.v2) return this._draw_soften(st,f0,f1);
  const c=this.ctx,S=st.samples,n=st.n,i1=Math.floor(f1*(n-1)), step=Math.max(1,Math.round(st.r*0.3));
  const strength=st.a*(st.m==='charcoal'||st.m==='pastel'?0.55:0.4);
  for(let i=st.lastI+step;i<=i1;i+=step){
    const A=S[i-step],B=S[i], r=st.r*B.p, sz=Math.ceil(r*2)+2;
    const tc=this.tctx; tc.globalCompositeOperation='copy'; tc.globalAlpha=1;
    tc.drawImage(this.paint, A.x-r, A.y-r, sz, sz, 0,0,sz,sz);
    c.save(); c.beginPath(); c.arc(B.x,B.y,r,0,Math.PI*2); c.clip();
    c.globalAlpha=clamp(strength*B.p,0,1); c.drawImage(this.tmp,0,0,sz,sz,B.x-r,B.y-r,sz,sz); c.restore();
    st.lastI=i;
  }
  c.globalAlpha=1;
};

