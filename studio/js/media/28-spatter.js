/* ---------- spatter ---------- */
Engine.prototype._init_spatter=function(st){
  const rng=st.rng, D=[], cnt=st.s.n||60, P=st.s.p||[];
  const pts=[]; for(let i=0;i+1<P.length;i+=2) pts.push([P[i]*this.S,P[i+1]*this.S]);
  if(!pts.length) pts.push([st.samples[0].x,st.samples[0].y]);
  for(const p of pts) for(let k=0;k<cnt;k++){
    const a=rng()*Math.PI*2, d=Math.abs((rng()+rng()+rng()-1.5))*st.r*2.2;
    D.push({x:p[0]+Math.cos(a)*d,y:p[1]+Math.sin(a)*d,r:Math.max(0.5,st.r*(0.03+Math.pow(rng(),3)*0.22)),f:rng()});
  }
  st.dots=D; st.motion=pts.length>1?pts:[pts[0],[pts[0][0]+4,pts[0][1]+2]];
  st.motionLen=1;
};
Engine.prototype._draw_spatter=function(st,f0,f1){
  const c=this.ctx; c.globalCompositeOperation=(st.m==='watercolor'||st.m==='ink')?'multiply':'source-over';
  c.globalAlpha=clamp(st.a*0.85,0,1); c.fillStyle=rgbCss(st.rgb); c.beginPath();
  for(const d of st.dots){ if(d.f>=f0 && (d.f<f1 || f1>=1)){ c.moveTo(d.x+d.r,d.y); c.arc(d.x,d.y,d.r,0,Math.PI*2); } }
  c.fill(); c.globalAlpha=1; c.globalCompositeOperation='source-over';
};

root.StudioEngine=Engine;
if(typeof module!=='undefined' && module.exports) module.exports=Engine;
})(typeof window!=='undefined'?window:globalThis);

