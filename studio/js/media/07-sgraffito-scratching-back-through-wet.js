/* ---------- sgraffito: scratching back through wet paint to the ground ---------- */
Engine.prototype._init_scratch=function(){};
Engine.prototype._draw_scratch=function(st,f0,f1){
  const c=this.ctx,S=st.samples,n=st.n,i0=Math.floor(f0*(n-1)),i1=Math.max(i0+1,Math.floor(f1*(n-1)));
  let wsum=0,cnt=0; for(let i=i0;i<=i1;i+=4){ wsum+=this.wetAt(S[i].x,S[i].y); cnt++; }
  const wv=this.v2?(cnt?wsum/cnt:0):1, k=clamp(0.12+0.8*wv,0,0.92)*st.a;
  c.save(); c.beginPath(); this._ribbon(c,st,Math.max(0,i0-1),i1,i=>Math.max(0.5,st.r*S[i].p),false); c.clip();
  c.globalAlpha=k; c.drawImage(this.groundC,0,0); c.restore(); c.globalAlpha=1;
  const h=this.hctx; h.setTransform(0.5,0,0,0.5,0,0); h.globalAlpha=0.35*k; h.strokeStyle='#000'; h.lineWidth=Math.max(1,st.r); h.lineCap='round';
  h.beginPath(); h.moveTo(S[i0].x,S[i0].y); for(let i=i0+1;i<=i1;i++) h.lineTo(S[i].x,S[i].y); h.stroke();
};

