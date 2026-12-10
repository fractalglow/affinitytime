/* ---------- physics 9: graphite pencil ---------- */
/* grade: [darkest value it can reach (fraction of white), how deep into the tooth it reaches at full pressure, how much of
   the remaining way to its darkest value one pass goes]. Hard grades stay light and silvery; soft ones go deep and dark. */
const PENCIL_GRADES={'6H':[0.80,0.30,0.30],'4H':[0.72,0.38,0.35],'2H':[0.62,0.46,0.40],'H':[0.55,0.52,0.45],'F':[0.50,0.56,0.48],'HB':[0.46,0.60,0.50],
  'B':[0.39,0.68,0.55],'2B':[0.32,0.76,0.60],'3B':[0.28,0.81,0.64],'4B':[0.24,0.86,0.68],'6B':[0.17,0.96,0.75],'8B':[0.12,1.06,0.82]};
Engine.PENCIL_GRADES=PENCIL_GRADES;
Engine.prototype._init_pencil=function(st){
  const t=st.t;
  st.mode=(t==='eraser')?'erase':(t==='knead'||t==='lift')?'knead':(t==='blend'||t==='smudge'||t==='stump'||t==='tortillon')?'blend':(t==='indent')?'indent':'draw';
  st.side=(t==='side');
  const G=PENCIL_GRADES[st.s.g]||PENCIL_GRADES.HB; st.G=G;
  const v=G[0]; st.ceil=[v*226+6,v*228+6,v*236+8];       // graphite's grey, faintly cool
  if(!this.PT) this._pencilTooth();
  if(st.mode==='indent' && !this.dent) this.dent=new Float32Array(this.pw*this.ph);
};
/* the tooth a pencil feels: much finer than the ground's texture (paper fibres a fraction of a millimetre across), with
   the ground's own texture showing through on toothy papers. Normalised to 0..1. */
Engine.prototype._pencilTooth=function(){
  const w=this.pw, h=this.ph, k=Math.max(0.6,this.S/1.28), rng=mulberry32(4441), kind=GROUNDS[this.groundName].kind;
  const f1=octave(rng,w,h,0.9*k), f2=octave(rng,w,h,2.2*k), T=this.T, PT=new Float32Array(w*h);
  const wt=(kind==='tooth'||kind==='laid'||kind==='weave')?0.5:kind==='fibre'?0.3:0.15;
  for(let i=0;i<w*h;i++) PT[i]=(1-wt)*(0.62*f1[i]+0.38*f2[i])+wt*T[i];
  const a=[]; for(let i=0;i<PT.length;i+=53) a.push(PT[i]); a.sort((p,q)=>p-q);
  const lo=a[Math.floor(a.length*0.03)], hi=a[Math.floor(a.length*0.97)];
  for(let i=0;i<PT.length;i++) PT[i]=clamp((PT[i]-lo)/(hi-lo),0,1);
  this.PT=PT;
};
Engine.prototype._draw_pencil=function(st,i0,i1){
  const S=st.samples, A=this.sctx, r=st.r, step=Math.max(0.6,r*(st.side?0.18:0.3));
  A.save(); A.globalCompositeOperation='lighten'; A.globalAlpha=1;
  let last=-1e9;
  for(let i=Math.max(0,i0-1);i<=i1;i++){ const q=S[i]; if(q.d-last<step && i!==i1) continue; last=q.d;
    const p=clamp(q.p*st.a,0,1), g=Math.round(255*p); A.fillStyle='rgb('+g+','+g+','+g+')';
    const rr=r*(0.85+0.15*Math.min(1,q.p));
    A.beginPath();
    if(st.side){ const ang=(st.s.ang!=null)?st.s.ang*Math.PI/180:q.th+Math.PI/2, ca=Math.cos(ang), sa=Math.sin(ang), ln=rr, wd=Math.max(0.7,rr*0.22);
      A.moveTo(q.x+ca*ln-sa*wd,q.y+sa*ln+ca*wd); A.lineTo(q.x-ca*ln-sa*wd,q.y-sa*ln+ca*wd); A.lineTo(q.x-ca*ln+sa*wd,q.y-sa*ln-ca*wd); A.lineTo(q.x+ca*ln+sa*wd,q.y+sa*ln-ca*wd); A.closePath(); }
    else A.arc(q.x,q.y,Math.max(0.45,rr),0,Math.PI*2);
    A.fill(); }
  A.restore();
};
Engine.prototype._pencilComposite=function(st,x,y,w,h){
  const c=this.ctx, pw=this.pw, PT=this.PT;
  const base=this.bctx.getImageData(x,y,w,h).data, sc=this.sctx.getImageData(x,y,w,h).data, out=c.createImageData(w,h), o=out.data, gd=this.gdata;
  const mode=st.mode, G=st.G, ce=st.ceil, dent=this.dent;
  let blur=null;
  if(mode==='blend'){   // a tortillon: what is under it, evened out and pushed into the valleys
    const R=Math.max(1,Math.round(st.r*0.6)), tmp=new Float32Array(w*h*3); blur=new Float32Array(w*h*3);
    for(let yy=0;yy<h;yy++){ let s0=0,s1=0,s2=0,n=0; for(let xx=-R;xx<w+R;xx++){ const xa=xx+R; if(xa>=0&&xa<w){ const j=(yy*w+xa)*4; s0+=base[j]; s1+=base[j+1]; s2+=base[j+2]; n++; } const xb=xx-R-1; if(xb>=0&&xb<w){ const j=(yy*w+xb)*4; s0-=base[j]; s1-=base[j+1]; s2-=base[j+2]; n--; } if(xx>=0&&xx<w){ const k=(yy*w+xx)*3; tmp[k]=s0/n; tmp[k+1]=s1/n; tmp[k+2]=s2/n; } } }
    for(let xx=0;xx<w;xx++){ let s0=0,s1=0,s2=0,n=0; for(let yy=-R;yy<h+R;yy++){ const ya=yy+R; if(ya>=0&&ya<h){ const k=(ya*w+xx)*3; s0+=tmp[k]; s1+=tmp[k+1]; s2+=tmp[k+2]; n++; } const yb=yy-R-1; if(yb>=0&&yb<h){ const k=(yb*w+xx)*3; s0-=tmp[k]; s1-=tmp[k+1]; s2-=tmp[k+2]; n--; } if(yy>=0&&yy<h){ const k=(yy*w+xx)*3; blur[k]=s0/n; blur[k+1]=s1/n; blur[k+2]=s2/n; } } }
  }
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){
    const j=(yy*w+xx)*4, gi=(y+yy)*pw+(x+xx); o[j]=base[j]; o[j+1]=base[j+1]; o[j+2]=base[j+2]; o[j+3]=255;
    const cov=(sc[j+3]/255)*(sc[j]/255); if(cov<=0.002) continue;
    const tn=PT[gi];
    if(mode==='draw'){
      const reach=cov*G[1], th=1-reach;
      const soft=0.22+0.2*G[1];                                   // soft grades fill the tooth more evenly
      let f=clamp((tn-(th-soft))/(2*soft),0,1); f=f*f*(3-2*f);
      if(reach>0.85) f=Math.max(f,clamp((reach-0.85)*1.6,0,1)*0.6);   // pressed hard, the valleys start to fill too
      f=f+(1-f)*Math.min(1,cov*1.15)*0.26;                         // and a faint film everywhere the point passed, so a light line stays a line
      if(dent) f*=1-dent[gi];
      const k=f*G[2];
      for(let ch=0;ch<3;ch++){ const b=base[j+ch]; if(b>ce[ch]) o[j+ch]=b+(ce[ch]-b)*k; }
    } else if(mode==='erase'||mode==='knead'){
      const k=cov*(mode==='erase'?0.9*(0.82+0.18*tn):0.5*(0.5+0.5*tn));   // the peaks give it up first; the valleys keep a ghost
      for(let ch=0;ch<3;ch++){ const b=base[j+ch], pp=gd[gi*4+ch]; o[j+ch]=b+(pp-b)*k; }
    } else if(mode==='blend'){
      const k=cov*0.75, kk=(yy*w+xx)*3;
      for(let ch=0;ch<3;ch++){ const b=base[j+ch]; o[j+ch]=b+(blur[kk+ch]-b)*k; }
    } else if(mode==='indent'){
      dent[gi]=Math.max(dent[gi],clamp(cov*1.4,0,1)*0.92);    // nothing shows yet: the paper is pressed down
    }
  }
  c.putImageData(out,x,y);
};

