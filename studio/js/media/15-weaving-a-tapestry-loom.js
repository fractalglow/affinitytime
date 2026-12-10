/* ---------- weaving: a tapestry loom ----------
   The support is a warp of cream cotton threads, WARP units apart. Weft yarn is woven into it row by row.
   strokes:
     {m:'weave', t:'tabby', yarn, c, p:[closed area], c2?, band?, fade?}
         plain (tapestry) weave filling the area from the bottom up, one row at a time. Rows pass over alternate warps,
         so each row is a line of little rounded bumps, offset from the row below. With c2: band:1 (default) alternates
         colours row by row, which in tapestry makes fine vertical bars (pick-and-pick); band:n makes stripes n rows
         high; fade:true blends from c at the bottom to c2 at the top by hatching, as tapestry weavers shade.
     {m:'weave', t:'soumak', yarn, c, p:[path]}   wrapped weft along a line: a raised cord, for outlines
     {m:'weave', t:'rya', yarn, c, p:[x,y, x,y, ...], l?:length, n?:strands}   knotted pile: a tuft hanging from each point
   yarn: wool, cotton, linen, silk, mohair, jute, chenille, boucle, metallic (c can be gold, silver or copper),
         roving (thick, nearly unspun), ribbon (flat and glossy), raffia (flat, papery, streaked).
   c (and c2) can name a dye from DYES: 'madder', 'cochineal', 'indigo', 'weld', 'turquoise', 'oatmeal'...
   dye: how the colour sits in the yarn, for any fibre, with its colours in cs:[...] (or c, c2):
     'heather'     fibres of several shades spun together: a soft, flecked mixture
     'marl'        two strands of different colours plied: a candy twist of light and dark
     'tweed'       a ground colour with small flecks of others (cs[1..]; bright flecks if none given)
     'variegated'  the colour changes along the strand every run:n units (default 36), so in a woven area the
                   colours pool into patches and zigzags, as hand-dyed yarn does
     'ombre'       a slow shift through cs across the area, row by row */
const WARP=6;
const YARN={
  wool:    {h:3.6, fuzz:0.25,sheen:0.12,slub:0.08,twist:1,  rough:0.9},
  cotton:  {h:3.0, fuzz:0.04,sheen:0.08,slub:0.03,twist:1,  rough:0.86},
  linen:   {h:3.2, fuzz:0.08,sheen:0.28,slub:0.32,twist:0.6,rough:0.72},
  silk:    {h:2.4, fuzz:0,   sheen:0.8, slub:0.02,twist:0.35,rough:0.32},
  mohair:  {h:4.2, fuzz:0.95,sheen:0.35,slub:0.1, twist:0.6,rough:0.85},
  jute:    {h:5.0, fuzz:0.45,sheen:0.04,slub:0.38,twist:1.3,rough:0.96},
  chenille:{h:5.0, fuzz:0.12,sheen:0.35,slub:0.02,twist:0,  rough:0.92, velvet:1},
  boucle:  {h:4.6, fuzz:0.3, sheen:0.08,slub:0.55,twist:0,  rough:0.9,  loops:1},
  metallic:{h:2.6, fuzz:0,   sheen:1,   slub:0,   twist:0.5,rough:0.28, metal:1},
  roving:  {h:6.4, fuzz:0.7, sheen:0.08,slub:0.5, twist:0,  rough:0.95},
  ribbon:  {h:3.0, fuzz:0,   sheen:0.9, slub:0,   twist:0,  rough:0.25, flat:1},
  raffia:  {h:3.2, fuzz:0.04,sheen:0.45,slub:0.45,twist:0,  rough:0.55, flat:1, streak:1}
};
/* a dyer's palette: named yarn colours, saturated where real dyes are */
const DYES={
  snow:'#f7f5ef', undyed:'#efe6d2', oatmeal:'#d8c9a8', fawn:'#b39a74', grey:'#8f8c86', moorit:'#7a5a3e', walnut:'#5a3a22', peat:'#4a3829', charcoal:'#3a3836', black:'#151413',
  lemon:'#f2e23a', weld:'#e8c41a', marigold:'#f6b40e', saffron:'#f4a81c', mustard:'#c9961a', ochre:'#c4882a',
  tangerine:'#f2781e', coral:'#f06a50', rust:'#a84a1e', scarlet:'#e0301e', madder:'#b8322a', crimson:'#c41e3a', cochineal:'#a8123a', oxblood:'#5e1622', rose:'#d9607a',
  fuchsia:'#e83a9a', magenta:'#c8187a', plum:'#5a1e4a', violet:'#6a2a9a', lilac:'#b498d8', heath:'#8a6a8a',
  sky:'#7ab8e8', woad:'#4a6a9a', cobalt:'#1e48b8', indigo:'#1e2a6e', navy:'#141e40', turquoise:'#18a8b8', teal:'#0e6e74',
  jade:'#2fa88a', emerald:'#148a5a', bottle:'#1e4a36', moss:'#5e7a2a', olive:'#6b6a24', chartreuse:'#a8c81e'
};
Engine.DYES=DYES;
const TWEED_FLECKS=['#e0301e','#f4a81c','#1e48b8','#f7f5ef','#148a5a','#c8187a'];
function dyeHex(c){ return (c&&DYES[c])||c; }
function mixHex(a,b,t){ const A=hexRgb(dyeHex(a)), B=hexRgb(dyeHex(b)); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
Engine.YARN=YARN; Engine.WARP=WARP;
Engine.prototype._drawWarp=function(rng){
  const S=this.S, g=this.groundC.getContext('2d'), W=WARP*S, n=Math.ceil(this.pw/W)+1;
  g.fillStyle='#2b2520'; g.fillRect(0,0,this.pw,this.ph);
  const hb=this.heightBase.getContext('2d'); hb.fillStyle='rgb(40,40,40)'; hb.fillRect(0,0,this.pw>>1,this.ph>>1);
  for(let j=0;j<n;j++){ const x=(j+0.5)*W, tw=W*0.42;
    const gr=g.createLinearGradient(x-tw,0,x+tw,0); gr.addColorStop(0,'#8a8072'); gr.addColorStop(0.45,'#efe6d4'); gr.addColorStop(1,'#9c9182');
    g.fillStyle=gr; g.fillRect(x-tw,0,tw*2,this.ph);
    g.strokeStyle='rgba(120,108,92,0.45)'; g.lineWidth=Math.max(0.6,0.5*S); g.beginPath();   // the twist of the cotton
    for(let y=(rng()*tw*1.6)%(tw*1.6);y<this.ph;y+=tw*1.6){ g.moveTo(x-tw,y+tw*0.7); g.lineTo(x+tw,y-tw*0.7); } g.stroke();
    const hg=hb.createLinearGradient((x-tw)/2,0,(x+tw)/2,0); hg.addColorStop(0,'rgb(70,70,70)'); hg.addColorStop(0.5,'rgb(170,170,170)'); hg.addColorStop(1,'rgb(70,70,70)');
    hb.fillStyle=hg; hb.fillRect((x-tw)/2,0,tw,this.ph>>1); }
  if(this.spec){ this.spctx.fillStyle='rgb(0,225,0)'; this.spctx.fillRect(0,0,this.pw,this.ph); }
};
function yarnColor(c){ if(typeof c==='string' && c.startsWith('dye:')) c=c.split('|')[1];
  if(METAL[c]) return METAL[c].c.slice(); return hexRgb(dyeHex(c)||'#8a6a4a'); }
/* one bump of weft passing over a warp, as a cached sprite */
Engine.prototype._pip=function(yn,c,v,len,thick){
  const key=yn+'|'+c+'|'+v+'|'+len+'|'+thick; this._pips=this._pips||new Map(); let sp=this._pips.get(key); if(sp) return sp;
  const Y=YARN[yn]||YARN.wool, S=this.S, M=METAL[c], rgb=yarnColor(c), rng=mulberry32((v+1)*7919+rgb[0]*31+rgb[1]*7+rgb[2]);
  const jit=rgb.map(x=>clamp(x+(rng()-0.5)*(this.v13&&Y.streak?30:14),0,255));
  const w=Math.ceil(len*S+4), h=Math.ceil(thick*S*1.35+4), cv=this.cc(w,h), g=cv.getContext('2d'), cx=w/2, cy=h/2, rx=len*S/2, ry=thick*S*0.62;
  const dy=(typeof c==='string'&&c.startsWith('dye:'))?c.split('|'):null, dyeKind=dy?dy[0].slice(4):null, dcols=dy?dy.slice(1).map(dyeHex):null;
  const shapePath=()=>{ g.beginPath(); if(Y.flat){ const rr=Math.min(ry*0.5,rx*0.3); g.moveTo(cx-rx+rr,cy-ry*0.82); g.lineTo(cx+rx-rr,cy-ry*0.82); g.quadraticCurveTo(cx+rx,cy-ry*0.82,cx+rx,cy); g.quadraticCurveTo(cx+rx,cy+ry*0.82,cx+rx-rr,cy+ry*0.82); g.lineTo(cx-rx+rr,cy+ry*0.82); g.quadraticCurveTo(cx-rx,cy+ry*0.82,cx-rx,cy); g.quadraticCurveTo(cx-rx,cy-ry*0.82,cx-rx+rr,cy-ry*0.82); g.closePath(); } else g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); };
  g.save(); shapePath(); g.clip();
  const dy0=(typeof c==='string'&&c.startsWith('dye:'))?c.split('|'):null;
  if(this.v13 && dy0 && dy0[0]==='dye:heather'){ const pal=dy0.slice(1).map(x=>hexRgb(dyeHex(x))), pick=pal[Math.floor(rng()*pal.length)]; const sh=0.8+rng()*0.4; for(let i=0;i<3;i++) jit[i]=clamp((jit[i]*0.15+pick[i]*0.85)*sh,0,255); }   // each bump leans toward one of its shades
  const flat13=this.v13&&Y.flat;
  const gr=g.createLinearGradient(0,cy-ry,0,cy+ry), hi=M?M.hi:shade(jit,flat13?1.1:1.18+Y.sheen*0.25), lo=M?M.lo.map(x=>x*0.7):shade(jit,flat13?0.8:(Y.velvet?0.42:0.58));
  gr.addColorStop(0,rgbCss(shade(hi,0.92))); gr.addColorStop(0.3,rgbCss(hi)); gr.addColorStop(0.55,rgbCss(M?M.c:jit)); gr.addColorStop(1,rgbCss(lo));
  g.fillStyle=gr; g.fillRect(0,0,w,h);
  if(dyeKind==='marl'){ // two plies twisted: diagonal bands of the second colour, shaded with the strand
    const c2=hexRgb(dcols[1]||rgbCss(shade(jit,0.5))), step=Math.max(3,thick*S*0.9), ph2=rng()*step; g.save(); g.globalAlpha=0.92;
    for(let x=-h+ph2;x<w+h;x+=step){ g.beginPath(); g.moveTo(x,cy+ry); g.lineTo(x+step*0.5,cy+ry); g.lineTo(x+step*0.5+ry*1.3,cy-ry); g.lineTo(x+ry*1.3,cy-ry); g.closePath();
      const g2=g.createLinearGradient(0,cy-ry,0,cy+ry); g2.addColorStop(0,rgbCss(shade(c2,1.15))); g2.addColorStop(0.55,rgbCss(c2)); g2.addColorStop(1,rgbCss(shade(c2,0.55))); g.fillStyle=g2; g.fill(); } g.restore(); }
  if(dyeKind==='heather'){ // short fibres of several shades, lying along the strand
    const v13=this.v13, n=Math.round(len*thick*(v13?2:0.9))+6, pal=dcols.map(hexRgb); g.save(); g.lineCap='round'; g.lineWidth=Math.max(0.5,thick*S*(v13?0.13:0.1));
    for(let i=0;i<n;i++){ const base=rng()<(v13?0.8:0.55)?pal[Math.floor(rng()*pal.length)]:jit, col=shade(base,0.7+rng()*0.6), x=cx+(rng()-0.5)*rx*2, y=cy+(rng()-0.5)*ry*1.7, L=rx*(v13?0.35+rng()*0.5:0.25+rng()*0.4), a=(rng()-0.5)*0.5;
      g.globalAlpha=v13?0.72:0.55; g.strokeStyle=rgbCss(col); g.beginPath(); g.moveTo(x-Math.cos(a)*L/2,y-Math.sin(a)*L/2); g.lineTo(x+Math.cos(a)*L/2,y+Math.sin(a)*L/2); g.stroke(); } g.restore(); }
  if(Y.streak){ const v13=this.v13; g.save(); g.lineWidth=Math.max(0.5,thick*S*(v13?0.08:0.06)); for(let i=0;i<(v13?11:6);i++){ const y=cy+(rng()-0.5)*ry*1.5; g.globalAlpha=v13?0.5:0.3; g.strokeStyle=rgbCss(shade(jit,rng()<0.5?0.75:1.2)); g.beginPath(); g.moveTo(cx-rx,y); g.lineTo(cx+rx,y+(rng()-0.5)*1.5); g.stroke(); } g.restore(); }
  if(Y.twist>0){ const step=Math.max(2,thick*S*0.42/Y.twist), ph=rng()*step; g.strokeStyle=rgbCss(shade(jit,M?0.7:0.72)); g.globalAlpha=(this.v13&&dy0&&dy0[0]==='dye:heather')?0.2:0.38; g.lineWidth=Math.max(0.6,thick*S*0.12);
    g.beginPath(); for(let x=-h+ph;x<w+h;x+=step){ g.moveTo(x,cy+ry); g.lineTo(x+ry*1.25,cy-ry); } g.stroke(); g.globalAlpha=1; }
  if(Y.flat && Y.sheen>0.6){ g.globalAlpha=0.55; g.fillStyle=rgbCss(shade(hi,1.3)); g.fillRect(cx-rx*0.8,cy-ry*0.42,rx*1.6,ry*0.22); g.globalAlpha=1; }   // a ribbon's flat face catches the light as a crisp band
  else if(Y.sheen>0.2){ g.globalAlpha=clamp(Y.sheen*0.7,0,0.85); g.fillStyle=M?'rgba(255,252,236,1)':rgbCss(shade(hi,1.25)); g.beginPath(); g.ellipse(cx,cy-ry*0.38,rx*0.62,ry*0.16,0,0,Math.PI*2); g.fill(); g.globalAlpha=1; }
  if(Y.loops){ g.strokeStyle=rgbCss(shade(jit,1.12)); g.lineWidth=Math.max(0.6,thick*S*0.12); for(let k=0;k<2;k++){ g.beginPath(); g.arc(cx+(rng()-0.5)*rx,cy-ry*0.2,thick*S*0.28,0,Math.PI*2); g.stroke(); } }
  g.restore();
  g.globalAlpha=Y.velvet?0.5:0.28; g.strokeStyle='rgba(20,14,10,1)'; g.lineWidth=Math.max(0.6,0.5*S); shapePath(); g.stroke(); g.globalAlpha=1;
  sp={cv,w,h}; this._pips.set(key,sp); return sp; };
Engine.prototype._bumpSprite=function(len,thick){ const key=len+'|'+thick; this._bumps=this._bumps||new Map(); let b=this._bumps.get(key); if(b) return b;
  const S=this.S/2, w=Math.ceil(len*S+2), h=Math.ceil(thick*S*1.35+2), cv=this.cc(w,h), g=cv.getContext('2d');
  const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,len*S/2); gr.addColorStop(0,'rgb(250,250,250)'); gr.addColorStop(0.7,'rgb(170,170,170)'); gr.addColorStop(1,'rgb(60,60,60)');
  g.save(); g.translate(w/2,h/2); g.scale(1,(thick*0.62)/(len/2)); g.translate(-w/2,-h/2); g.fillStyle=gr; g.beginPath(); g.arc(w/2,h/2,len*S/2,0,Math.PI*2); g.fill(); g.restore();
  b={cv,w,h}; this._bumps.set(key,b); return b; };
Engine.prototype._prepWeave=function(s,idx){
  this._ensureSpec();
  const S=this.S, rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+41))>>>0), t=s.t||'tabby', yn=YARN[s.yarn]?s.yarn:'wool', Y=YARN[yn];
  const P=s.p||[], pts=[]; for(let i=0;i+1<P.length;i+=2) pts.push([P[i],P[i+1]]); if(!pts.length) pts.push([0,0]);
  const ops=[], motion=[];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of pts){ x0=Math.min(x0,q[0]); y0=Math.min(y0,q[1]); x1=Math.max(x1,q[0]); y1=Math.max(y1,q[1]); }
  let strand=(rng()*1000)|0;   // how far along a variegated yarn we are: it carries on from row to row
  if(t==='tabby'){
    const T=Y.h*(s.h||1), h=T*0.5, r0=Math.floor(y1/h), r1=this.v14?Math.ceil(y0/h-0.5):Math.ceil(y0/h), nr=Math.max(1,r0-r1);
    let rin=0; if(this.v13){ for(let r=r0;r>=r1;r--){ const y=(r+0.5)*h; if(!(y<y0-h||y>y1+h)) rin++; } }
    let ki=-1;
    for(let r=r0,k=0;r>=r1;r--,k++){ const y=(r+0.5)*h; if(y<y0-h||y>y1+h) continue; ki++;
      const xs=[]; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const a=pts[i], b=pts[j]; if((a[1]>y)!==(b[1]>y)) xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])); }
      xs.sort((a,b)=>a-b); if(xs.length<2) continue;
      let col=s.c||'#8a6a4a';
      if(s.dye==='ombre'){ const CS=s.cs||[s.c,s.c2||s.c], f=clamp(this.v13?ki/Math.max(1,rin-1):k/Math.max(1,nr),0,1)*(CS.length-1), i0=Math.min(CS.length-2,Math.floor(f)); col=CS.length>1?mixHex(CS[i0],CS[i0+1],Math.round((f-i0)*16)/16):CS[0]; }
      else if(s.dye==='heather'||s.dye==='marl'){ col='dye:'+s.dye+'|'+(s.cs||[s.c,s.c2].filter(Boolean)).join('|'); }
      else if(s.dye==='tweed'){ col=dyeHex((s.cs||[s.c])[0]); }
      else if(s.c2 && s.dye!=='variegated'){ const f=(y1-y)/Math.max(1,y1-y0); if(s.fade){ col=(rng()<f*1.15-0.08)?s.c2:s.c; } else { const band=s.band||1; col=(Math.floor(k/band)%2)?s.c2:s.c; } }
      const spans=[]; for(let q=0;q+1<xs.length;q+=2) spans.push([xs[q],xs[q+1]]);
      const dir=(k%2)?-1:1; if(dir<0) spans.reverse();
      ops.push({op:'spec',y,h:T,spans});
      for(const [a,b] of spans){ const js=[]; for(let j=Math.ceil(a/WARP-0.5);(j+0.5)*WARP<=b;j++){ if(((j+r)%2+2)%2===0) js.push(j); } if(dir<0) js.reverse();
        if(!js.length) continue;
        motion.push([(dir>0?a:b)*S,y*S],[(dir>0?b:a)*S,y*S]);
        for(const j of js){ const sl=1+(rng()-0.5)*2*Y.slub; let pc=col;
          if(s.dye==='variegated'){ const CS=s.cs||[s.c,s.c2||s.c], run=s.run||36; strand+=2*WARP; const q=strand/run, i0=Math.floor(q)%CS.length, fr=q-Math.floor(q);
            pc=fr>0.85?mixHex(CS[i0],CS[(i0+1)%CS.length],0.5):dyeHex(CS[i0]); }
          let plen=WARP*1.18, pth=T*sl, nv=4;
          if(this.v13){ if(Y.flat&&!Y.streak){ plen=WARP*1.55; if(rng()<0.06) pth*=0.45; }   // ribbon lies flat across, and now and then folds
            if(typeof pc==='string'&&pc.startsWith('dye:')) nv=10; }
          ops.push({op:'pip',x:(j+0.5)*WARP+(rng()-0.5)*0.3,y:y+(rng()-0.5)*0.3,len:plen,thick:pth,c:pc,v:Math.floor(rng()*nv)});
          if(s.dye==='tweed' && rng()<(s.flecks||0.1)){ const FL=(s.cs&&s.cs.length>1)?s.cs.slice(1):TWEED_FLECKS; ops.push({op:'fleck',x:(j+0.5)*WARP+(rng()-0.5)*WARP*0.7,y:y+(rng()-0.5)*T*0.5,r:T*(0.16+rng()*0.14),ang:(rng()-0.5)*0.6,c:dyeHex(FL[Math.floor(rng()*FL.length)])}); } }
        if(Y.fuzz>0) ops.push({op:'fuzz',a,b,y,h:T,c:col,n:Math.round((b-a)/WARP*Y.fuzz*0.9)}); } }
  } else if(t==='soumak'){
    const sm0=catmull(pts.map(q=>[q[0],q[1]]),false), sm=[sm0[0]];   // resampled finely, so a straight line of two points still gets its wraps
    for(let i=1;i<sm0.length;i++){ const a=sm0[i-1], b=sm0[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L)); for(let k=1;k<=n;k++) sm.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]); }
    let acc=0, last=null; const step=WARP*1.1, h=Y.h*(s.h||1);
    for(let i=0;i<sm.length;i++){ const q=sm[i]; if(last){ acc+=Math.hypot(q[0]-last[0],q[1]-last[1]); } if(!last||acc>=step){ const nx=sm[Math.min(sm.length-1,i+1)], pv=sm[Math.max(0,i-1)], ang=Math.atan2(nx[1]-pv[1],nx[0]-pv[0]);
        ops.push({op:'wrap',x:q[0],y:q[1],ang:ang+0.95,len:2.3*WARP,thick:h*1.15,c:s.c,v:Math.floor(rng()*4)}); motion.push([q[0]*S,q[1]*S]); acc=0; } last=q; }
  } else if(t==='rya'){
    const L=s.l||60, n=s.n||16;
    for(const [x,y] of pts){ motion.push([x*S,y*S]);
      const strands=[]; for(let k=0;k<n;k++){ const sx=x+(rng()-0.5)*WARP*3.4, len=L*(0.7+rng()*0.45), sway=(rng()-0.5)*L*0.42+(sx-x)*1.6, cj=rng(); strands.push({sx,len,sway,cj,w:Y.h*(0.5+rng()*0.3)}); }
      ops.push({op:'knot',x,y,strands,c:s.c,yn}); }
  }
  if(!motion.length) motion.push([x0*S,y0*S]);
  if(motion.length===1) motion.push([motion[0][0]+1,motion[0][1]]);
  let ml=0; for(let i=1;i<motion.length;i++) ml+=Math.hypot(motion[i][0]-motion[i-1][0],motion[i][1]-motion[i-1][1]);
  const samples=motion.map((m,i)=>({x:m[0],y:m[1],d:i,p:1,th:0}));
  return {s,m:'weave',t,fam:'weave',yn,Y,rng,ops,k:0,motion,motionLen:ml||1,samples,n:samples.length,len:Math.max(ml,ops.length*2*S),r:WARP*S,a:1,rgb:yarnColor(s.c),box:[x0*S,y0*S,x1*S,y1*S]};
};
Engine.prototype._draw_weave=function(st,f0,f1){
  const n=st.ops.length, upto=f1>=1?n:Math.floor(f1*n+1e-6); if(upto<=st.k) return;
  const c=this.ctx, h=this.hctx, sp=this.spctx, S=this.S, Y=st.Y, M=METAL[st.s.c];
  const rough=Math.round(Y.rough*255), metal=Y.metal||M?255:0;
  while(st.k<upto){ const o=st.ops[st.k++];
    if(o.op==='pip'||o.op==='wrap'){ const p=this._pip(st.yn,o.c,o.v,Math.round(o.len*4)/4,Math.round(o.thick*4)/4), b=this._bumpSprite(Math.round(o.len*4)/4,Math.round(o.thick*4)/4);
      if(o.op==='pip'){ c.drawImage(p.cv,o.x*S-p.w/2,o.y*S-p.h/2); h.drawImage(b.cv,o.x*S/2-b.w/2,o.y*S/2-b.h/2); }
      else { c.save(); c.translate(o.x*S,o.y*S); c.rotate(o.ang); c.drawImage(p.cv,-p.w/2,-p.h/2); c.restore(); h.save(); h.translate(o.x*S/2,o.y*S/2); h.rotate(o.ang); h.drawImage(b.cv,-b.w/2,-b.h/2); h.restore();
        sp.save(); sp.translate(o.x*S,o.y*S); sp.rotate(o.ang); sp.fillStyle='rgb(0,'+rough+','+metal+')'; sp.beginPath(); sp.ellipse(0,0,o.len*S/2,o.thick*S*0.6,0,0,Math.PI*2); sp.fill(); sp.restore(); } }
    else if(o.op==='fleck'){ c.fillStyle=o.c; c.globalAlpha=0.95; c.beginPath(); c.ellipse(o.x*S,o.y*S,o.r*S*1.6,o.r*S*0.7,o.ang,0,Math.PI*2); c.fill(); c.globalAlpha=1; }
    else if(o.op==='spec'){ sp.fillStyle='rgb(0,'+rough+','+(Y.metal||(st.s.c2?false:M)?255:0)+')'; for(const [a,b] of o.spans) sp.fillRect(a*S,(o.y-o.h*0.6)*S,(b-a)*S,o.h*1.2*S); }
    else if(o.op==='fuzz'){ const r=st.rng, rgb=yarnColor(o.c); c.save(); c.lineWidth=Math.max(0.5,0.35*S); c.lineCap='round';
      for(let i=0;i<o.n;i++){ const x=(o.a+r()*(o.b-o.a))*S, y=(o.y+(r()-0.5)*o.h*1.1)*S, a=r()*Math.PI*2, L=(1.2+r()*Y.fuzz*4.5)*S; c.globalAlpha=0.35+r()*0.3; c.strokeStyle=rgbCss(shade(rgb,0.8+r()*0.6));
        c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(a)*L*0.6+(r()-0.5)*L*0.4,y+Math.sin(a)*L*0.6,x+Math.cos(a)*L,y+Math.sin(a)*L); c.stroke(); } c.restore(); }
    else if(o.op==='knot'){ const rgb=yarnColor(o.c), YY=YARN[o.yn]; c.save(); c.lineCap='round';
      for(const s2 of o.strands){ c.globalAlpha=0.28; c.strokeStyle='rgb(14,10,8)'; c.lineWidth=s2.w*S; c.beginPath(); c.moveTo((s2.sx+1.2)*S,(o.y+1.5)*S); c.quadraticCurveTo((s2.sx+1.2+s2.sway*0.4)*S,(o.y+s2.len*0.55+2)*S,(s2.sx+1.2+s2.sway)*S,(o.y+s2.len+2.5)*S); c.stroke(); }
      for(const s2 of o.strands){ const col=shade(rgb,0.72+s2.cj*0.5); c.globalAlpha=1; c.strokeStyle=rgbCss(col); c.lineWidth=s2.w*S; c.beginPath(); c.moveTo(s2.sx*S,o.y*S); c.quadraticCurveTo((s2.sx+s2.sway*0.4)*S,(o.y+s2.len*0.55)*S,(s2.sx+s2.sway)*S,(o.y+s2.len)*S); c.stroke();
        c.globalAlpha=0.5; c.strokeStyle=rgbCss(shade(col,1.25)); c.lineWidth=Math.max(0.5,s2.w*S*0.3); c.beginPath(); c.moveTo((s2.sx-s2.w*0.15)*S,o.y*S); c.quadraticCurveTo((s2.sx-s2.w*0.15+s2.sway*0.4)*S,(o.y+s2.len*0.55)*S,(s2.sx-s2.w*0.15+s2.sway)*S,(o.y+s2.len*0.97)*S); c.stroke(); }
      if(YY.fuzz>0.3){ const r=st.rng; c.lineWidth=Math.max(0.5,0.35*S); for(const s2 of o.strands) for(let k=0;k<6;k++){ const f=r(), px=(s2.sx+s2.sway*f*f)*S, py=(o.y+s2.len*f)*S, a=r()*Math.PI*2, L2=(2+r()*YY.fuzz*6)*S; c.globalAlpha=0.35; c.strokeStyle=rgbCss(shade(rgb,1.1+r()*0.3)); c.beginPath(); c.moveTo(px,py); c.lineTo(px+Math.cos(a)*L2,py+Math.sin(a)*L2); c.stroke(); } }
      c.globalAlpha=1; const kp=this._pip(o.yn,o.c,0,2*WARP*1.1,YY.h*1.25); c.drawImage(kp.cv,o.x*S-kp.w/2,o.y*S-kp.h/2); c.restore();
      h.save(); h.lineCap='round'; h.strokeStyle='rgb(235,235,235)'; for(const s2 of o.strands){ h.lineWidth=s2.w*S/2; h.beginPath(); h.moveTo(s2.sx*S/2,o.y*S/2); h.quadraticCurveTo((s2.sx+s2.sway*0.4)*S/2,(o.y+s2.len*0.55)*S/2,(s2.sx+s2.sway)*S/2,(o.y+s2.len)*S/2); h.stroke(); } h.restore();
      sp.save(); sp.strokeStyle='rgb(0,'+Math.round(YY.rough*255)+','+(YY.metal?255:0)+')'; sp.lineCap='round'; for(const s2 of o.strands){ sp.lineWidth=s2.w*S; sp.beginPath(); sp.moveTo(s2.sx*S,o.y*S); sp.quadraticCurveTo((s2.sx+s2.sway*0.4)*S,(o.y+s2.len*0.55)*S,(s2.sx+s2.sway)*S,(o.y+s2.len)*S); sp.stroke(); } sp.restore(); }
  }
};

