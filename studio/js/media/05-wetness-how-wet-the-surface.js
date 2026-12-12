/* ---------- wetness: how wet the surface is, cell by cell, and how fast each cell dries ---------- */
const WETNESS={oil:[1,1440],acrylic:[1,12],gouache:[0.9,15],watercolor:[1,6],ink:[0.8,4]};
Engine.prototype.wetAt=function(x,y){ if(!this.v2) return 0; const i=clamp(Math.floor(y/this.ws),0,this.wh-1)*this.ww+clamp(Math.floor(x/this.ws),0,this.ww-1); return this.wet[i]; };
Engine.prototype.dry=function(minutes){ if(!this.v2||!(minutes>0)) return; const w=this.wet,h=this.half; for(let i=0;i<w.length;i++){ if(w[i]>0){ w[i]*=Math.pow(0.5,minutes/h[i]); if(w[i]<0.02) w[i]=0; } } };
Engine.prototype.beginPass=function(p){ if(this.v2) this.dry(p && p.dry!=null ? +p.dry : 2); };
Engine.prototype._deposit=function(st){
  let spec=WETNESS[st.m]; if(!spec) return;
  if(st.fam==='lift') spec=[0.5,spec[1]];
  if(st.fam==='smear'||st.fam==='scratch'||st.fam==='mask'||st.fam==='unmask'||st.fam==='grain') return;
  const [w0,hl]=spec, ws=this.ws, ww=this.ww, wh=this.wh, W=this.wet, Hh=this.half;
  const put=(cx,cy)=>{ if(cx<0||cy<0||cx>=ww||cy>=wh) return; const i=cy*ww+cx; if(W[i]<w0){ W[i]=w0; Hh[i]=hl; } };
  if(st.closed && st.basePoly){ // fill the wash's interior (every ring, even-odd, for a wash with holes)
    const RR=st.holed?st.rings:[st.basePoly], P=st.basePoly, [x0,y0,x1,y1]=st.box;
    for(let cy=Math.floor(y0/ws);cy<=Math.ceil(y1/ws);cy++) for(let cx=Math.floor(x0/ws);cx<=Math.ceil(x1/ws);cx++){
      const px=(cx+0.5)*ws, py=(cy+0.5)*ws; let inside=false;
      for(const Q of RR) for(let i=0,j=Q.length-1;i<Q.length;j=i++){ const a=Q[i],b=Q[j]; if(((a[1]>py)!==(b[1]>py)) && (px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])) inside=!inside; }
      if(inside) put(cx,cy);
    }
    return;
  }
  const S=st.samples, step=Math.max(1,Math.round(st.r*0.5));
  for(let k=0;k<st.n;k+=step){ const q=S[k], rr=Math.max(1,st.r*q.p*1.05)/ws, cx0=q.x/ws, cy0=q.y/ws;
    for(let cy=Math.floor(cy0-rr);cy<=Math.ceil(cy0+rr);cy++) for(let cx=Math.floor(cx0-rr);cx<=Math.ceil(cx0+rr);cx++){ const dx=cx+0.5-cx0, dy=cy+0.5-cy0; if(dx*dx+dy*dy<=rr*rr) put(cx,cy); } }
};
