/* ---------- mosaic: tesserae set one at a time in a mortar bed, then grouted ----------
   stroke: {m:'mosaic', t:material, c:colour, c2?:second colour, k:[x,y,length,width,angle°, ...]}   one row of tiles, in laying order
           {m:'mosaic', t:'grout', c:colour}                                                          grout swept across the whole panel
   Besides colour, every tile writes its height (relief) and its shine (roughness in green, metal in blue) so it can catch light in 3D. */
const TESSERA={
  smalti:    {irr:0.13,varL:13,rough:0.46,metal:0,   h:0.8, tilt:0.25,pits:3},
  gold:      {irr:0.08,varL:7, rough:0.3, metal:1,   h:0.82,tilt:0.75,shine:1},
  whitegold: {irr:0.08,varL:5, rough:0.28,metal:1,   h:0.82,tilt:0.75,shine:1},
  vitreous:  {irr:0.02,varL:5, rough:0.34,metal:0,   h:0.74,tilt:0.05,bevel:1},
  marble:    {irr:0.15,varL:9, rough:0.7, metal:0,   h:0.76,tilt:0.1, veins:1},
  ceramic:   {irr:0.04,varL:6, rough:0.62,metal:0,   h:0.74,tilt:0.05},
  pebble:    {irr:0.12,varL:15,rough:0.5, metal:0,   h:0.86,tilt:0,   round:1,dome:1},
  mirror:    {irr:0.05,varL:0, rough:0.12,metal:1,   h:0.78,tilt:0.55,shine:1},
  iridescent:{irr:0.1, varL:8, rough:0.26,metal:0.45,h:0.8, tilt:0.4, sheen:1},
  millefiori:{irr:0,   varL:4, rough:0.36,metal:0,   h:0.8, tilt:0.1, round:1,flower:1}
};
Engine.TESSERA=TESSERA;
Engine.prototype._ensureSpec=function(){ if(this.spec) return;
  this.spec=this.cc(this.pw,this.ph); this.spctx=this.spec.getContext('2d'); this.spctx.fillStyle='rgb(0,235,0)'; this.spctx.fillRect(0,0,this.pw,this.ph);
  this.tileMask=this.cc(this.pw,this.ph); this.tmctx=this.tileMask.getContext('2d'); };
Engine.prototype._ensureMosaic=function(){ if(this.spec && this.groutHalf) return;
  this._ensureSpec();
  this.tileMask=this.cc(this.pw,this.ph); this.tmctx=this.tileMask.getContext('2d');
  this.groutHalf=this.cc(this.pw>>1,this.ph>>1); };
const tshade=(rgb,k,add)=>rgb.map(v=>clamp(v*k+(add||0),0,255));
Engine.prototype._prepMosaic=function(s,idx){
  this._ensureMosaic();
  const S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0);
  if(s.t==='grout'){ const samples=[]; let d=0; for(let x=0;x<=this.uw;x+=40){ for(let y=0;y<=this.uh;y+=this.uh/4){ samples.push({x:x*S,y:((x/40)%2?this.uh-y:y)*S,d:d++,p:1,th:0}); } }
    return {s,m:'mosaic',t:'grout',fam:'mosaic',grout:true,rng,r:30*S,a:1,rgb:hexRgb(s.c||'#77706a'),samples,n:samples.length,len:900*S,gx:0,box:[0,0,this.pw,this.ph]}; }
  const M=TESSERA[s.t]||TESSERA.smalti, base=hexRgb(s.c||'#888888'), base2=hexRgb(s.c2||s.c||'#888888'), K=s.k||[], tiles=[];
  for(let i=0;i+4<K.length;i+=5){
    const x=K[i],y=K[i+1],l=K[i+2],w=K[i+3],a=K[i+4]*Math.PI/180, ca=Math.cos(a), sa=Math.sin(a), m=Math.min(l,w);
    let local=[];
    if(M.round){ const n=14; for(let j=0;j<n;j++){ const t=j/n*Math.PI*2, k=1+(rng()-0.5)*2*M.irr; local.push([Math.cos(t)*l/2*k,Math.sin(t)*w/2*k]); } }
    else { const J=()=>(rng()-0.5)*2*M.irr*m; local=[[-l/2+J(),-w/2+J()],[l/2+J(),-w/2+J()],[l/2+J(),w/2+J()],[-l/2+J(),w/2+J()]];
      if((s.t==='smalti'||s.t==='marble') && rng()<0.16){ const c=Math.floor(rng()*4), p=local[c], q=local[(c+1)%4], r=local[(c+3)%4], f=0.2+0.25*rng();   // a corner nipped off
        local.splice(c,1,[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],[p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f]); } }
    const poly=local.map(([u,v])=>[x+u*ca-v*sa,y+u*sa+v*ca]);
    const dl=(rng()-0.5)*2*M.varL, hue=(rng()-0.5)*M.varL*0.6, b0=(s.cs&&s.cs[i/5])?hexRgb(s.cs[i/5]):base;
    const rgb=[clamp(b0[0]+dl+hue,0,255),clamp(b0[1]+dl,0,255),clamp(b0[2]+dl-hue,0,255)];
    tiles.push({poly,x,y,l,w,rgb,rgb2:base2,tf:(rng()*2-1)*M.tilt,gd:rng()*Math.PI*2,seed:Math.floor(rng()*1e9)});
  }
  const samples=tiles.length?tiles.map((t,i)=>({x:t.x*S,y:t.y*S,d:i,p:1,th:0})):[{x:0,y:0,d:0,p:1,th:0}];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; tiles.forEach(t=>t.poly.forEach(([u,v])=>{ x0=Math.min(x0,u);y0=Math.min(y0,v);x1=Math.max(x1,u);y1=Math.max(y1,v); }));
  return {s,m:'mosaic',t:s.t||'smalti',fam:'mosaic',M,rng,r:8*S,a:1,rgb:base,tiles,k:0,samples,n:samples.length,len:Math.max(1,tiles.length)*14*S,box:[x0*S,y0*S,x1*S,y1*S]};
};
Engine.prototype._tilePath=function(ctx,T,k){ ctx.beginPath(); T.poly.forEach(([u,v],i)=>i?ctx.lineTo(u*k,v*k):ctx.moveTo(u*k,v*k)); ctx.closePath(); };
Engine.prototype._drawTile=function(st,T){
  const S=this.S, c=this.ctx, M=st.M, r=mulberry32(T.seed), css=(v,a)=>rgbCss(v,a);
  const gx=Math.cos(T.gd)*T.l*0.5*S, gy=Math.sin(T.gd)*T.l*0.5*S, cx=T.x*S, cy=T.y*S;
  c.save(); c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  this._tilePath(c,T,S);
  let fill;
  if(M.shine){ const k=1+0.42*T.tf; const g=c.createLinearGradient(cx-gx,cy-gy,cx+gx,cy+gy);   // a tilted metal tile: brighter on the side turned to the light
    g.addColorStop(0,css(tshade(T.rgb,k*0.82))); g.addColorStop(0.55,css(tshade(T.rgb,k*1.04,8))); g.addColorStop(1,css(tshade(T.rgb,k*0.9))); fill=g; }
  else if(M.sheen){ const g=c.createLinearGradient(cx-gx,cy-gy,cx+gx,cy+gy); g.addColorStop(0,css(T.rgb)); g.addColorStop(0.5,css(tshade(T.rgb2,1.1,20))); g.addColorStop(1,css(T.rgb2)); fill=g; }
  else if(M.dome){ const g=c.createRadialGradient(cx-T.l*0.18*S,cy-T.w*0.22*S,T.l*0.05*S,cx,cy,T.l*0.6*S); g.addColorStop(0,css(tshade(T.rgb,1.22,14))); g.addColorStop(0.6,css(T.rgb)); g.addColorStop(1,css(tshade(T.rgb,0.72))); fill=g; }
  else fill=css(T.rgb);
  c.fillStyle=fill; c.fill(); c.clip();
  if(M.veins && r()<0.7){ c.strokeStyle=css(tshade(T.rgb,r()<0.5?1.25:0.7,r()<0.5?18:0),0.45); c.lineWidth=0.5*S;
    c.beginPath(); c.moveTo((T.x-T.l*0.6)*S,(T.y+(r()-0.5)*T.w)*S); c.bezierCurveTo((T.x-T.l*0.1)*S,(T.y+(r()-0.5)*T.w*1.4)*S,(T.x+T.l*0.1)*S,(T.y+(r()-0.5)*T.w*1.4)*S,(T.x+T.l*0.6)*S,(T.y+(r()-0.5)*T.w)*S); c.stroke(); }
  if(M.pits){ for(let k=0;k<M.pits;k++){ c.fillStyle=r()<0.5?'rgba(255,255,255,0.22)':'rgba(0,0,0,0.2)'; c.beginPath(); c.arc((T.x+(r()-0.5)*T.l*0.7)*S,(T.y+(r()-0.5)*T.w*0.7)*S,(0.25+r()*0.35)*S,0,Math.PI*2); c.fill(); } }
  if(M.flower){ const R=Math.min(T.l,T.w)*0.5*S; c.fillStyle=css(T.rgb2); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; c.beginPath(); c.ellipse(cx+Math.cos(a)*R*0.45,cy+Math.sin(a)*R*0.45,R*0.28,R*0.16,a,0,Math.PI*2); c.fill(); }
    c.fillStyle=css(tshade(T.rgb,0.6)); c.beginPath(); c.arc(cx,cy,R*0.22,0,Math.PI*2); c.fill(); c.fillStyle='rgba(255,255,255,0.5)'; c.beginPath(); c.arc(cx,cy,R*0.09,0,Math.PI*2); c.fill(); }
  if(M.shine){ c.strokeStyle='rgba(255,250,230,'+(0.25+0.3*Math.max(0,T.tf))+')'; c.lineWidth=0.5*S; c.beginPath(); c.moveTo(cx-gx*0.8+gy*0.3,cy-gy*0.8-gx*0.3); c.lineTo(cx-gx*0.2+gy*0.5,cy-gy*0.2-gx*0.5); c.stroke(); }
  // the bevelled edge: light on the upper left, shadow on the lower right
  c.lineWidth=(M.bevel?1.5:1.1)*S; c.translate(0.45*S,0.45*S); this._tilePath(c,T,S); c.strokeStyle='rgba(0,0,0,'+(M.round?0.32:0.26)+')'; c.stroke();
  c.translate(-0.9*S,-0.9*S); this._tilePath(c,T,S); c.strokeStyle='rgba(255,255,255,'+(M.metal?0.3:0.2)+')'; c.stroke();
  c.restore();
  // coverage, relief and shine
  const tm=this.tmctx; this._tilePath(tm,T,S); tm.fillStyle='#fff'; tm.fill();
  const h=this.hctx; h.save(); h.setTransform(1,0,0,1,0,0); h.globalAlpha=1; h.globalCompositeOperation='source-over'; this._tilePath(h,T,S*0.5);
  const hv=Math.round(M.h*255);
  if(M.dome){ const g=h.createRadialGradient(cx*0.5,cy*0.5,0,cx*0.5,cy*0.5,T.l*0.3*S); g.addColorStop(0,'rgb('+(hv+20)+','+(hv+20)+','+(hv+20)+')'); g.addColorStop(1,'rgb('+(hv-40)+','+(hv-40)+','+(hv-40)+')'); h.fillStyle=g; }
  else if(Math.abs(T.tf)>0.05){ const g=h.createLinearGradient((cx-gx)*0.5,(cy-gy)*0.5,(cx+gx)*0.5,(cy+gy)*0.5), d=Math.round(26*T.tf); g.addColorStop(0,'rgb('+(hv-d)+','+(hv-d)+','+(hv-d)+')'); g.addColorStop(1,'rgb('+(hv+d)+','+(hv+d)+','+(hv+d)+')'); h.fillStyle=g; }
  else h.fillStyle='rgb('+hv+','+hv+','+hv+')';
  h.fill(); h.restore();
  const sp=this.spctx; this._tilePath(sp,T,S); sp.fillStyle='rgb(0,'+Math.round(M.rough*255)+','+Math.round(M.metal*255)+')'; sp.fill();
};
Engine.prototype._draw_mosaic=function(st,f0,f1){
  if(st.grout) return this._drawGrout(st,f1);
  const n=st.tiles.length, upto=f1>=1?n:Math.floor(f1*n+1e-6);
  while(st.k<upto) this._drawTile(st,st.tiles[st.k++]);
};
// grout is swept across from left to right; it fills every gap the tiles left and is wiped off their faces
Engine.prototype._drawGrout=function(st,f){
  const x1=Math.ceil((f>=1?1.02:f)*this.pw), x0=st.gx; if(x1<=x0) return; st.gx=x1; const w=x1-x0, H=this.ph;
  const sc=this.sctx; sc.save(); sc.setTransform(1,0,0,1,0,0); sc.globalAlpha=1; sc.globalCompositeOperation='source-over'; sc.clearRect(x0,0,w,H);
  sc.fillStyle=rgbCss(st.rgb); sc.fillRect(x0,0,w,H); sc.globalCompositeOperation='multiply'; sc.globalAlpha=0.55; sc.drawImage(this.groundC,x0,0,w,H,x0,0,w,H);
  sc.globalAlpha=1; sc.globalCompositeOperation='destination-out'; sc.drawImage(this.tileMask,x0,0,w,H,x0,0,w,H); sc.restore();
  const c=this.ctx; c.save(); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.drawImage(this.scratch,x0,0,w,H,x0,0,w,H); c.restore();
  const g=this.groutHalf.getContext('2d'), hx0=x0>>1, hw=Math.max(1,(w>>1)+1), hh=this.ph>>1; g.save(); g.globalCompositeOperation='source-over'; g.clearRect(hx0,0,hw,hh);
  g.fillStyle='rgb(112,112,112)'; g.fillRect(hx0,0,hw,hh); g.globalCompositeOperation='destination-out'; g.drawImage(this.tileMask,x0,0,w,H,hx0,0,w/2,hh); g.restore();
  const h=this.hctx; h.save(); h.setTransform(1,0,0,1,0,0); h.globalAlpha=1; h.globalCompositeOperation='source-over'; h.drawImage(this.groutHalf,hx0,0,hw,hh,hx0,0,hw,hh); h.restore();
  const sp=this.spctx; sp.save(); sc.save(); sc.setTransform(1,0,0,1,0,0); sc.globalCompositeOperation='source-over'; sc.clearRect(x0,0,w,H); sc.fillStyle='rgb(0,242,0)'; sc.fillRect(x0,0,w,H);
  sc.globalCompositeOperation='destination-out'; sc.drawImage(this.tileMask,x0,0,w,H,x0,0,w,H); sc.restore(); sp.drawImage(this.scratch,x0,0,w,H,x0,0,w,H); sp.restore();
  sc.clearRect(x0,0,w,H);
};

