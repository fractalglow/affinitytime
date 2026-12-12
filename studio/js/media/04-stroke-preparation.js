/* ---------- stroke preparation ---------- */
Engine.prototype.prepare=function(s,idx){
  if(s && s.m==='type') return this._prepType(s,idx);
  if(s && s.m==='mosaic') return this._prepMosaic(s,idx);
  if(s && (s.m==='leaf'||s.m==='kintsugi')) return this._prepMetal(s,idx);
  if(s && s.m==='weave') return this._prepWeave(s,idx);
  if(s && s.m==='map') return this._prepMap(s,idx);
  if(s && s.m==='cyan') return this._prepCyan(s,idx);
  if(s && s.m==='etch') return this._prepEtch(s,idx);
  if(s && s.m==='marble') return this._prepMarble(s,idx);
  if(s && s.m==='woodcut' && !s._blk) s=this._woodStroke(s);
  const S=this.S, m=MEDIA[s.m]?s.m:'oil', t=s.t||DEFAULT_TOOL[m], fam=(this.v9&&m==='graphite')?'pencil':family(m,t);
  const rng=mulberry32(((s.d!=null?s.d:(idx||0)*7919+13))>>>0);
  const raw=[], P=s.p||[];
  for(let i=0;i+1<P.length;i+=2) raw.push([P[i]*S,P[i+1]*S]);
  if(!raw.length) raw.push([0,0]);
  if(raw.length===1) raw.push([raw[0][0]+0.6,raw[0][1]+0.4]);
  const st={s,m,t,fam,rng,r:Math.max(0.6,(s.s||8)*S),a:s.a==null?1:clamp(s.a,0,1),rgb:hexRgb(s.c),M:MEDIA[m]||{},done:false};
  const closed=(fam==='wet' && (t==='wash' || (t==='glaze' && s.s==null)));
  st.closed=closed;
  // smooth then resample at 1px
  // k: corners. true = every point is a corner (a polyline: the brush pivots or reverses there); or a list of point
  // indices. The path is smoothed only between corners. Strokes without k are smoothed everywhere, as always.
  const K=(!closed && s.k)?(s.k===true?raw.map((_,i)=>i):s.k.filter(i=>i>0&&i<raw.length-1)):null;
  let sm;
  if(K && K.length){
    const cut=[0,...[...new Set(K)].filter(i=>i>0&&i<raw.length-1).sort((a,b)=>a-b),raw.length-1]; sm=[];
    for(let j=0;j+1<cut.length;j++){ const a=cut[j], b=cut[j+1], run=raw.slice(a,b+1);
      let part=run.length>=3?catmull(run,false):[];
      if(run.length<3){ const L=Math.hypot(run[1][0]-run[0][0],run[1][1]-run[0][1]), st2=Math.max(2,Math.ceil(L/2)); for(let q=0;q<st2;q++){ const t=q/st2; part.push([lerp(run[0][0],run[1][0],t),lerp(run[0][1],run[1][1],t),t]); } }
      for(const q of part) sm.push([q[0],q[1],(q[2]||0)+a,j]); }
    const last=raw[raw.length-1]; sm.push([last[0],last[1],raw.length-1,cut.length-2]);
  } else sm=catmull(raw,closed);
  if(closed) sm.push(sm[0]);
  const samples=[]; let acc=0, prev=sm[0];
  const W=s.w;
  const pAt=u=>{ if(!W||!W.length) return 1; const i=Math.floor(u), f=u-i; const a=W[clamp(i,0,W.length-1)], b=W[clamp(i+1,0,W.length-1)]; return lerp(a,b,f); };
  samples.push({x:prev[0],y:prev[1],d:0,pw:pAt(prev[2]||0)});
  let carry=0;
  for(let i=1;i<sm.length;i++){
    const q=sm[i], dx=q[0]-prev[0], dy=q[1]-prev[1], L=Math.hypot(dx,dy);
    if(L<1e-6){ continue; }
    let pos=1-carry;
    while(pos<=L){ const f=pos/L; acc+=1; samples.push({x:prev[0]+dx*f,y:prev[1]+dy*f,d:acc,pw:pAt(lerp(prev[2]||0,q[2]||0,f)),seg:K?(f<0.5?prev[3]:q[3]):0}); pos+=1; }
    carry=L-(pos-1);
    prev=q;
  }
  if(samples.length<2) samples.push({x:samples[0].x+0.7,y:samples[0].y+0.3,d:1,pw:1});
  const n=samples.length, len=samples[n-1].d||1;
  // direction + taper
  let tp=this._taper(m,t);
  if(s.taper===false) tp=[0.0001,1,0.0001,1];
  else if(this.v12 && !(W&&W.length) && (s.s==null?8:+s.s)<=2.2 && len>st.r*5 && m!=='woodcut' && m!=='type' && t!=='knife' && !st.closed){ tp=[0.24,0.28,0.38,0.1]; }
  else if(this.v4 && m!=='woodcut'){ const bw=Math.max(2,st.r*2); tp=[Math.min(tp[0],2.5*bw/len),tp[1],Math.min(tp[2],3.5*bw/len),tp[3]]; }
  for(let i=0;i<n;i++){
    let ia=Math.max(0,i-3), ib=Math.min(n-1,i+3);
    if(K){ const g=samples[i].seg; while(ia<i && samples[ia].seg!==g) ia++; while(ib>i && samples[ib].seg!==g) ib--; if(ia===ib){ ia=Math.max(0,i-1); ib=Math.min(n-1,i+1); } }   // at a corner, take the direction from this side only
    const a=samples[ia], b=samples[ib];
    samples[i].th=Math.atan2(b.y-a.y,b.x-a.x);
    const f=samples[i].d/len;
    let p=1;
    if(f<tp[0]) p*=lerp(tp[1],1,f/tp[0]);
    if(f>1-tp[2]) p*=lerp(1,tp[3],(f-(1-tp[2]))/tp[2]);
    samples[i].p=clamp(p*samples[i].pw,0.05,1.3);
  }
  st.samples=samples; st.n=n; st.len=len;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of samples){ if(q.x<x0)x0=q.x; if(q.y<y0)y0=q.y; if(q.x>x1)x1=q.x; if(q.y>y1)y1=q.y; }
  st.box=[x0,y0,x1,y1];
  this['_init_'+fam] && this['_init_'+fam](st);
  return st;
};
Engine.prototype._taper=function(m,t){
  if(m==='woodcut'){ if(t==='knife'||t==='v') return [0.12,0.15,0.18,0.1]; if(t==='u'||t==='clear') return [0.06,0.55,0.1,0.45]; if(t==='draw') return [0.05,0.6,0.08,0.6]; return [0.01,1,0.01,1]; }
  if(m==='ink'&&t==='pen') return [0.06,0.35,0.12,0.25];
  if(m==='ink'&&t==='brush') return [0.12,0.25,0.3,0.1];
  if(m==='ink'&&t==='sumi') return [0.035,0.62,0.1,0.3];
  if(m==='pastel'||m==='charcoal'||m==='graphite') return [0.05,0.7,0.08,0.6];
  if(t==='knife') return [0.02,0.9,0.05,0.8];
  if(m==='watercolor') return [0.08,0.55,0.2,0.35];
  return [0.1,0.55,0.22,0.4];
};
Engine.prototype.pointAt=function(st,f){
  if(st.motion){ const ms=st.motion, i=clamp(Math.floor(f*(ms.length-1)),0,ms.length-1); return {x:ms[i][0]/this.S,y:ms[i][1]/this.S}; }
  const i=clamp(Math.floor(f*(st.n-1)),0,st.n-1), q=st.samples[i]; return {x:q.x/this.S,y:q.y/this.S};
};
/* Duration hint in "units of travel" for the animator */
Engine.prototype.travel=function(st){
  if(st.m==='woodcut'&&(st.t==='ink'||st.t==='print')) return st.t==='ink'?1500:2400;
  if(st.m==='woodcut'&&st.t==='draw') return st.len/this.S/3;
  if(st.fam==='wet'&&st.closed){ return Math.min(st.motionLen/this.S,6500); }   // a big wash is laid in about twelve seconds, not a minute
  if(st.fam==='spatter') return 120;
  if(st.fam==='weave') return Math.max(st.motionLen/this.S, st.ops.length*1.2);
  return st.len/this.S;
};

Engine.prototype.render=function(st,f0,f1){
  if(f1<=f0 && !(f0===0&&f1===0)) return;
  if(LAYERED[st.fam]) this._layered(st,f0,f1);
  else { const fn=this['_draw_'+st.fam]; if(fn) fn.call(this,st,f0,f1); }
  if(f1>=1 && !st.deposited){ st.deposited=true; if(this.v2) this._deposit(st);
    if(this.pf && (st.m==='pastel'||st.m==='charcoal')){ if(st.fam==='grain') this._pfAdd(st,0.05*st.a); else if(st.fam==='smear') this._pfAdd(st,0.3*st.a); } }
};
