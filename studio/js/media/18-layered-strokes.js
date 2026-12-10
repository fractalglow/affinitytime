/* ---------- layered strokes ----------
   Body geometry accumulates on layer A at full strength (a union, so overlapping
   segments never double up); streaks and specks go on layer B with their own alpha.
   Each frame the touched region is rebuilt from the saved base, so a stroke painted
   live in many small steps looks exactly like one painted at once. */
const LAYERED={bristle:1,pen:1,knife:1,grain:1,pencil:1,sumi:1};
Engine.prototype._layered=function(st,f0,f1){
  const n=st.n, i0=Math.floor(f0*(n-1)), i1=Math.max(i0+1,Math.floor(f1*(n-1)));
  const pad=st.r*1.8+6;
  if(!st.captured){
    const [x0,y0,x1,y1]=st.box;
    st.lbox=[Math.max(0,Math.floor(x0-pad)),Math.max(0,Math.floor(y0-pad)),Math.min(this.pw,Math.ceil(x1+pad)),Math.min(this.ph,Math.ceil(y1+pad))];
    const [a,b,c2,d]=st.lbox, w=c2-a, h=d-b;
    if(w>0&&h>0){
      this.bctx.globalCompositeOperation='copy'; this.bctx.globalAlpha=1; this.bctx.drawImage(this.paint,a,b,w,h,a,b,w,h);
      this.sctx.clearRect(a,b,w,h); this.lctx.clearRect(a,b,w,h);
    }
    st.captured=true;
  }
  const info=this['_draw_'+st.fam](st,i0,i1)||{};
  // region touched by this step
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const S=st.samples;
  for(let i=Math.max(0,i0-2);i<=i1;i++){ const q=S[i]; if(q.x<x0)x0=q.x; if(q.y<y0)y0=q.y; if(q.x>x1)x1=q.x; if(q.y>y1)y1=q.y; }
  const L=st.lbox;
  x0=Math.max(L[0],Math.floor(x0-pad)); y0=Math.max(L[1],Math.floor(y0-pad)); x1=Math.min(L[2],Math.ceil(x1+pad)); y1=Math.min(L[3],Math.ceil(y1+pad));
  if(info.full){ x0=L[0]; y0=L[1]; x1=L[2]; y1=L[3]; }
  const w=x1-x0, h=y1-y0;
  if(w>0&&h>0) this._composite(st,x0,y0,w,h);
  if(f1>=1 && this.v10 && PAINTS[st.m] && (st.fam==='bristle'||st.fam==='knife')){ const [a,b,c2,d]=st.lbox; if(c2>a&&d>b) this._kmComposite(st,a,b,c2-a,d-b); }
  if(f1>=1){ const [a,b,c2,d]=st.lbox; this.sctx.clearRect(a,b,c2-a,d-b); this.lctx.clearRect(a,b,c2-a,d-b); }
};
Engine.prototype._composite=function(st,x,y,w,h){
  const c=this.ctx;
  if(this.maskOn && (st.m==='watercolor'||st.m==='ink')){ for(const L of [this.sctx,this.lctx]){ L.save(); L.globalCompositeOperation='destination-out'; L.globalAlpha=1; L.drawImage(this.maskC,x,y,w,h,x,y,w,h); L.restore(); } }
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  c.globalCompositeOperation='copy'; c.globalAlpha=1; c.drawImage(this.base,x,y,w,h,x,y,w,h);
  if(st.fam==='pencil'){ c.restore(); this._pencilComposite(st,x,y,w,h); return; }
  c.globalCompositeOperation=st.comp||'source-over';
  if(st.fam==='grain'){
    const m=this.mctx; m.globalCompositeOperation='copy'; m.globalAlpha=1; m.drawImage(this.scratch,x,y,w,h,x,y,w,h);
    m.save(); m.beginPath(); m.rect(x,y,w,h); m.clip(); m.globalCompositeOperation='destination-in';
    m.fillStyle=st.heavy>0.72?this.mPatLo:this.mPatHi; m.fillRect(x,y,w,h); m.restore();
    c.globalAlpha=clamp(st.layerA,0,1); c.drawImage(this.mask,x,y,w,h,x,y,w,h);
  } else if(st.layerA>0){
    c.globalAlpha=clamp(st.layerA,0,1); c.drawImage(this.scratch,x,y,w,h,x,y,w,h);
  }
  c.globalAlpha=1; c.drawImage(this.layerB,x,y,w,h,x,y,w,h);
  c.restore();
  c.globalAlpha=1; c.globalCompositeOperation='source-over';
};

/* physics 10: once a stroke is down, where it lies on wet paint the two mix as pigment. The stroke's own colour and
   coverage are drawn alone onto a clear layer; each covered pixel then mixes into the paint beneath by K-M, in
   proportion to its coverage and to how wet the paint under it is. Over dry paint it simply lies on top. */
const PAINTS={oil:1,acrylic:1,gouache:1};
Engine.prototype._kmComposite=function(st,x,y,w,h){
  if(!this.kmC || this.kmC.width<this.pw){ this.kmC=this.cc(this.pw,this.ph); this.kmx=this.kmC.getContext('2d',{willReadFrequently:true}); }
  const k=this.kmx; k.save(); k.setTransform(1,0,0,1,0,0); k.globalCompositeOperation='source-over'; k.clearRect(x,y,w,h);
  if(st.layerA>0){ k.globalAlpha=clamp(st.layerA,0,1); k.drawImage(this.scratch,x,y,w,h,x,y,w,h); }
  k.globalAlpha=1; k.drawImage(this.layerB,x,y,w,h,x,y,w,h); k.restore();
  if(this.maskOn) return;
  const SD=k.getImageData(x,y,w,h).data, B=this.bctx.getImageData(x,y,w,h).data, out=this.ctx.getImageData(x,y,w,h), O=out.data;
  const ws=this.ws, under=[0,0,0], col=[0,0,0]; let changed=false;
  for(let j=0;j<h;j++){ const cy=clamp(Math.floor((y+j)/ws),0,this.wh-1)*this.ww;
    for(let i=0;i<w;i++){ const p=(j*w+i)*4, a=SD[p+3]/255; if(a<0.02) continue;
      const wv=this.wet[cy+clamp(Math.floor((x+i)/ws),0,this.ww-1)]; if(wv<0.15) continue;
      under[0]=B[p]; under[1]=B[p+1]; under[2]=B[p+2]; col[0]=SD[p]; col[1]=SD[p+1]; col[2]=SD[p+2];
      if(Math.abs(under[0]-col[0])+Math.abs(under[1]-col[1])+Math.abs(under[2]-col[2])<9) continue;
      const m=PIG.mixRgb(under,col,a), wk=clamp((wv-0.15)/0.35,0,1);
      for(let c=0;c<3;c++){ const so=under[c]+(col[c]-under[c])*a; O[p+c]=so+(m[c]-so)*wk; }
      changed=true; } }
  if(changed) this.ctx.putImageData(out,x,y);
};

