/* ---------- typewriter: a line of keystrikes through an inked ribbon ----------
   stroke: {m:'type', c:ink, s:em size (15.7 = pica), p:[x, baseline y], ch:'text', pitch?, w?:[pressure per char], a?}
   Each key has its own slight misalignment and weight, fixed for the whole machine, as on a real typewriter. */
function keyHash(c){ const r=mulberry32((c.codePointAt(0)*2654435761)>>>0); return {dy:(r()-0.5)*0.07, rot:(r()-0.5)*0.035, weight:r(), dx:(r()-0.5)*0.06}; }
Engine.prototype._ribbonTile=function(){
  const S=this.S, n=Math.max(16,Math.round(12*S)), c=this.cc(n,n), x=c.getContext('2d'), id=x.createImageData(n,n), d=id.data, rng=mulberry32(4242);
  const per=Math.max(1.6,1.15*S);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const w=0.5+0.5*Math.sin(i*Math.PI*2/per)*Math.sin(j*Math.PI*2/per+0.6), k=(j*n+i)*4;
    d[k]=d[k+1]=d[k+2]=255; d[k+3]=clamp((0.7+0.28*w+0.22*(rng()-0.5)),0,1)*255; }
  x.putImageData(id,0,0); this._ribbonC=c; this._ribbonPat=this.tctx.createPattern(c,'repeat');
};
Engine.prototype._prepType=function(s,idx){
  const S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0);
  const em=s.s||15.7, pitch=s.pitch||em*0.6, P=s.p||[0,0], x0=P[0]||0, y0=P[1]||0;
  const chars=Array.from(String(s.ch||''));
  const strikes=[];
  chars.forEach((c,i)=>{ if(c===' ') return; const kh=keyHash(c), pw=(s.w&&s.w[i]!=null)?s.w[i]:1;
    strikes.push({c,i,x:x0+i*pitch+kh.dx*pitch+(rng()-0.5)*0.05*pitch,y:y0+kh.dy*em+(rng()-0.5)*0.025*em,rot:kh.rot+(rng()-0.5)*0.012,p:clamp(pw*(0.86+0.24*rng())*(0.92+0.16*kh.weight),0.15,1.5),ox:rng()*64,oy:rng()*64}); });
  const n=Math.max(1,chars.length);
  const samples=[]; for(let i=0;i<n;i++) samples.push({x:(x0+i*pitch+pitch*0.5)*S,y:(y0-em*0.3)*S,d:i,p:1,th:0});
  const st={s,m:'type',t:'key',fam:'type',rng,r:em*S*0.5,a:s.a==null?0.92:clamp(s.a,0,1),rgb:hexRgb(s.c||'#1d1b1e'),M:MEDIA.type,em,pitch,chars,strikes,k:0,samples,n,len:n*12*S,x0,y0};
  st.box=[x0*S,(y0-em)*S,(x0+n*pitch)*S,(y0+em*0.35)*S];
  return st;
};
Engine.prototype._draw_type=function(st,f0,f1){
  const n=st.chars.length, upto=f1>=1?n:Math.floor(f1*n+1e-6); if(st.k>=st.strikes.length||st.strikes[st.k].i>=upto) return;
  if(!this._ribbonPat) this._ribbonTile();
  const S=this.S, c=this.ctx, T=this.tctx, px=st.em*S, cell=Math.min(this.tmp.width,Math.ceil(px*1.7)), bx=px*0.35, by=px*1.15;
  const font=px.toFixed(2)+'px '+Engine.TYPE_FONT, ink=rgbCss(st.rgb), h=this.hctx;
  while(st.k<st.strikes.length && st.strikes[st.k].i<upto){
    const k=st.strikes[st.k++];
    T.setTransform(1,0,0,1,0,0); T.globalAlpha=1; T.globalCompositeOperation='source-over'; T.clearRect(0,0,cell,cell);
    T.font=font; T.textBaseline='alphabetic'; T.textAlign='left'; T.fillStyle=ink;
    const cx=bx+px*0.3, cy=by-px*0.33; T.translate(cx,cy); T.rotate(k.rot); T.translate(-cx,-cy);
    T.fillText(k.c,bx,by);
    if(k.p>1.05){ T.globalAlpha=clamp((k.p-1.05)*1.6,0,0.7); T.fillText(k.c,bx+0.3*S,by+0.12*S); T.globalAlpha=1; }   // a hard strike spreads a little
    T.setTransform(1,0,0,1,0,0);
    T.globalCompositeOperation='destination-in'; T.translate(-k.ox,-k.oy); T.fillStyle=this._ribbonPat; T.fillRect(k.ox,k.oy,cell,cell); T.setTransform(1,0,0,1,0,0);   // ink only where the ribbon's weave touched
    T.globalCompositeOperation='source-over';
    const dx=k.x*S-bx, dy=k.y*S-by, A=clamp(st.a*Math.min(1,k.p),0,1);
    c.save(); c.globalCompositeOperation='multiply';
    c.globalAlpha=A*0.22; c.drawImage(this.tmp,0,0,cell,cell,dx+0.35*S*0.6,dy+0.25*S*0.6,cell,cell);   // a faint halo where ink wicks into the fibres
    c.globalAlpha=A; c.drawImage(this.tmp,0,0,cell,cell,dx,dy,cell,cell);
    c.restore();
    h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.globalCompositeOperation='source-over'; h.globalAlpha=clamp(0.3*k.p,0,0.45); h.fillStyle='#000'; h.font=font;   // the slug dents the paper
    h.translate(k.x*S+px*0.3,k.y*S-px*0.33); h.rotate(k.rot); h.fillText(k.c,-px*0.3,px*0.33); h.restore();
  }
};


