/* ---------- dry media on paper tooth (pastel, charcoal, graphite) ---------- */
Engine.prototype._init_grain=function(st){
  st.dust=[]; const rng=st.rng;
  if(st.m==='charcoal'||st.m==='pastel'){ const k=st.m==='charcoal'?0.05:0.025; const cnt=Math.floor(st.len*k);
    for(let i=0;i<cnt;i++){ const q=st.samples[Math.floor(rng()*st.n)]; st.dust.push({f:q.d/st.len,x:q.x+(rng()-0.5)*st.r*3.2,y:q.y+(rng()-0.5)*st.r*3.2+rng()*st.r,r:0.4+rng()*1.3}); } }
  let ps=0; for(const q of st.samples) ps+=q.p; const pAvg=ps/st.n;
  st.heavy=(st.m==='watercolor')?0.4:st.a*pAvg;
  st.layerA=st.a*(st.M.grainAlpha||0.85)*(0.55+0.45*pAvg);
  st.comp=(st.m==='graphite'||st.m==='watercolor')?'multiply':'source-over';
  st.side=(st.t==='side'||st.t==='dry');
  if(this.pf && (st.m==='pastel'||st.m==='charcoal')){ let f=0,c=0; const stp=Math.max(1,Math.floor(st.n/12)); for(let i=0;i<st.n;i+=stp){ f+=this._pfAt(st.samples[i].x,st.samples[i].y); c++; } st.fillLocal=c?f/c:0; }
};
Engine.prototype._pfAt=function(x,y){ return this.pf[clamp(Math.floor(y/this.ws),0,this.wh-1)*this.ww+clamp(Math.floor(x/this.ws),0,this.ww-1)]; };
Engine.prototype._pfAdd=function(st,amt){ const S=st.samples, ws=this.ws, step=Math.max(1,Math.round(st.r*0.5));
  for(let k=0;k<st.n;k+=step){ const q=S[k], rr=Math.max(1,st.r*q.p)/ws, cx0=q.x/ws, cy0=q.y/ws, a=amt*q.p;
    for(let cy=Math.floor(cy0-rr);cy<=Math.ceil(cy0+rr);cy++) for(let cx=Math.floor(cx0-rr);cx<=Math.ceil(cx0+rr);cx++){ if(cx<0||cy<0||cx>=this.ww||cy>=this.wh) continue; const dx=cx+0.5-cx0, dy=cy+0.5-cy0; if(dx*dx+dy*dy>rr*rr) continue; const i=cy*this.ww+cx; this.pf[i]=Math.min(1,this.pf[i]+a); } } };
Engine.prototype._draw_grain=function(st,i0,i1){
  const S=st.samples, A=this.sctx, Bc=this.lctx, r=st.r;
  A.globalCompositeOperation='source-over'; A.globalAlpha=1; A.fillStyle=rgbCss(st.rgb);
  const side=st.side, step=Math.max(1,Math.round(r*(side?0.15:0.22)));
  A.beginPath();
  for(let i=i0;i<=i1;i+=step){ const q=S[i], rr=r*q.p;
    if(side){ const ang=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2, ca=Math.cos(ang), sa=Math.sin(ang), ln=rr, wd=rr*0.22;
      A.moveTo(q.x+ca*ln-sa*wd,q.y+sa*ln+ca*wd); A.lineTo(q.x-ca*ln-sa*wd,q.y-sa*ln+ca*wd); A.lineTo(q.x-ca*ln+sa*wd,q.y-sa*ln-ca*wd); A.lineTo(q.x+ca*ln+sa*wd,q.y+sa*ln-ca*wd); A.closePath(); }
    else { A.moveTo(q.x+rr,q.y); A.arc(q.x,q.y,rr,0,Math.PI*2); }
  }
  A.fill('nonzero');
  const f0=S[i0].d/st.len, f1=i1>=st.n-1?1.01:S[i1].d/st.len;
  if(st.fillLocal!=null){ // physics 11: colour reaches into the valleys as far as the tooth has been worked, and as hard as the stick is pressed
    Bc.globalAlpha=clamp(0.03+0.5*st.fillLocal+0.22*Math.max(0,st.heavy-0.55),0,0.7)*st.a; Bc.fillStyle=rgbCss(st.rgb); Bc.beginPath();
    for(let i=i0;i<=i1;i+=step){ const q=S[i], rr=r*q.p*(side?1:0.86);
      if(side){ const ang=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2, ca=Math.cos(ang), sa=Math.sin(ang), ln=rr, wd=rr*0.2;
        Bc.moveTo(q.x+ca*ln-sa*wd,q.y+sa*ln+ca*wd); Bc.lineTo(q.x-ca*ln-sa*wd,q.y-sa*ln+ca*wd); Bc.lineTo(q.x-ca*ln+sa*wd,q.y-sa*ln-ca*wd); Bc.lineTo(q.x+ca*ln+sa*wd,q.y+sa*ln-ca*wd); Bc.closePath(); }
      else { Bc.moveTo(q.x+rr,q.y); Bc.arc(q.x,q.y,rr,0,Math.PI*2); } }
    Bc.fill('nonzero');
  } else if(st.m==='pastel' && st.heavy>0.6){ Bc.globalAlpha=clamp((st.heavy-0.6)*0.25,0,0.12); Bc.fillStyle=rgbCss(st.rgb); Bc.beginPath();
    for(let i=i0;i<=i1;i+=step*3){ const q=S[i]; Bc.moveTo(q.x+r*q.p*0.8,q.y); Bc.arc(q.x,q.y,r*q.p*0.8,0,Math.PI*2); } Bc.fill(); }
  if(st.dust.length){ Bc.fillStyle=rgbCss(st.rgb); Bc.globalAlpha=0.32*st.a; Bc.beginPath();
    for(const d of st.dust){ if(d.f>=f0&&d.f<f1){ Bc.moveTo(d.x+d.r,d.y); Bc.arc(d.x,d.y,d.r,0,Math.PI*2); } } Bc.fill(); }
  Bc.globalAlpha=1;
};

