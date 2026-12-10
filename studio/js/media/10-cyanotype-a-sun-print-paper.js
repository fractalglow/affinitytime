/* ---------- cyanotype: a sun print. Paper brushed with iron salts, things laid on it, sunlight, then water ----------
   coat:   {m:'cyan', t:'coat', p:[closed area], s?:brush width (default 46), dir?:brush angle in degrees (0 = left to right), a?:load 0-1}
           Sensitizer brushed on with a hake: yellow-green, streaked along the brush, ragged past the edge where bristles ran over.
   lay:    {m:'cyan', t:'lay', id, p:[closed outline], o?:opacity 0-1 (1 opaque; a leaf ~0.6, lace ~0.4), h?:height above the paper
           (units; the higher, the softer its shadow), c?:its colour as it sits there}
   draw:   {m:'cyan', t:'draw', id?, p:[path], s:line width, o?} an opaque line painted on a glass sheet laid flat (h ~0.6)
   paint:  {m:'cyan', t:'paint', id?, p:[closed area], o:0-1} a translucent area painted on the glass: halftones
   move:   {m:'cyan', t:'move', id, p:[dx,dy]} nudge something that is lying there (a breeze, a hand), even between exposures
   lift:   {m:'cyan', t:'lift', id?} take one thing off (all of them, if no id)
   expose: {m:'cyan', t:'expose', n:minutes, a?:sun strength (1 = clear midday), dir?:[x,y] the sun's lean: each unit of height
           throws its shadow this far}. Light accumulates; a sheet exposed twice with things moved between keeps both.
   wash:   {m:'cyan', t:'wash', n?:minutes in water (default 5; a short wash leaves yellow), ox?:true (a splash of peroxide: full depth at once)}
           Unexposed salts wash away to white; exposed ones turn Prussian blue. Everything lying on the sheet is taken off first.
   tone:   {m:'cyan', t:'tone', c?:'tea'|'coffee'|'wine', a?:strength} tannin toning after washing: whites go cream, blues go slate.
   Do the cyanotype before other media on the same sheet: until the wash, the sheet is recomposed from its own record. */
Engine.prototype._ensureCyan=function(){ if(this.cy) return this.cy;
  const hw=Math.ceil(this.pw/2), hh=Math.ceil(this.ph/2), n=hw*hh;
  const tC=this.cc(hw,hh), mC=this.cc(hw,hh);
  this.cy={hw,hh,coat:new Float32Array(n),dose:new Float32Array(n),D:new Float32Array(n),resid:new Float32Array(n),objs:[],phase:'idle',base:null,
    tintC:tC,tctx:tC.getContext('2d',{willReadFrequently:true}),mC,mctx:mC.getContext('2d',{willReadFrequently:true}),dirty:true};
  return this.cy;
};
Engine.prototype._cyReset=function(){ const c=this.cy; c.coat.fill(0); c.dose.fill(0); c.D.fill(0); c.resid.fill(0); c.objs=[]; c.phase='idle'; c.base=null; c.dirty=true; };
Engine.prototype._prepCyan=function(s,idx){
  const cy=this._ensureCyan(), S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0), P=s.p||[];
  const raw=[]; for(let i=0;i+1<P.length;i+=2) raw.push([P[i]*S,P[i+1]*S]);
  const t=s.t||'coat', st={s,m:'cyan',t,fam:'cyan',rng,a:s.a==null?1:clamp(s.a,0,1),rgb:hexRgb(s.c||'#8c857c'),M:{},started:false};
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of raw){ x0=Math.min(x0,q[0]); y0=Math.min(y0,q[1]); x1=Math.max(x1,q[0]); y1=Math.max(y1,q[1]); }
  if(!raw.length){ x0=this.pw*0.4; y0=this.ph*0.4; x1=this.pw*0.6; y1=this.ph*0.6; }
  st.box=[x0,y0,x1,y1]; st.raw=raw;
  // where the hand goes, for the animator: a sweep across the area, or a slow drift over the sheet for sun and water
  const pts=[]; const N=24;
  if(t==='coat'){ const rows=Math.max(2,Math.round((y1-y0)/((s.s||46)*S*0.8))); for(let r=0;r<=rows;r++){ const y=lerp(y0,y1,r/rows); pts.push({x:r%2?x1:x0,y},{x:r%2?x0:x1,y}); } }
  else if(t==='draw'||t==='paint'||t==='lay'){ for(const q of raw) pts.push({x:q[0],y:q[1]}); }
  else for(let k=0;k<=N;k++) pts.push({x:lerp(this.pw*0.3,this.pw*0.7,k/N),y:this.ph*0.5+Math.sin(k/3)*this.ph*0.05});
  if(!pts.length) pts.push({x:x0,y:y0});
  let d=0; st.samples=pts.map((q,i)=>{ if(i) d+=Math.hypot(q.x-pts[i-1].x,q.y-pts[i-1].y); return {x:q.x,y:q.y,d,th:0,p:1}; }); st.n=st.samples.length;
  st.len=t==='expose'?Math.min(2400,(s.n||10)*90)*S:t==='wash'?Math.min(2000,(s.n||5)*260)*S:t==='tone'?1200*S:t==='move'||t==='lift'?160*S:Math.max(120*S,d);
  return st;
};
function cyPoly(ctx,raw,k,dx,dy){ ctx.beginPath(); raw.forEach((q,i)=>{ const x=q[0]*k+dx, y=q[1]*k+dy; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }); ctx.closePath(); }
function boxBlur(A,w,h,r,x0,y0,x1,y1){ // separable box blur, three passes, inside a window
  r=Math.max(1,Math.round(r)); const tmp=new Float32Array(Math.max(x1-x0,y1-y0)+1);
  for(let pass=0;pass<3;pass++){
    for(let y=y0;y<y1;y++){ let acc=0,cnt=0; const row=y*w;
      for(let x=x0;x<Math.min(x1,x0+r);x++){ acc+=A[row+x]; cnt++; }
      for(let x=x0;x<x1;x++){ const xa=x+r, xr=x-r-1; if(xa<x1){ acc+=A[row+xa]; cnt++; } if(xr>=x0){ acc-=A[row+xr]; cnt--; } tmp[x-x0]=acc/cnt; }
      for(let x=x0;x<x1;x++) A[row+x]=tmp[x-x0]; }
    for(let x=x0;x<x1;x++){ let acc=0,cnt=0;
      for(let y=y0;y<Math.min(y1,y0+r);y++){ acc+=A[y*w+x]; cnt++; }
      for(let y=y0;y<y1;y++){ const ya=y+r, yr=y-r-1; if(ya<y1){ acc+=A[ya*w+x]; cnt++; } if(yr>=y0){ acc-=A[yr*w+x]; cnt--; } tmp[y-y0]=acc/cnt; }
      for(let y=y0;y<y1;y++) A[y*w+x]=tmp[y-y0]; }
  }
}
Engine.prototype._cyRaster=function(o,offx,offy){ // an object's opacity as a half-res field, with its penumbra
  const r0=Math.max(0.6,o.h*this.S*0.5*0.55);
  if(this.v4 && r0>=4) return this._cyRasterCoarse(o,offx,offy,r0);   // a soft shadow: work it out at quarter size, then spread it back
  const cy=this.cy, hw=cy.hw, hh=cy.hh, m=cy.mctx;
  m.setTransform(1,0,0,1,0,0); m.clearRect(0,0,hw,hh); m.fillStyle='#fff'; m.strokeStyle='#fff'; m.globalAlpha=1;
  const dx=(o.dx+offx)*0.5, dy=(o.dy+offy)*0.5;
  if(o.kind==='draw'){ m.lineWidth=Math.max(0.6,o.w*0.5); m.lineCap='round'; m.lineJoin='round'; m.beginPath(); o.pts.forEach((q,i)=>{ i?m.lineTo(q[0]*0.5+dx,q[1]*0.5+dy):m.moveTo(q[0]*0.5+dx,q[1]*0.5+dy); }); m.stroke(); }
  else { cyPoly(m,o.raw,0.5,dx,dy); m.fill(); }
  const r=Math.max(0.6,o.h*this.S*0.5*0.55), pad=Math.ceil(r*3)+2;
  const bx0=clamp(Math.floor(o.box[0]*0.5+dx)-pad,0,hw), by0=clamp(Math.floor(o.box[1]*0.5+dy)-pad,0,hh), bx1=clamp(Math.ceil(o.box[2]*0.5+dx)+pad,0,hw), by1=clamp(Math.ceil(o.box[3]*0.5+dy)+pad,0,hh);
  if(bx1<=bx0||by1<=by0) return null;
  const id=m.getImageData(bx0,by0,bx1-bx0,by1-by0).data, A=new Float32Array(hw*hh);
  for(let y=by0;y<by1;y++) for(let x=bx0;x<bx1;x++) A[y*hw+x]=id[((y-by0)*(bx1-bx0)+(x-bx0))*4+3]/255;
  if(r>=1) boxBlur(A,hw,hh,r,bx0,by0,bx1,by1);
  return {A,bx0,by0,bx1,by1};
};
Engine.prototype._cyRasterCoarse=function(o,offx,offy,r0){
  const cy=this.cy, hw=cy.hw, hh=cy.hh, qw=Math.ceil(hw/2), qh=Math.ceil(hh/2), m=cy.mctx;
  m.setTransform(1,0,0,1,0,0); m.clearRect(0,0,qw+2,qh+2); m.fillStyle='#fff'; m.strokeStyle='#fff'; m.globalAlpha=1;
  const dx=(o.dx+offx)*0.25, dy=(o.dy+offy)*0.25;
  if(o.kind==='draw'){ m.lineWidth=Math.max(0.5,o.w*0.25); m.lineCap='round'; m.lineJoin='round'; m.beginPath(); o.pts.forEach((q,i)=>{ i?m.lineTo(q[0]*0.25+dx,q[1]*0.25+dy):m.moveTo(q[0]*0.25+dx,q[1]*0.25+dy); }); m.stroke(); }
  else { cyPoly(m,o.raw,0.25,dx,dy); m.fill(); }
  const r=r0/2, pad=Math.ceil(r*3)+2;
  const qx0=clamp(Math.floor(o.box[0]*0.25+dx)-pad,0,qw), qy0=clamp(Math.floor(o.box[1]*0.25+dy)-pad,0,qh), qx1=clamp(Math.ceil(o.box[2]*0.25+dx)+pad,0,qw), qy1=clamp(Math.ceil(o.box[3]*0.25+dy)+pad,0,qh);
  if(qx1<=qx0||qy1<=qy0) return null;
  const id=m.getImageData(qx0,qy0,qx1-qx0,qy1-qy0).data, Q=new Float32Array(qw*qh);
  for(let y=qy0;y<qy1;y++) for(let x=qx0;x<qx1;x++) Q[y*qw+x]=id[((y-qy0)*(qx1-qx0)+(x-qx0))*4+3]/255;
  if(r>=1) boxBlur(Q,qw,qh,r,qx0,qy0,qx1,qy1);
  const A=new Float32Array(hw*hh), bx0=qx0*2, by0=qy0*2, bx1=Math.min(hw,qx1*2), by1=Math.min(hh,qy1*2);
  for(let y=by0;y<by1;y++){ const fy=clamp(y/2-0.25,0,qh-1), y0=Math.floor(fy), y1=Math.min(qh-1,y0+1), ty=fy-y0;
    for(let x=bx0;x<bx1;x++){ const fx=clamp(x/2-0.25,0,qw-1), x0=Math.floor(fx), x1=Math.min(qw-1,x0+1), tx=fx-x0;
      A[y*hw+x]=(Q[y0*qw+x0]*(1-tx)+Q[y0*qw+x1]*tx)*(1-ty)+(Q[y1*qw+x0]*(1-tx)+Q[y1*qw+x1]*tx)*ty; } }
  return {A,bx0,by0,bx1,by1};
};
Engine.prototype._cyTint=function(){ // the sheet's colour as a half-res multiply layer
  const cy=this.cy, hw=cy.hw, hh=cy.hh, T=this.T, W=this.pw, tc=cy.tctx, img=tc.createImageData(hw,hh), d=img.data;
  const fixed=cy.phase==='fixed', TAU=6;
  for(let y=0;y<hh;y++) for(let x=0;x<hw;x++){ const i=y*hw+x, j=i*4, c=cy.coat[i];
    const tooth=T?T[Math.min(this.ph-1,y*2)*W+Math.min(W-1,x*2)]:0.5;
    let r=255,g=255,b=255;
    if(!fixed){ if(c>0){ const e=1-Math.exp(-cy.dose[i]/TAU);
        const sr=lerp(222,104,e), sg=lerp(220,118,e), sb=lerp(140,128,e), k=c*(0.8+0.25*(0.5-tooth));
        r=lerp(255,sr,k); g=lerp(255,sg,k); b=lerp(255,sb,k); } }
    else { const D=cy.D[i]*(0.93+0.25*(0.55-tooth)), q=clamp(D,0,1.05);
      r=lerp(255,9,q); g=lerp(255,42,q); b=lerp(255,92,q);
      const ry=cy.resid[i]; if(ry>0){ r=lerp(r,r*0.98,ry); g=lerp(g,g*0.96,ry); b=lerp(b,b*0.62,ry); } }
    d[j]=r; d[j+1]=g; d[j+2]=b; d[j+3]=255; }
  tc.putImageData(img,0,0); cy.dirty=false;
};
Engine.prototype._cyCompose=function(){
  const cy=this.cy, c=this.ctx; if(!cy.base) return;
  if(cy.dirty) this._cyTint();
  c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.drawImage(cy.base,0,0);
  c.globalCompositeOperation='multiply'; c.imageSmoothingEnabled=true; c.drawImage(cy.tintC,0,0,cy.hw,cy.hh,0,0,this.pw,this.ph);
  c.globalCompositeOperation='source-over';
  for(const o of cy.objs.slice().sort((p,q)=>p.h-q.h)){ const dx=o.dx, dy=o.dy;   // low things first: a thread lies under a can
    if(o.kind==='draw'){ c.globalAlpha=0.85*o.o; c.strokeStyle='#26221e'; c.lineWidth=o.w; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); o.pts.forEach((q,i)=>{ i?c.lineTo(q[0]+dx,q[1]+dy):c.moveTo(q[0]+dx,q[1]+dy); }); c.stroke(); continue; }
    if(o.kind==='paint'){ c.globalAlpha=0.55*o.o; c.fillStyle='#3a332c'; cyPoly(c,o.raw,1,dx,dy); c.fill(); continue; }
    // things stacked under one id (the slices of a standing object) are drawn once, as the top seen from above
    const top=cy.objs.filter(q=>q.id===o.id&&q.kind==='obj').reduce((m,q)=>q.h>m.h?q:m,o); if(top!==o) continue;
    const sh=Math.min(7*this.S,Math.max(1,o.h*this.S*0.35));
    c.globalAlpha=0.24; c.fillStyle='#2b2620'; cyPoly(c,o.raw,1,dx+sh,dy+sh); c.fill();   // it sits there, casting a little shadow in the room light
    c.globalAlpha=0.35+0.6*o.o; c.fillStyle=rgbCss(o.rgb); cyPoly(c,o.raw,1,dx,dy); c.fill();
    c.save(); cyPoly(c,o.raw,1,dx,dy); c.clip(); c.globalAlpha=0.16; c.strokeStyle='#fff'; c.lineWidth=sh*1.2; cyPoly(c,o.raw,1,dx-sh*0.5,dy-sh*0.5); c.stroke(); c.restore();   // a rim of light on the side toward the window
  }
  c.restore();
};
Engine.prototype._draw_cyan=function(st,f0,f1){
  const cy=this.cy, s=st.s, t=st.t, S=this.S, hw=cy.hw, hh=cy.hh;
  if(!st.started){ st.started=true;
    if(t!=='tone' && cy.phase!=='coated'){ // a new sheet of work begins: remember the paper as it is now
      cy.base=this.cc(this.pw,this.ph); cy.base.getContext('2d').drawImage(this.paint,0,0); cy.phase='coated';
      cy.coat.fill(0); cy.dose.fill(0); cy.D.fill(0); cy.resid.fill(0); cy.objs=[]; }
    if(t==='coat'){ // brush the sensitizer into a field, streaked along the brush
      const m=cy.mctx, bw=(s.s||46)*S, ang=(s.dir||0)*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang), rng=st.rng;
      m.setTransform(1,0,0,1,0,0); m.clearRect(0,0,hw,hh); m.fillStyle='#fff'; m.globalAlpha=1; cyPoly(m,st.raw,0.5,0,0); m.fill();
      // bristles running past the edge: a few dry drags in the brush direction, where the hake ran over the outline
      const R=st.raw; m.strokeStyle='#fff'; m.lineCap='round';
      for(let i=0;i<R.length;i++){ const a=R[i], b=R[(i+1)%R.length], L=Math.hypot(b[0]-a[0],b[1]-a[1]), k=Math.ceil(L/(4*S));
        const ex=b[0]-a[0], ey=b[1]-a[1], side=Math.abs(ex*sa-ey*ca)/(L||1);   // edges across the brush get the drags
        for(let j=0;j<k;j++){ if(rng()>0.2*side) continue; const u=j/k, x=lerp(a[0],b[0],u)*0.5, y=lerp(a[1],b[1],u)*0.5, len=(6+rng()*rng()*bw*1.4)*0.5;
          const cx=(x-hw/2), sg=(ca*(x*2-(st.box[0]+st.box[2])/2)+sa*(y*2-(st.box[1]+st.box[3])/2))>0?1:-1;
          const bend=(rng()-0.5)*len*0.25, w0=0.8+rng()*2.4, al0=0.2+0.4*rng();
          for(let q=0;q<3;q++){ const u0=q/3, u1=(q+1)/3; m.globalAlpha=al0*(1-q*0.28); m.lineWidth=w0*(1-q*0.3);   // the drag thins and lightens as the bristles run dry
            m.beginPath(); m.moveTo(x+ca*len*sg*u0-sa*bend*u0*u0,y+sa*len*sg*u0+ca*bend*u0*u0); m.lineTo(x+ca*len*sg*u1-sa*bend*u1*u1,y+sa*len*sg*u1+ca*bend*u1*u1); m.stroke(); } } }
      const id=m.getImageData(0,0,hw,hh).data, A=new Float32Array(hw*hh);
      const nb=Math.ceil(Math.hypot(hw,hh))+2, fine=new Float32Array(nb);
      { let v=0; for(let i=0;i<nb;i++){ v=v*0.82+(rng()-0.5)*0.18; fine[i]=v; } }        // bristle streaks: smoothed, not hairlines
      const band=Math.max(4,bw*0.5*0.92), loads=[]; for(let i=0;i<400;i++) loads.push(0.9+0.1*rng());
      let um=1e9; for(let y=0;y<hh;y+=4) for(let x=0;x<hw;x+=4) if(id[(y*hw+x)*4+3]) um=Math.min(um,-sa*x+ca*y);
      for(let y=0;y<hh;y++) for(let x=0;x<hw;x++){ const i=y*hw+x, al=id[i*4+3]/255; if(!al) continue;
        const v=-sa*x+ca*y, along=ca*x+sa*y, bi=Math.max(0,Math.floor((v-um)/band)), fr=(v-um)/band-bi;
        const lap=fr<0.08?(0.08-fr)/0.08*0.1:0;                                            // where one pass overlaps the last
        const dryout=0.06*Math.max(0,Math.sin(along*0.012+bi*1.7));                       // the brush thinning along its pass
        const streak=loads[bi%400]+lap-dryout+fine[Math.abs(Math.floor(v))%nb]*0.4;
        A[i]=al*clamp(streak,0,1)*st.a; }
      st.A=A; st.u=new Float32Array(hw*hh); let umin=1e9,umax=-1e9;
      for(let y=0;y<hh;y++) for(let x=0;x<hw;x++){ const u=-sa*x+ca*y; st.u[y*hw+x]=u; if(A[y*hw+x]>0){ umin=Math.min(umin,u); umax=Math.max(umax,u); } }
      st.umin=umin; st.umax=umax; st.coat0=cy.coat.slice();
    }
    if(t==='lay'||t==='draw'||t==='paint'){ const kind=t==='lay'?'obj':t;
      const o={id:s.id||('o'+cy.objs.length),kind,raw:st.raw,pts:st.raw,w:(s.s||3)*S,o:s.o==null?1:clamp(s.o,0,1),h:s.h!=null?s.h:(kind==='obj'?2:0.6),rgb:st.rgb,dx:0,dy:0,box:st.box};
      if(kind==='draw'){ const pad=o.w; o.box=[st.box[0]-pad,st.box[1]-pad,st.box[2]+pad,st.box[3]+pad]; }
      st.obj=o; }
    if(t==='move'){ st.target=cy.objs.filter(o=>o.id===s.id); st.from=st.target.map(o=>[o.dx,o.dy]); }
    if(t==='expose'){ // how much light reaches each spot of the sheet, through and around everything lying on it
      const Tr=new Float32Array(hw*hh).fill(1), dir=s.dir||[0,0];
      for(const o of cy.objs){ const R=this._cyRaster(o,dir[0]*o.h*S,dir[1]*o.h*S); if(!R) continue;
        for(let y=R.by0;y<R.by1;y++) for(let x=R.bx0;x<R.bx1;x++){ const i=y*hw+x; Tr[i]*=1-o.o*R.A[i]; } }
      st.Tr=Tr; st.dose0=cy.dose.slice(); st.amt=(s.n||10)*(s.a==null?1:s.a); }
    if(t==='wash'){ cy.objs=[]; st.coat0=cy.coat.slice();   // the water moves unevenly over the sheet
      const F=new Float32Array(hw*hh), rr=st.rng; for(let i=0;i<F.length;i++) F[i]=rr();
      boxBlur(F,hw,hh,Math.max(6,hw/40),0,0,hw,hh); let mn=1,mx=0; for(const v of F){ mn=Math.min(mn,v); mx=Math.max(mx,v); }
      for(let i=0;i<F.length;i++) F[i]=0.92+0.12*((F[i]-mn)/((mx-mn)||1)); st.flow=F; }
    if(t==='tone'){ st.done=false; }
  }
  if(t==='coat'){ const A=st.A, u=st.u, cut=lerp(st.umin,st.umax+1,f1);
    for(let i=0;i<A.length;i++){ if(A[i]>0 && u[i]<=cut) cy.coat[i]=Math.max(st.coat0[i],Math.min(1,st.coat0[i]+A[i]*(1-st.coat0[i]*0.4))); }
    cy.dirty=true; this._cyCompose(); return; }
  if(t==='lay'||t==='draw'||t==='paint'){ if(f1>=1 && !st.placed){ st.placed=true; cy.objs.push(st.obj); } this._cyCompose(); return; }
  if(t==='move'){ const v=s.p||[0,0], k=f1; st.target.forEach((o,i)=>{ o.dx=st.from[i][0]+v[0]*S*k; o.dy=st.from[i][1]+v[1]*S*k; }); this._cyCompose(); return; }
  if(t==='lift'){ if(f1>=1 && !st.gone){ st.gone=true; cy.objs=s.id?cy.objs.filter(o=>o.id!==s.id):[]; } this._cyCompose(); return; }
  if(t==='expose'){ const D0=st.dose0, Tr=st.Tr, a=st.amt*f1; for(let i=0;i<D0.length;i++) cy.dose[i]=D0[i]+a*Tr[i]; cy.dirty=true; this._cyCompose(); return; }
  if(t==='wash'){ // into the water: the yellow goes, the blue comes up
    const TAU=6, n=s.n==null?5:s.n, k=f1, gam=s.ox?0.62:0.82, keep=Math.exp(-n/1.8);
    cy.phase='fixed';
    for(let i=0;i<cy.coat.length;i++){ const c=st.coat0[i]; if(c<=0){ cy.D[i]=0; cy.resid[i]=0; continue; }
      const e=1-Math.exp(-cy.dose[i]/TAU), cs=(1-Math.exp(-2.6*c))/(1-Math.exp(-2.6)), full=cs*Math.pow(e,gam)*(s.ox?1:lerp(0.82,1,k))*(st.flow?st.flow[i]:1);
      cy.D[i]=full*k+ (1-k)*c*e*0.6; cy.resid[i]=c*(1-e)*lerp(1,keep,k); }
    cy.dirty=true; this._cyCompose();
    if(f1>=1){ cy.phase='washed'; cy.base=null; }
    return; }
  if(t==='tone'){ if(f1<1||st.done) return; st.done=true;   // tannin: the whole sheet takes it, blue goes toward slate
    const T={tea:[236,222,192],coffee:[222,204,176],wine:[230,206,212]}[s.c]||[236,222,192], a=st.a, c=this.ctx;
    c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=0.75*a; c.fillStyle=rgbCss(T); c.fillRect(0,0,this.pw,this.ph);
    const tc=cy.tctx, img=tc.createImageData(hw,hh), d=img.data;
    for(let i=0;i<hw*hh;i++){ const q=clamp(cy.D[i],0,1)*a, j=i*4; d[j]=lerp(255,205,q); d[j+1]=lerp(255,170,q); d[j+2]=lerp(255,190,q); d[j+3]=255; }
    tc.putImageData(img,0,0); c.globalAlpha=1; c.drawImage(cy.tintC,0,0,hw,hh,0,0,this.pw,this.ph); c.restore(); cy.dirty=true; return; }
};

