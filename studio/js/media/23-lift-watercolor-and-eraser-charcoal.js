/* ---------- lift (watercolor) and eraser (charcoal, pastel) ---------- */
Engine.prototype._init_lift=function(st){ st.lastI=0; };
Engine.prototype._draw_lift=function(st,f0,f1){
  const c=this.ctx,S=st.samples,n=st.n,i1=Math.floor(f1*(n-1)), step=Math.max(1,Math.round(st.r*0.35));
  const k=st.a*(st.t==='eraser'?0.5:0.22);
  for(let i=st.lastI+step;i<=i1;i+=step){ const q=S[i], r=st.r*q.p;
    c.save(); c.beginPath(); c.arc(q.x,q.y,r,0,Math.PI*2); c.clip(); c.globalAlpha=clamp(k*q.p,0,1);
    c.drawImage(this.groundC,q.x-r,q.y-r,r*2,r*2,q.x-r,q.y-r,r*2,r*2); c.restore(); st.lastI=i; }
  c.globalAlpha=1;
};

