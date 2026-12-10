/* ---------- masking fluid (watercolor and ink): protected areas stay as they are until unmasked ---------- */
Engine.prototype._init_mask=function(st){ st.layerA=0; };
Engine.prototype._draw_mask=function(st,f0,f1){
  const S=st.samples,n=st.n,i0=Math.floor(f0*(n-1)),i1=Math.max(i0+1,Math.floor(f1*(n-1))), m=this.mkctx;
  m.globalCompositeOperation='source-over'; m.globalAlpha=1; m.fillStyle='#fff'; m.beginPath();
  const step=Math.max(1,Math.round(st.r*0.35));
  for(let i=Math.max(0,i0-step);i<=i1;i+=step){ const q=S[i], w=Math.max(0.8,st.r*q.p); m.moveTo(q.x+w,q.y); m.arc(q.x,q.y,w,0,Math.PI*2); }
  { const q=S[i1], w=Math.max(0.8,st.r*q.p); m.moveTo(q.x+w,q.y); m.arc(q.x,q.y,w,0,Math.PI*2); }
  m.fill('nonzero'); this.maskOn=true;
};
Engine.prototype._init_unmask=function(){};
Engine.prototype._draw_unmask=function(){ this.mkctx.clearRect(0,0,this.pw,this.ph); this.maskOn=false; };
