/* ---------- marbling: colour floated on a size bath, pushed by drops and dragged by combs, then one pull onto paper ----------
   bath:  {m:'marble', t:'bath', c?:size colour}  a fresh bath (the milky carrageenan surface colour)
   drop:  {m:'marble', t:'drop', c:colour or 'clear', p:[x,y, x,y, ...], s:radius or r:[radius per drop]}
          each drop spreads into a disc and pushes everything already floating outward; 'clear' is dispersant: veins open in the colour
   tine:  {m:'marble', t:'tine', p:[x0,y0,x1,y1], a:shift, s?:falloff (default 8), g?:spacing (a rake of tines every g units)}
          a stylus or rake drawn straight across the bath: colour moves along the stroke, most near the tine, less further off
   wave:  {m:'marble', t:'wave', p:[x0,y0,x1,y1], a:amplitude, w:wavelength}  a zigzag rake: colour shifted along the stroke in waves
   swirl: {m:'marble', t:'swirl', p:[cx,cy], s:radius, a:turn in degrees}  a stylus circled in one place
   pull:  {m:'marble', t:'pull', a?:how evenly the sheet is laid (0-1, default 0.9)}  paper laid on the bath and lifted: one print, no second chance
   Every boundary is followed exactly: drops are area-preserving pushes, combs are shears, so colour never smears into mud. */
Engine.prototype._ensureMarble=function(){ if(this.mb) return this.mb; this.mb={polys:[],bath:hexRgb('#d8d1bf'),phase:'bath',base:null,verts:0}; return this.mb; };
Engine.prototype._mbReset=function(){ const mb=this.mb; mb.polys=[]; mb.phase='bath'; mb.base=null; mb.bath=hexRgb('#d8d1bf'); mb.verts=0; };
Engine.prototype._prepMarble=function(s,idx){
  const mb=this._ensureMarble(), S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0), P=s.p||[], t=s.t||'drop';
  const raw=[]; for(let i=0;i+1<P.length;i+=2) raw.push([P[i],P[i+1]]);
  const st={s,m:'marble',t,fam:'marble',rng,a:s.a==null?1:clamp(s.a,0,1),rgb:s.c==='clear'?null:hexRgb(s.c||'#2a4a8a'),M:{},started:false,raw};
  const pts=(raw.length?raw:[[this.uw*0.5,this.uh*0.5]]).map(q=>({x:q[0]*S,y:q[1]*S}));
  if(t==='pull'){ pts.length=0; for(let k=0;k<=10;k++) pts.push({x:this.pw*(0.1+0.8*k/10),y:this.ph*0.5}); }
  let d=0; st.samples=pts.map((q,i)=>{ if(i) d+=Math.hypot(q.x-pts[i-1].x,q.y-pts[i-1].y); return {x:q.x,y:q.y,d,th:0,p:1}; }); st.n=st.samples.length;
  st.len=t==='drop'?Math.max(60*S,raw.length*45*S):t==='pull'?1600*S:t==='bath'?300*S:Math.max(200*S,d);
  st.motion=st.samples.map(q=>[q.x,q.y]);
  return st; };
function mbCircle(cx,cy,r){ const n=Math.max(24,Math.ceil(2*Math.PI*r/1.4)), xs=new Float64Array(n), ys=new Float64Array(n); for(let i=0;i<n;i++){ const a=2*Math.PI*i/n; xs[i]=cx+r*Math.cos(a); ys[i]=cy+r*Math.sin(a); } return {xs,ys}; }
function mbRefine(p,L){ // insert midpoints where a boundary has been stretched
  const n=p.xs.length; let extra=0; const L2=L*L;
  for(let i=0;i<n;i++){ const j=(i+1)%n, dx=p.xs[j]-p.xs[i], dy=p.ys[j]-p.ys[i], d2=dx*dx+dy*dy; if(d2>L2) extra+=Math.ceil(Math.sqrt(d2)/L)-1; }
  if(!extra) return; const xs=new Float64Array(n+extra), ys=new Float64Array(n+extra); let k=0;
  for(let i=0;i<n;i++){ const j=(i+1)%n, x0=p.xs[i], y0=p.ys[i], dx=p.xs[j]-x0, dy=p.ys[j]-y0, d=Math.sqrt(dx*dx+dy*dy); xs[k]=x0; ys[k]=y0; k++;
    if(d>L){ const m=Math.ceil(d/L); for(let q=1;q<m;q++){ xs[k]=x0+dx*q/m; ys[k]=y0+dy*q/m; k++; } } }
  p.xs=xs; p.ys=ys; }
Engine.prototype._mbApply=function(op){ // move every floating boundary by one deformation (canvas units)
  const mb=this.mb, L=1.6;
  for(const p of mb.polys){ mbRefine(p,L); const X=p.xs, Y=p.ys, n=X.length;
    if(op.k==='drop'){ const cx=op.x, cy=op.y, r2=op.r*op.r; for(let i=0;i<n;i++){ const dx=X[i]-cx, dy=Y[i]-cy, d2=dx*dx+dy*dy||1e-9, f=Math.sqrt(1+r2/d2); X[i]=cx+dx*f; Y[i]=cy+dy*f; } }
    else if(op.k==='tine'){ const {ax,ay,mx,my,nx,ny,a,lam,g}=op; for(let i=0;i<n;i++){ let dd=Math.abs((X[i]-ax)*nx+(Y[i]-ay)*ny); if(g){ dd=dd%g; dd=Math.min(dd,g-dd); } const sh=a*lam/(dd+lam); X[i]+=sh*mx; Y[i]+=sh*my; } }
    else if(op.k==='wave'){ const {ax,ay,mx,my,nx,ny,a,w}=op; for(let i=0;i<n;i++){ const q=(X[i]-ax)*nx+(Y[i]-ay)*ny, sh=a*Math.sin(2*Math.PI*q/w); X[i]+=sh*mx; Y[i]+=sh*my; } }
    else if(op.k==='swirl'){ const {cx,cy,s2,ang}=op; for(let i=0;i<n;i++){ const dx=X[i]-cx, dy=Y[i]-cy, th=ang*Math.exp(-(dx*dx+dy*dy)/(2*s2)), c=Math.cos(th), sn=Math.sin(th); X[i]=cx+dx*c-dy*sn; Y[i]=cy+dx*sn+dy*c; } }
  }
  let v=0; for(const p of mb.polys) v+=p.xs.length; mb.verts=v; };
Engine.prototype._mbDraw=function(c,onPaper){ const mb=this.mb, S=this.S;
  for(const p of mb.polys){ const X=p.xs, Y=p.ys, n=X.length; if(n<3) continue;
    c.beginPath(); c.moveTo(X[0]*S,Y[0]*S); for(let i=1;i<n;i++) c.lineTo(X[i]*S,Y[i]*S); c.closePath();
    const col=p.col||mb.bath; c.fillStyle=rgbCss(onPaper&&!p.col?[0,0,0]:col,onPaper&&!p.col?0:1); if(onPaper&&!p.col){ c.save(); c.globalCompositeOperation='destination-out'; c.fillStyle='#000'; c.fill(); c.restore(); } else c.fill();
    if(p.col){ c.strokeStyle=rgbCss(shade(p.col,0.8),0.35); c.lineWidth=Math.max(0.6,0.7*S); c.stroke(); } } };   // pigment gathers a little at each rim
Engine.prototype._mbCompose=function(extra){ const mb=this.mb, c=this.ctx, W=this.pw, H=this.ph;
  if(!mb.base){ mb.base=this.cc(W,H); mb.base.getContext('2d').drawImage(this.paint,0,0); }
  c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.fillStyle=rgbCss(mb.bath); c.fillRect(0,0,W,H);
  this._mbDraw(c,false);
  if(extra) extra(c);
  c.globalCompositeOperation='multiply'; c.globalAlpha=0.06; c.drawImage(this.grainLoC,0,0); c.restore(); };   // the liquid's slight sheen and dust
Engine.prototype._draw_marble=function(st,f0,f1){
  const mb=this.mb, s=st.s, t=st.t, S=this.S;
  if(mb.phase==='pulled'){ if(t==='bath'){ mb.phase='bath'; mb.base=null; mb.polys=[]; } else return; }   // one pull per bath; a fresh bath over the pulled sheet is over-marbling
  if(t==='bath'){ if(!st.started){ st.started=true; mb.bath=hexRgb(s.c||'#d8d1bf'); mb.polys=[]; } this._mbCompose(); return; }
  if(t==='drop'){ const R=st.raw, rr=k=>(Array.isArray(s.r)?s.r[k]:null)||s.s||20;
    if(!st.started){ st.started=true; st.k=0; }
    const upto=f1>=1?R.length:Math.floor(f1*R.length);
    while(st.k<upto){ const [x,y]=R[st.k], r=rr(st.k); this._mbApply({k:'drop',x,y,r}); const c=mbCircle(x,y,r); mb.polys.push({col:st.rgb,xs:c.xs,ys:c.ys}); st.k++; }
    const nxt=st.k<R.length?R[st.k]:null, frac=f1*R.length-st.k;
    this._mbCompose(nxt&&frac>0?(c=>{ c.fillStyle=rgbCss(st.rgb||mb.bath,0.9); c.beginPath(); c.arc(nxt[0]*S,nxt[1]*S,rr(st.k)*S*Math.sqrt(frac),0,Math.PI*2); c.fill(); }):null); return; }
  if(t==='tine'||t==='wave'||t==='swirl'){
    if(!st.applied && f1>=1){ st.applied=true; const P=s.p||[0,0,1,0];
      if(t==='swirl') this._mbApply({k:'swirl',cx:P[0],cy:P[1],s2:Math.pow(s.s||80,2),ang:(s.a||180)*Math.PI/180});
      else { const dx=P[2]-P[0], dy=P[3]-P[1], L=Math.hypot(dx,dy)||1, mx=dx/L, my=dy/L;
        if(t==='tine') this._mbApply({k:'tine',ax:P[0],ay:P[1],mx,my,nx:-my,ny:mx,a:s.a||30,lam:s.s||8,g:s.g||0});
        else this._mbApply({k:'wave',ax:P[0],ay:P[1],mx,my,nx:-my,ny:mx,a:s.a||12,w:s.w||60}); } }
    const P=s.p||[0,0,1,0];
    this._mbCompose(f1<1?(c=>{ c.strokeStyle='rgba(40,34,28,0.5)'; c.lineWidth=1.2*S; c.beginPath(); if(t==='swirl'){ c.arc(P[0]*S,P[1]*S,(s.s||80)*S*0.5,0,Math.PI*2*f1); } else { c.moveTo(P[0]*S,P[1]*S); c.lineTo(lerp(P[0],P[2],f1)*S,lerp(P[1],P[3],f1)*S); } c.stroke(); }):null); return; }
  if(t==='pull'){ // the sheet goes down, waits, and is lifted with everything that floated
    if(!st.started){ st.started=true; const W=this.pw, H=this.ph, pc=this.cc(W,H), c=pc.getContext('2d');
      c.drawImage(mb.base||this.groundC,0,0); const lay=this.cc(W,H), lc=lay.getContext('2d'); this._mbDraw(lc,true);
      const rng=st.rng, ev=st.a;   // where the sheet didn't touch: a few skips, and a band thinner where it went down unevenly
      lc.save(); lc.globalCompositeOperation='destination-out';
      if(this.v4){ // air caught under the sheet: a few larger bubbles with a faint ring, and a tide line where it paused going down
        for(let k=0;k<Math.round(3+10*(1-ev));k++){ const x=rng()*W, y=rng()*H, r=(3+rng()*rng()*12)*S; lc.globalAlpha=0.85; lc.beginPath(); lc.ellipse(x,y,r,r*(0.7+0.3*rng()),rng()*3,0,Math.PI*2); lc.fill(); }
        const ty=H*(0.15+0.7*rng()), tg=lc.createLinearGradient(0,ty-3*S,0,ty+3*S); tg.addColorStop(0,'rgba(0,0,0,0)'); tg.addColorStop(0.5,'rgba(0,0,0,'+(0.3*(1-ev)+0.12)+')'); tg.addColorStop(1,'rgba(0,0,0,0)');
        lc.globalAlpha=1; lc.fillStyle=tg; lc.fillRect(0,ty-3*S,W,6*S); }
      for(let k=0;k<Math.round(6+20*(1-ev));k++){ const x=rng()*W, y=rng()*H, r=(0.8+rng()*rng()*5)*S; lc.globalAlpha=0.7+0.3*rng(); lc.beginPath(); lc.ellipse(x,y,r,r*(0.6+0.4*rng()),rng()*3,0,Math.PI*2); lc.fill(); }
      const g=lc.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,'+(0.18*(1-ev)+0.04)+')'); g.addColorStop(0.08,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0)'); lc.globalAlpha=1; lc.fillStyle=g; lc.fillRect(0,0,W,H);
      lc.restore();
      c.globalCompositeOperation='multiply'; c.drawImage(lay,0,0); c.globalCompositeOperation='multiply'; c.globalAlpha=0.5; c.drawImage(this.grainLoC,0,0); c.globalAlpha=1;
      st.print=pc; }
    const c=this.ctx, y=Math.round(this.ph*f1); this._mbCompose();
    if(y>0){ c.save(); c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.drawImage(st.print,0,0,this.pw,y,0,0,this.pw,y); c.restore(); }
    if(f1>=1){ mb.phase='pulled'; this.ctx.drawImage(st.print,0,0); }
    return; }
};

