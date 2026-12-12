/* ---------- pen (ink) ---------- */
Engine.prototype._init_pen=function(st){ st.layerA=st.a*0.94; st.comp='source-over'; };
Engine.prototype._draw_pen=function(st,i0,i1){
  const S=st.samples, A=this.sctx;
  A.globalCompositeOperation='source-over'; A.globalAlpha=1; A.fillStyle=rgbCss(st.rgb); A.beginPath();
  const wf=i=>Math.max(0.35,st.r*S[i].p);
  if(st.r>4*this.S){ // a wide nib: a dense run of round stamps, all wound the same way, so nothing cancels and curves stay round
    const step=Math.max(1,Math.round(st.r*0.18));
    for(let i=i0;;i+=step){ const k=Math.min(i,i1), q=S[k], w=wf(k); A.moveTo(q.x+w,q.y); A.arc(q.x,q.y,w,0,Math.PI*2); if(k>=i1) break; }
    A.fill('nonzero'); return;
  }
  if(this.v5){ // physics 5: redraw the line so far through the touched area, so a thin line painted in many steps has no darker beads where the steps join
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let i=Math.max(0,i0-2);i<=i1;i++){ const q=S[i]; x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); }
    const pd=st.r*1.8+6; A.save(); A.beginPath(); A.rect(x0-pd,y0-pd,x1-x0+2*pd,y1-y0+2*pd); A.clip(); A.clearRect(x0-pd,y0-pd,x1-x0+2*pd,y1-y0+2*pd);
    A.beginPath(); let lo=0; if(!this.v8) for(let i=i1;i>0;i--){ const q=S[i]; if(q.x<x0-pd-st.r*3||q.x>x1+pd+st.r*3||q.y<y0-pd-st.r*3||q.y>y1+pd+st.r*3){ lo=i; break; } }   // only the part of the line that can reach the area
    this._ribbon(A,st,lo,i1,wf,false); A.fill('nonzero');
    A.beginPath(); const qe=S[i1]; A.moveTo(qe.x+wf(i1),qe.y); A.arc(qe.x,qe.y,wf(i1),0,Math.PI*2); const p0=S[0]; A.moveTo(p0.x+wf(0),p0.y); A.arc(p0.x,p0.y,wf(0),0,Math.PI*2); A.fill('nonzero');
    A.restore(); return; }
  this._ribbon(A,st,Math.max(0,i0-2),i1,wf,false); A.fill('nonzero');
  A.beginPath(); const q=S[i1]; A.moveTo(q.x+wf(i1),q.y); A.arc(q.x,q.y,wf(i1),0,Math.PI*2);
  if(i0===0){ const p=S[0]; A.moveTo(p.x+wf(0),p.y); A.arc(p.x,p.y,wf(0),0,Math.PI*2); }
  A.fill('nonzero');
};

