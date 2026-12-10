/* ---------- woodcut: a stained block is carved, inked with a brayer and printed with a baren ----------
   strokes (print coordinates; the block is drawn as their mirror image):
     {m:'woodcut', t:'draw', p}                  the design drawn on the block in pencil
     {m:'woodcut', t:'knife'|'v'|'u'|'clear', s, p}  carving: removed wood prints nothing
     {m:'woodcut', t:'ink', c}                   rolling ink over the block's surface
     {m:'woodcut', t:'print', c}                 laying paper on the block and rubbing it; the print is pulled at the end
   Reduction printing is just: carve, ink, print, carve more, ink a darker colour, print again. */
Engine.prototype._ensureWood=function(){ if(this.wood) return;
  const W=this.pw,H=this.ph,mk=()=>this.cc(W,H), S=this.S, k=Math.max(0.6,S/1.28);
  const wd=this.wood={view:'block',prints:0};
  ['stained','raw','rawBase','cut','ink','draw','print','t1','t2','grain','brayer'].forEach(n=>wd[n]=mk());
  const rng=mulberry32(4711), n1=octave(rng,W,H,120*k), n2=octave(rng,W,H,9*k), n3=octave(rng,W,H,2.2*k);
  const ctxs=['stained','rawBase','grain','brayer'].map(n=>wd[n].getContext('2d')), ids=ctxs.map(c=>c.createImageData(W,H));
  const RW=hexRgb('#dcbb8e'), RD=hexRgb('#b48858'), ST=hexRgb('#3a302c');
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x, j=i*4;
    // flat-sawn planks: grain lines running across, waving around knots of figure
    const yy=y+38*k*(n1[i]-0.5)*4+6*k*(n2[i]-0.5), ring=0.5+0.5*Math.sin(yy/(5.5*k)+3*n1[i]), g=Math.pow(ring,3);
    const t=clamp(g*0.75+0.25*n3[i],0,1);
    const r=RW.map((v,q)=>v+(RD[q]-v)*t);
    ids[1].data[j]=r[0]; ids[1].data[j+1]=r[1]; ids[1].data[j+2]=r[2]; ids[1].data[j+3]=255;
    const sv=r.map((v,q)=>v+(ST[q]-v)*(0.74+0.08*n3[i]));
    ids[0].data[j]=sv[0]; ids[0].data[j+1]=sv[1]; ids[0].data[j+2]=sv[2]; ids[0].data[j+3]=255;
    // how readily paper takes ink here: the grain prints, and the baren presses unevenly
    const ga=clamp(0.93-0.24*g*(0.6+0.4*n3[i])-0.12*(n1[i]-0.5)-0.18*Math.max(0,n3[i]-0.75),0.25,1);
    ids[2].data[j]=ids[2].data[j+1]=ids[2].data[j+2]=255; ids[2].data[j+3]=ga*255;
    const ba=clamp(0.92+0.05*Math.sin(y/(3.1*k)+n2[i]*2)-0.12*(n2[i]-0.5)*2,0.55,1);
    ids[3].data[j]=ids[3].data[j+1]=ids[3].data[j+2]=255; ids[3].data[j+3]=ba*255; }
  ctxs.forEach((c,q)=>c.putImageData(ids[q],0,0));
  this._woodReset();
};
Engine.prototype._woodReset=function(){ const wd=this.wood, W=this.pw, H=this.ph;
  ['cut','ink','draw'].forEach(n=>wd[n].getContext('2d').clearRect(0,0,W,H));
  const r=wd.raw.getContext('2d'); r.globalCompositeOperation='copy'; r.drawImage(wd.rawBase,0,0); r.globalCompositeOperation='source-over';
  const p=wd.print.getContext('2d'); p.globalCompositeOperation='copy'; p.drawImage(this.groundC,0,0); p.globalCompositeOperation='source-over';
  wd.view='block'; wd.prints=0; this._woodCompose(0,0,W,H); };
Engine.prototype._woodStroke=function(s){ const uw=this.uw, o=Object.assign({},s,{_blk:1});
  if(s.t==='ink'||s.t==='print'){ const P=[], rows=s.t==='ink'?7:5; for(let r=0;r<=rows;r++){ const y=this.uh*(r+0.5)/(rows+1); if(r%2) P.push(uw-30,y,30,y); else P.push(30,y,uw-30,y); } o.p=P; }
  else if(Array.isArray(s.p)) o.p=s.p.map((v,i)=>i%2===0?uw-v:v);
  return o; };
Engine.prototype._init_wood=function(st){ st.done=false; };
Engine.prototype._woodCompose=function(x,y,w,h){
  const wd=this.wood, W=this.pw, H=this.ph; x=Math.max(0,Math.floor(x)); y=Math.max(0,Math.floor(y)); w=Math.min(W-x,Math.ceil(w)); h=Math.min(H-y,Math.ceil(h)); if(w<=0||h<=0) return;
  const c=this.ctx, t=wd.t1.getContext('2d'), hc=this.hctx;
  c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over';
  if(wd.view==='print'){ c.drawImage(wd.print,x,y,w,h,x,y,w,h); c.restore();
    hc.save(); hc.setTransform(1,0,0,1,0,0); hc.globalCompositeOperation='source-over'; hc.drawImage(this.heightBase,x>>1,y>>1,(w>>1)+1,(h>>1)+1,x>>1,y>>1,(w>>1)+1,(h>>1)+1); hc.restore(); return; }
  const layer=(src,op,alpha)=>{ t.save(); t.globalCompositeOperation='copy'; t.globalAlpha=1; t.drawImage(src,x,y,w,h,x,y,w,h); t.globalCompositeOperation=op; t.drawImage(wd.cut,x,y,w,h,x,y,w,h); t.restore(); c.globalAlpha=alpha==null?1:alpha; c.drawImage(wd.t1,x,y,w,h,x,y,w,h); c.globalAlpha=1; };
  if(wd.view==='paperback'){ c.drawImage(this.groundC,x,y,w,h,x,y,w,h); c.globalCompositeOperation='multiply'; layer(wd.ink,'destination-out',0.16); c.restore(); return; }
  c.drawImage(wd.stained,x,y,w,h,x,y,w,h);
  layer(wd.ink,'destination-out');      // ink sits on the surface only
  layer(wd.draw,'destination-out');     // so does the pencil drawing
  layer(wd.raw,'destination-in');       // carved hollows show bare wood
  c.restore();
  const t2=wd.t2.getContext('2d'); t2.save(); t2.globalCompositeOperation='copy'; t2.fillStyle='rgb(196,196,196)'; t2.fillRect(x,y,w,h); t2.globalCompositeOperation='source-over';
  t2.globalCompositeOperation='destination-out'; t2.drawImage(wd.cut,x,y,w,h,x,y,w,h); t2.globalCompositeOperation='destination-over'; t2.fillStyle='rgb(70,70,70)'; t2.fillRect(x,y,w,h); t2.restore();
  hc.save(); hc.setTransform(1,0,0,1,0,0); hc.globalCompositeOperation='source-over'; hc.drawImage(wd.t2,x,y,w,h,x>>1,y>>1,w/2,h/2); hc.restore();
};
Engine.prototype._draw_wood=function(st,f0,f1){
  const wd=this.wood||(this._ensureWood(),this.wood), S=st.samples, n=st.n, t=st.t, Sc=this.S;
  if(t==='ink'||t==='print'){
    if(t==='ink'){ const y0=Math.floor(f0*this.ph), y1=Math.ceil((f1>=1?1.01:f1)*this.ph); if(y1<=y0) return; const ic=wd.ink.getContext('2d');
      if(wd.view!=='block'){ wd.view='block'; this._woodCompose(0,0,this.pw,this.ph); }
      ic.save(); ic.beginPath(); ic.rect(0,y0,this.pw,y1-y0); ic.clip(); ic.globalCompositeOperation='copy'; ic.fillStyle=rgbCss(st.rgb); ic.fillRect(0,y0,this.pw,y1-y0); ic.globalCompositeOperation='destination-in'; ic.drawImage(wd.brayer,0,y0,this.pw,y1-y0,0,y0,this.pw,y1-y0); ic.restore();
      this._woodCompose(0,y0,this.pw,y1-y0); return; }
    if(!st.done && f1<0.82){ if(wd.view!=='paperback'){ wd.view='paperback'; this._woodCompose(0,0,this.pw,this.ph); } return; }
    if(st.done) return; st.done=true;
    // pull the print: ink left on the uncut surface, mirrored onto the paper, through the grain and the baren's pressure
    const a=wd.t1.getContext('2d'), b=wd.t2.getContext('2d'), W=this.pw, H=this.ph, rng=st.rng, dx=(rng()-0.5)*1.2*Sc, dy=(rng()-0.5)*1.2*Sc;
    a.save(); a.globalCompositeOperation='copy'; a.drawImage(wd.ink,0,0); a.globalCompositeOperation='destination-out'; a.drawImage(wd.cut,0,0); a.globalCompositeOperation='destination-in'; a.drawImage(wd.grain,0,0); a.restore();
    b.save(); b.globalCompositeOperation='copy'; b.setTransform(-1,0,0,1,W+dx,dy); b.drawImage(wd.t1,0,0); b.restore();
    const pc=wd.print.getContext('2d'); pc.save(); pc.globalCompositeOperation='multiply'; pc.globalAlpha=0.5; pc.drawImage(wd.t2,0,0); pc.globalCompositeOperation='source-over'; pc.globalAlpha=0.72; pc.drawImage(wd.t2,0,0); pc.restore();
    const ic=wd.ink.getContext('2d'); ic.save(); ic.globalCompositeOperation='destination-out'; ic.globalAlpha=0.5; ic.fillRect(0,0,W,H); ic.restore();   // most of the ink came off on the paper
    wd.prints++; wd.view='print'; this._woodCompose(0,0,W,H); return;
  }
  const i0=Math.floor(f0*(n-1)), i1=Math.max(i0+1,Math.floor(f1*(n-1)));
  if(wd.view!=='block'){ wd.view='block'; this._woodCompose(0,0,this.pw,this.ph); }
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let i=i0;i<=i1;i++){ const q=S[i]; if(q.x<x0)x0=q.x; if(q.y<y0)y0=q.y; if(q.x>x1)x1=q.x; if(q.y>y1)y1=q.y; }
  const pad=st.r*2+4*Sc;
  if(t==='draw'){ const d=wd.draw.getContext('2d'); d.save(); d.strokeStyle='rgba(214,206,190,0.75)'; d.lineWidth=Math.max(1,0.7*Sc); d.lineCap='round'; d.beginPath(); d.moveTo(S[i0].x,S[i0].y); for(let i=i0+1;i<=i1;i++) d.lineTo(S[i].x,S[i].y); d.stroke(); d.restore(); }
  else {
    const cc=wd.cut.getContext('2d'), rng=st.rng; cc.save(); cc.fillStyle='#fff'; cc.beginPath(); this._ribbon(cc,st,Math.max(0,i0-1),i1,i=>Math.max(0.4*Sc,st.r*S[i].p),false); cc.fill();
    if(t==='u'||t==='clear'){ cc.beginPath(); for(let i=i0;i<=i1;i+=Math.max(1,Math.round(st.r*0.35))){ const q=S[i], rr=st.r*q.p*(0.88+0.24*rng()); cc.moveTo(q.x+rr,q.y); cc.arc(q.x,q.y,rr,0,Math.PI*2); } cc.fill(); }   // the gouge's rounded bite scallops the edge
    if(t==='clear'){ cc.globalCompositeOperation='destination-out'; for(let i=i0;i<=i1;i+=Math.max(2,Math.round(st.r*0.9))){ if(rng()<0.07){ const q=S[i], o=(rng()-0.5)*st.r*1.4, a=q.th; cc.beginPath(); cc.ellipse(q.x-Math.sin(a)*o,q.y+Math.cos(a)*o,(1+rng()*2.5)*Sc,(0.5+rng()*0.9)*Sc,a,0,Math.PI*2); cc.fill(); } } }   // chatter: little ridges the gouge skipped
    cc.restore();
    if(t==='u'||t==='clear'){ const r=wd.raw.getContext('2d'); r.save(); r.strokeStyle='rgba(90,60,30,0.16)'; r.lineWidth=0.6*Sc; for(const off of [-0.45,0,0.45]){ r.beginPath(); for(let i=i0;i<=i1;i++){ const q=S[i], a=q.th+Math.PI/2, w=st.r*q.p*off; if(i===i0) r.moveTo(q.x+Math.cos(a)*w,q.y+Math.sin(a)*w); else r.lineTo(q.x+Math.cos(a)*w,q.y+Math.sin(a)*w); } r.stroke(); } r.restore(); }   // tool marks along the cut
  }
  this._woodCompose(x0-pad,y0-pad,x1-x0+pad*2,y1-y0+pad*2);
};
Engine.prototype.paintStroke=function(s,idx){ const st=this.prepare(s,idx); this.render(st,0,1); return st; };

