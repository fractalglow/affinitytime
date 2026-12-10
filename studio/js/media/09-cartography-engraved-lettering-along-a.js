/* ---------- cartography: engraved lettering along a path, and folds worn into the sheet ----------
   lettering: {m:'map', t:'letter', ch:'text', p:[path], s:size (cap height units, ~ em*0.7), c:ink, a?, italic?:true,
               track?:extra spacing in ems, align?:'start'|'center'|'spread' (spread fills the whole path)}
              Letters stand on the path and turn with it, as a cartographer letters a river or a range.
   fold:      {m:'map', t:'fold', p:[x0,y0,x1,y1], s?:width (default 5), a?:strength 0-1}
              A crease worn into the sheet: colour rubbed back toward bare paper along the line, a little grime in it,
              and a dent in the surface, as on a map folded and carried in a pocket.
   Contours, hachures, symbols, compass roses and washes are drawn with the ordinary pen, brush and watercolour. */
Engine.prototype._prepMap=function(s,idx){
  const S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0), P=s.p||[0,0,1,0];
  const raw=[]; for(let i=0;i+1<P.length;i+=2) raw.push([P[i]*S,P[i+1]*S]); if(raw.length<2) raw.push([raw[0][0]+1,raw[0][1]]);
  const sm=s.t==='fold'?raw:catmull(raw,false), pts=[{x:sm[0][0],y:sm[0][1],d:0}];
  for(let i=1;i<sm.length;i++){ const a=sm[i-1],b=sm[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L));
    for(let k=1;k<=n;k++) pts.push({x:a[0]+(b[0]-a[0])*k/n,y:a[1]+(b[1]-a[1])*k/n,d:pts[pts.length-1].d+L/n}); }
  for(let i=0;i<pts.length;i++){ const a=pts[Math.max(0,i-4)], b=pts[Math.min(pts.length-1,i+4)]; pts[i].th=Math.atan2(b.y-a.y,b.x-a.x); pts[i].p=1; }
  const len=pts[pts.length-1].d||1, at=d=>{ d=clamp(d,0,len); let lo=0,hi=pts.length-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(pts[m].d<d) lo=m; else hi=m; } return pts[hi]; };
  const st={s,m:'map',t:s.t||'letter',fam:'map',rng,a:s.a==null?(s.t==='fold'?0.7:0.92):clamp(s.a,0,1),rgb:hexRgb(s.c||'#2a2420'),samples:pts,n:pts.length,len,M:{},k:0};
  if(st.t==='letter'){
    const em=(s.s||10)*S/0.68, font=em.toFixed(2)+'px '+(s.italic?Engine.MAP_FONT_IT:Engine.MAP_FONT), T=this.tctx; T.font=font;
    const chars=Array.from(String(s.ch||'')), w=chars.map(c=>T.measureText(c).width), track=(s.track||0)*em;
    let total=w.reduce((a,b)=>a+b,0)+track*Math.max(0,chars.length-1), gap=track, start=0;
    if(this.v4 && s.align!=='spread' && total>len*0.99 && s.fit!==false){ const k=len*0.99/total; for(let i=0;i<w.length;i++) w[i]*=k; gap*=k; total*=k; st.fitted=k;   // too long for its path: letter it smaller rather than pile letters up at the end
      if(typeof console!=='undefined' && k<0.8) console.warn('map lettering "'+String(s.ch).slice(0,30)+'" shrunk to '+Math.round(k*100)+'% to fit its path'); }
    if(s.align==='spread' && chars.length>1){ gap=(len-w.reduce((a,b)=>a+b,0))/(chars.length-1); total=len; }
    else if(s.align==='center') start=(len-total)/2;
    const L=[]; let d=start; chars.forEach((c,i)=>{ const q=at(d+w[i]/2); L.push({c,d:d+w[i]/2,x:q.x,y:q.y,th:q.th,w:w[i],jx:(rng()-0.5)*0.03*em,jy:(rng()-0.5)*0.03*em}); d+=w[i]+gap; });
    st.letters=L; st.font=st.fitted?((em*st.fitted).toFixed(2)+'px '+(s.italic?Engine.MAP_FONT_IT:Engine.MAP_FONT)):font; st.em=em*(st.fitted||1); st.len=Math.max(1,total);
    const xs=L.map(l=>l.x), ys=L.map(l=>l.y); st.box=[Math.min(...xs)-em,Math.min(...ys)-em,Math.max(...xs)+em,Math.max(...ys)+em];
    st.samples=L.length?L.map(l=>({x:l.x,y:l.y,d:l.d,th:l.th,p:1})):pts; st.n=st.samples.length;
  } else {
    st.w=(s.s||5)*S; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of pts){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); }
    st.box=[x0-st.w*3,y0-st.w*3,x1+st.w*3,y1+st.w*3];
  }
  return st;
};
Engine.prototype._draw_map=function(st,f0,f1){
  const c=this.ctx, h=this.hctx;
  if(st.t==='letter'){
    const n=st.letters.length, upto=f1>=1?n:Math.floor(f1*n+1e-6);
    c.save(); c.font=st.font; c.textAlign='center'; c.textBaseline='alphabetic'; c.fillStyle=rgbCss(st.rgb); c.globalCompositeOperation='multiply';
    while(st.k<upto){ const l=st.letters[st.k++];
      c.save(); c.translate(l.x+l.jx,l.y+l.jy); c.rotate(l.th); c.globalAlpha=st.a*0.25; c.fillText(l.c,0.25*this.S,0.2*this.S);   // ink spreading a hair into the paper
      c.globalAlpha=st.a; c.fillText(l.c,0,0); c.restore();
      h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.translate(l.x,l.y); h.rotate(l.th); h.font=st.font; h.textAlign='center'; h.globalAlpha=0.18; h.fillStyle='#000'; h.fillText(l.c,0,0); h.restore();   // the plate presses the letter into the sheet
    }
    c.restore(); return;
  }
  // fold: walk the crease, rubbing colour back toward bare paper, with grime and a cast of shadow along one side
  const S=st.samples, i0=Math.floor(f0*(st.n-1)), i1=Math.floor(f1*(st.n-1)), w=st.w, rng=st.rng;
  for(let i=Math.max(0,i0);i<=i1;i+=2){ const q=S[i], nx=-Math.sin(q.th), ny=Math.cos(q.th);
    const k=st.a*(0.55+0.45*rng()), r=w*(0.4+0.6*rng());
    c.save(); c.globalCompositeOperation='source-over'; c.globalAlpha=0.32*k; c.beginPath(); c.arc(q.x,q.y,r,0,Math.PI*2); c.clip(); c.drawImage(this.groundC,q.x-r,q.y-r,r*2,r*2,q.x-r,q.y-r,r*2,r*2); c.restore();
    if(rng()<0.35){ const rr=w*(0.15+0.5*rng()), ox=(rng()-0.5)*w; c.save(); c.globalAlpha=0.7*k; c.beginPath(); c.arc(q.x+nx*ox,q.y+ny*ox,rr,0,Math.PI*2); c.clip(); c.drawImage(this.groundC,q.x+nx*ox-rr,q.y+ny*ox-rr,rr*2,rr*2,q.x+nx*ox-rr,q.y+ny*ox-rr,rr*2,rr*2); c.restore(); }   // flakes where the colour cracked off
    c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=0.16*k; c.fillStyle='#5a4a36'; c.beginPath(); c.arc(q.x+nx*w*0.75,q.y+ny*w*0.75,w*0.45,0,Math.PI*2); c.fill(); c.restore();   // grime caught in the valley of the fold
    h.save(); h.setTransform(0.5,0,0,0.5,0,0); h.globalAlpha=0.2*k; h.fillStyle='#000'; h.beginPath(); h.arc(q.x,q.y,w*0.4,0,Math.PI*2); h.fill(); h.restore();
  }
};

