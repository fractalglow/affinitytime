/* ---------- path helpers ---------- */
function catmull(pts, closed){
  const n=pts.length; if(n<3 && !closed) return pts.slice();
  const out=[];
  const get=i=> closed ? pts[(i+n)%n] : pts[clamp(i,0,n-1)];
  const segs=closed?n:n-1;
  for(let i=0;i<segs;i++){
    const p0=get(i-1),p1=get(i),p2=get(i+1),p3=get(i+2);
    const len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);
    const steps=Math.max(2,Math.ceil(len/2));
    for(let k=0;k<steps;k++){
      const t=k/steps, t2=t*t, t3=t2*t;
      const x=0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3);
      const y=0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
      out.push([x,y,i+t]);
    }
  }
  if(!closed){ const l=pts[n-1]; out.push([l[0],l[1],n-1]); }
  return out;
}

function Engine(opts){
  this.cc=opts.createCanvas;
  this.format=FORMATS[opts.format]?opts.format:'portrait';
  this.groundName=GROUNDS[opts.ground]?opts.ground:'linen';
  this.tone=opts.tone||GROUNDS[this.groundName].color;
  const U=FORMATS[this.format]; this.uw=U[0]; this.uh=U[1];
  this.S=(opts.longPx||1280)/1000;
  this.pw=Math.round(this.uw*this.S); this.ph=Math.round(this.uh*this.S);
  const mk=(w,h)=>{ const c=this.cc(w,h); return c; };
  this.paint=mk(this.pw,this.ph);
  this.ctx=this.paint.getContext('2d',{willReadFrequently:true});
  this.height=mk(this.pw>>1,this.ph>>1); this.hctx=this.height.getContext('2d');
  this.scratch=mk(this.pw,this.ph); this.sctx=this.scratch.getContext('2d');
  this.base=mk(this.pw,this.ph); this.bctx=this.base.getContext('2d');
  this.groundC=mk(this.pw,this.ph);
  this.grainLoC=mk(this.pw,this.ph); this.grainHiC=mk(this.pw,this.ph);
  this.tmp=mk(256,256); this.tctx=this.tmp.getContext('2d');
  this.layerB=mk(this.pw,this.ph); this.lctx=this.layerB.getContext('2d');
  this.mask=mk(this.pw,this.ph); this.mctx=this.mask.getContext('2d');
  this.wetF=mk(this.pw,this.ph); this.fctx=this.wetF.getContext('2d');
  // physics 2: paint knows whether it is wet. Earlier works keep physics 1 so they replay unchanged.
  this.v2=(opts.physics||1)>=2;
  // physics 3: the ink brush runs dry into broken strokes, and ink feathers into wet paper. Earlier works keep 1 or 2.
  this.v3=(opts.physics||1)>=3;
  // physics 4: a brush lifts off over a few brush-widths, not over a fixed share of the stroke, so long strokes keep their width. Earlier works keep 3.
  this.v4=(opts.physics||1)>=4;
  // physics 5: thin pen lines drawn in many steps have no beads where the steps join. Earlier works keep 4.
  this.v5=(opts.physics||1)>=5;
  // physics 6: a backrun pushes the colour that is actually under it into a soft cauliflower edge, not a drawn outline. Earlier works keep 5.
  this.v6=(opts.physics||1)>=6;
  // physics 7: oil, acrylic and gouache run dry as ink does: a nearly empty brush catches only the high points of the weave or tooth (dry brush, scumbling). Earlier works keep 6.
  this.v7=(opts.physics||1)>=7;
  // physics 8: a brush pressed hard splays, its outer bristles fanning past the body into a ragged fringe; a flat or filbert can be double-loaded (`c2`: a second colour on the other side of the brush, the stroke carrying both, blended down its middle); and a pen line that crosses itself keeps the line it crosses. Earlier works keep 7.
  this.v8=(opts.physics||1)>=8;
  // physics 9: graphite as a real pencil. The point catches the tops of the paper's tooth first and reaches into the valleys as it presses harder; each grade (`g`: 6H to 8B) has its own darkest value, so layering fills the tooth toward that value and no further; kneaded and hard erasers lift graphite back off, more from the peaks; a tortillon smooths it into the valleys; an indent (`t:'indent'`) dents the paper so later shading skips the line. Earlier works keep 8.
  this.v9=(opts.physics||1)>=9;
  // physics 10: paint mixes as pigment, not as light. Wet strokes blend into wet paint by Kubelka-Munk, band by band, so
  // blue into yellow goes green rather than grey; a brush picks up the paint it passes through the same way; the blender
  // averages pigment, not screen colour; and a glaze or wash filters what is under it spectrally. Stroke colours can be
  // recipes ('ultramarine 1 + titanium white 3'). Earlier works keep 9.
  this.v10=(opts.physics||1)>=10;
  // physics 11: soft pastel and charcoal fill the paper's tooth as they build. The first light layer catches only the
  // peaks; each layer laid over it, harder pressure, and blending with a finger or stump push pigment down into the
  // valleys, until a worked passage covers the paper. Earlier works keep 10, where the valleys always stayed bare.
  this.v11=(opts.physics||1)>=11;
  // physics 12: a fine mark is put down and lifted off. Small strokes (a hair, a whisker, a blade of grass, a pencil
  // flick) start light, press through the middle and trail away, instead of being one width end to end. A stroke that
  // gives its own pressure (w) or taper:false keeps it. Earlier works keep 11.
  this.v12=(opts.physics||1)>=12;
  // physics 13: yarns. Heathers mix their shades more visibly, bump by bump; ribbon lies flat and continuous, with a
  // crisp sheen and the odd fold; raffia is streaked and uneven like split leaf; an ombre reaches its last colour.
  this.v13=(opts.physics||1)>=13;
  // physics 14: the loom no longer skips the top row of a shape whose highest point falls in the upper half of a row.
  this.v14=(opts.physics||1)>=14;
  this.ws=4; this.ww=Math.ceil(this.pw/this.ws); this.wh=Math.ceil(this.ph/this.ws);
  this.wet=new Float32Array(this.ww*this.wh); this.half=new Float32Array(this.ww*this.wh).fill(60);
  if((opts.physics||1)>=11) this.pf=new Float32Array(this.ww*this.wh);   // how far dry pigment has been worked into the tooth, cell by cell
  this.maskC=mk(this.pw,this.ph); this.mkctx=this.maskC.getContext('2d'); this.maskOn=false;
  this.heightBase=mk(this.pw>>1,this.ph>>1);
  this._buildGround(opts.seed||7);
  if(this.groundName==='mortar') this._ensureMosaic();
  if(opts.medium==='woodcut') this._ensureWood();
  this.etchNative=opts.medium==='etch';
  if(opts.medium==='etch') this._ensureEtch();
  if(opts.metal||opts.medium==='leaf'||opts.medium==='kintsugi'||opts.medium==='weave'||this.groundName==='warp') this._ensureSpec();
  this.reset();
}
Engine.TYPE_FONT='"Courier Prime", "Courier New", Courier, monospace';
Engine.MAP_FONT='"IM Fell English", "Times New Roman", Georgia, serif';
Engine.MAP_FONT_IT='"IM Fell English Italic", "Times New Roman", Georgia, serif';
Engine.FORMATS=FORMATS; Engine.GROUNDS=GROUNDS; Engine.MEDIA=MEDIA; Engine.MEDIUM_NAMES=MEDIUM_NAMES; Engine.DEFAULT_TOOL=DEFAULT_TOOL;

Engine.prototype._buildGround=function(seed){
  const w=this.pw,h=this.ph,rng=mulberry32(seed*97+3),kind=GROUNDS[this.groundName].kind;
  const k=Math.max(0.6,this.S/1.28); // keep texture the same physical size at any resolution
  const T=new Float32Array(w*h);
  if(kind==='weave'){
    const o1=octave(rng,w,h,1.6*k), o2=octave(rng,w,h,14*k), o3=octave(rng,w,h,90*k);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x;
      const wx=Math.sin(x*2.05/k+o3[i]*2), wy=Math.sin(y*2.05/k+o3[i]*2);
      T[i]=0.52+0.2*(wx*wy>0?Math.abs(wx):-Math.abs(wy))*0.9+0.22*(o1[i]-0.5)+0.18*(o2[i]-0.5); }
  } else if(kind==='tooth'){
    const o1=octave(rng,w,h,2.5*k), o2=octave(rng,w,h,7*k), o3=octave(rng,w,h,22*k);
    for(let i=0;i<w*h;i++) T[i]=0.15+0.4*o1[i]+0.35*o2[i]+0.25*o3[i];
  } else if(kind==='laid'){
    const o1=octave(rng,w,h,2*k), o2=octave(rng,w,h,6*k), o3=octave(rng,w,h,40*k);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; T[i]=0.5+0.06*Math.sin(y*1.25/k+o3[i]*5)+0.34*(o1[i]-0.5)+0.3*(o2[i]-0.5); }
  } else if(kind==='fibre'){
    const o1=octave(rng,w,h,1.5*k), o2=octave(rng,w,h,10*k);
    for(let i=0;i<w*h;i++) T[i]=0.5+0.18*(o1[i]-0.5)+0.16*(o2[i]-0.5);
    const nf=Math.round(w*h/900);
    for(let f=0;f<nf;f++){ let x=rng()*w, y=rng()*h, a=rng()*Math.PI*2; const len=(20+rng()*90)*k, d=(rng()<0.5?-1:1)*(0.1+rng()*0.16);
      for(let j=0;j<len;j++){ a+=(rng()-0.5)*0.12; x+=Math.cos(a); y+=Math.sin(a); const xi=x|0, yi=y|0; if(xi<0||yi<0||xi>=w||yi>=h) break; T[yi*w+xi]=clamp(T[yi*w+xi]+d,0,1); } }
  } else {
    const o1=octave(rng,w,h,1.5*k), o2=octave(rng,w,h,6*k);
    for(let i=0;i<w*h;i++) T[i]=0.5+0.3*(o1[i]-0.5)+0.2*(o2[i]-0.5);
  }
  const big=octave(rng,w,h,160*k);
  const col=hexRgb(this.tone), strength=kind==='fibre'?0.08:kind==='tooth'?0.11:kind==='laid'?0.12:kind==='weave'?0.1:0.05;
  const gctx=this.groundC.getContext('2d'), gid=gctx.createImageData(w,h), gd=gid.data;
  const lo=this.grainLoC.getContext('2d'), hi=this.grainHiC.getContext('2d');
  const lid=lo.createImageData(w,h), hid=hi.createImageData(w,h), ld=lid.data, hd=hid.data;
  for(let i=0;i<w*h;i++){
    const t=T[i], k=1-strength*(1-t)*1.6+0.03*(big[i]-0.5), j=i*4;
    gd[j]=clamp(col[0]*k,0,255); gd[j+1]=clamp(col[1]*k,0,255); gd[j+2]=clamp(col[2]*k,0,255); gd[j+3]=255;
    ld[j]=ld[j+1]=ld[j+2]=255; ld[j+3]=clamp((t-0.34)*4.2,0,1)*255;
    hd[j]=hd[j+1]=hd[j+2]=255; hd[j+3]=clamp((t-0.52)*5.5,0,1)*255;
  }
  this.gdata=gd;
  gctx.putImageData(gid,0,0); lo.putImageData(lid,0,0); hi.putImageData(hid,0,0);
  this.T=T;
  const hw=w>>1, hh=h>>1, hb=this.heightBase.getContext('2d'), hbd=hb.createImageData(hw,hh), hdd=hbd.data;
  for(let y=0;y<hh;y++) for(let x=0;x<hw;x++){ const v=(0.36+0.22*T[(y*2)*w+x*2])*255, j=(y*hw+x)*4; hdd[j]=hdd[j+1]=hdd[j+2]=v; hdd[j+3]=255; }
  hb.putImageData(hbd,0,0);
  if(kind==='warp') this._drawWarp(rng);
  this.patLo=this.sctx.createPattern(this.grainLoC,'no-repeat');
  this.patHi=this.sctx.createPattern(this.grainHiC,'no-repeat');
  this.mPatLo=this.mctx.createPattern(this.grainLoC,'no-repeat');
  this.mPatHi=this.mctx.createPattern(this.grainHiC,'no-repeat');
};

Engine.prototype.reset=function(){
  this.dent=null; if(this.pf) this.pf.fill(0);
  if(this.wet){ this.wet.fill(0); this.mkctx.clearRect(0,0,this.pw,this.ph); this.maskOn=false; }
  const c=this.ctx; c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.drawImage(this.groundC,0,0);
  const h=this.hctx; h.globalAlpha=1; h.globalCompositeOperation='source-over'; h.setTransform(1,0,0,1,0,0); h.drawImage(this.heightBase,0,0);
  if(this.wood) this._woodReset();
  if(this.cy) this._cyReset();
  if(this.et) this._etchReset();
  if(this.mb) this._mbReset();
  if(this.spec){ const sp=this.spctx; sp.globalAlpha=1; sp.globalCompositeOperation='source-over'; sp.fillStyle='rgb(0,235,0)'; sp.fillRect(0,0,this.pw,this.ph); this.tmctx.clearRect(0,0,this.pw,this.ph); }
  if(this.sizeC) this.szctx.clearRect(0,0,this.pw,this.ph);
};

