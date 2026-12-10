/* ---------- palette knife ---------- */
Engine.prototype._init_knife=function(st){
  st.ang0=(st.s.ang!=null)?st.s.ang*Math.PI/180:st.samples[Math.min(st.n-1,4)].th+Math.PI/2;
  st.streaks=[0,1,2,3].map(()=>({u:(st.rng()-0.5)*1.8,k:0.8+st.rng()*0.4}));
  st.layerA=st.a*0.9; st.comp='source-over';
};
Engine.prototype._draw_knife=function(st,i0,i1){
  const S=st.samples, A=this.sctx, Bc=this.lctx, ca=Math.cos(st.ang0), sa=Math.sin(st.ang0), r=st.r;
  A.globalCompositeOperation='source-over'; A.globalAlpha=1; A.fillStyle=rgbCss(st.rgb);
  A.beginPath(); this._ribbon(A,st,Math.max(0,i0-2),i1,i=>r*S[i].p,false,st.ang0); A.fill('nonzero');
  Bc.lineWidth=Math.max(0.8,r*0.06); Bc.lineCap='butt';
  for(const sk of st.streaks){ Bc.globalAlpha=clamp(st.a*0.35,0,1); Bc.strokeStyle=rgbCss(shade(st.rgb,sk.k)); Bc.beginPath();
    for(let i=Math.max(0,i0-1);i<=i1;i++){ const q=S[i], o=sk.u*r*q.p; if(i===Math.max(0,i0-1)) Bc.moveTo(q.x+ca*o,q.y+sa*o); else Bc.lineTo(q.x+ca*o,q.y+sa*o); } Bc.stroke(); }
  Bc.globalAlpha=1;
  const imp=st.m==='oil'?0.32:st.m==='acrylic'?0.2:0.08, h=this.hctx;
  h.setTransform(0.5,0,0,0.5,0,0); h.strokeStyle='#fff'; h.lineCap='butt';
  h.globalAlpha=imp; h.lineWidth=Math.max(1,r*0.18);
  for(const e of [-1,1]){ h.beginPath(); for(let i=Math.max(0,i0-1);i<=i1;i++){ const q=S[i],o=e*r*q.p*0.92; if(i===Math.max(0,i0-1))h.moveTo(q.x+ca*o,q.y+sa*o); else h.lineTo(q.x+ca*o,q.y+sa*o);} h.stroke(); }
};

