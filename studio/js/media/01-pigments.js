/* ---------- physics 10: pigments ----------
   Kubelka-Munk over 16 wavelength bands, 400-700 nm, the same model as the kit's pigments.py. A paint is
   absorption K and scattering S per band; mixtures add them; reflectance comes back through the K-M formula and is
   seen through the CIE observer under daylight. Any sRGB colour can be read back as paint: a table gives amounts of
   five base pigments, and a residual carries whatever paint can't reach, so a colour unmixed and remixed is exact. */
const PIG=(function(){
  const L=[]; for(let l=400;l<=700;l+=20) L.push(l); const NB=L.length;
  const g=(l,mu,s1,s2)=>{ const s=l<mu?s1:s2; return Math.exp(-0.5*((l-mu)/s)*((l-mu)/s)); };
  const D65=[82.75,93.43,104.86,117.81,115.92,109.35,104.79,104.41,100.0,95.79,90.01,87.70,83.70,80.21,78.28,71.61];
  const X=L.map(l=>1.056*g(l,599.8,37.9,31.0)+0.362*g(l,442.0,16.0,26.7)-0.065*g(l,501.1,20.4,26.2));
  const Y=L.map(l=>0.821*g(l,568.8,46.9,40.5)+0.286*g(l,530.9,16.3,31.1));
  const Z=L.map(l=>1.217*g(l,437.0,11.8,36.0)+0.681*g(l,459.0,26.0,13.8));
  const M=[[3.2406,-1.5372,-0.4986],[-0.9689,1.8758,0.0415],[0.0557,-0.2040,1.0570]], WHITE_R=0.93;
  const T=[0,1,2].map(r=>L.map((_,i)=>M[r][0]*X[i]*D65[i]+M[r][1]*Y[i]*D65[i]+M[r][2]*Z[i]*D65[i]));
  T.forEach(row=>{ const s=row.reduce((a,b)=>a+b,0)*WHITE_R; for(let i=0;i<NB;i++) row[i]/=s; });
  const sig=x=>1/(1+Math.exp(-x));
  const curve=d=>{ const k=d[0];
    if(k==='flat') return L.map(()=>d[1]);
    if(k==='step') return L.map(l=>d[3]+(d[4]-d[3])*sig((l-d[1])/d[2]));
    if(k==='bump') return L.map(l=>{ const w=l<d[1]?d[2]:(d[5]||d[2]); return d[3]+(d[4]-d[3])*Math.exp(-0.5*((l-d[1])/w)*((l-d[1])/w)); });
    if(k==='max'){ const cs=d[1].map(curve); return L.map((_,i)=>Math.max(...cs.map(c=>c[i]))); } };
  const P={};
  for(const n in PIGMENT_DEFS){ const d=PIGMENT_DEFS[n], s=d[d.length-2], st=d[d.length-1];
    const R=curve(d[0]==='max'?d.slice(0,2):d.slice(0,d.length-2)).map(v=>clamp(v,0.005,0.995));
    P[n]={K:R.map(v=>(1-v)*(1-v)/(2*v)*s*st), S:R.map(()=>s*st), scatter:s}; }
  const l2s=c=>{ c=c<0?0:c>1?1:c; return c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055; };
  const s2l=c=>c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);
  function toRgb(R,out){ let r=0,gg=0,b=0; for(let i=0;i<NB;i++){ r+=T[0][i]*R[i]; gg+=T[1][i]*R[i]; b+=T[2][i]*R[i]; } out[0]=l2s(r); out[1]=l2s(gg); out[2]=l2s(b); return out; }
  function kmInto(K,S,R){ for(let i=0;i<NB;i++){ const q=K[i]/Math.max(S[i],1e-9); R[i]=1+q-Math.sqrt(q*q+2*q); } return R; }
  function parse(rec){
    if(Array.isArray(rec)) return rec.map(([n,p])=>[String(n).toLowerCase(),+p]);
    if(rec && typeof rec==='object') return Object.keys(rec).map(n=>[n.toLowerCase(),+rec[n]]);
    return String(rec).split('+').map(part=>{ const m=part.trim().match(/^(.*?)\s*([0-9.]+)?$/); return [m[1].trim().toLowerCase(),m[2]?+m[2]:1]; });
  }
  const cache=new Map();
  function recipe(rec){ const key=typeof rec==='string'?rec:JSON.stringify(rec); if(cache.has(key)) return cache.get(key).slice();
    const K=new Float64Array(NB), S=new Float64Array(NB);
    for(const [n,p] of parse(rec)){ const q=P[n]; if(!q) continue; for(let i=0;i<NB;i++){ K[i]+=p*q.K[i]; S[i]+=p*q.S[i]; } }
    const out=toRgb(kmInto(K,S,new Float64Array(NB)),[0,0,0]).map(v=>Math.round(v*255)); cache.set(key,out); return out.slice(); }
  // the base pigments any colour is read back into
  const BASE=['phthalo blue','quinacridone magenta','hansa yellow','ivory black','titanium white'].map(n=>P[n]);
  let LUT=null; const LN=PIG_LUT_N;
  function lut(){ if(LUT) return LUT; const bin=(typeof atob==='function')?atob(PIG_LUT_B64):Buffer.from(PIG_LUT_B64,'base64').toString('binary');
    LUT=new Float32Array(bin.length); for(let i=0;i<bin.length;i++) LUT[i]=bin.charCodeAt(i)/255; return LUT; }
  const K5=new Float64Array(NB), S5=new Float64Array(NB), R5=new Float64Array(NB);
  function specOf(c,R){ const w=Math.max(0,1-c[0]-c[1]-c[2]-c[3]);
    for(let i=0;i<NB;i++){ let k=w*BASE[4].K[i], s=w*BASE[4].S[i]; for(let j=0;j<4;j++){ k+=c[j]*BASE[j].K[i]; s+=c[j]*BASE[j].S[i]; } K5[i]=k; S5[i]=s; }
    return kmInto(K5,S5,R||R5); }
  function evalC(c,out){ return toRgb(specOf(c),out); }
  // rgb 0..1 -> c (4 amounts) and residual (3), written into the arrays given
  function latent(r,gg,b,c,res){ const t=lut(), x=r*(LN-1), y=gg*(LN-1), z=b*(LN-1);
    const i0=Math.min(Math.floor(x),LN-2), j0=Math.min(Math.floor(y),LN-2), k0=Math.min(Math.floor(z),LN-2), fx=x-i0, fy=y-j0, fz=z-k0;
    c[0]=c[1]=c[2]=c[3]=0;
    for(let dx=0;dx<2;dx++) for(let dy=0;dy<2;dy++) for(let dz=0;dz<2;dz++){ const w=(dx?fx:1-fx)*(dy?fy:1-fy)*(dz?fz:1-fz); if(!w) continue;
      const o=(((i0+dx)*LN+(j0+dy))*LN+(k0+dz))*4; c[0]+=w*t[o]; c[1]+=w*t[o+1]; c[2]+=w*t[o+2]; c[3]+=w*t[o+3]; }
    const e=evalC(c,[0,0,0]); res[0]=r-e[0]; res[1]=gg-e[1]; res[2]=b-e[2]; }
  // two colours (0..255) mixed as wet paint: t of b into a
  const ca=[0,0,0,0], cb=[0,0,0,0], ra=[0,0,0], rb=[0,0,0], cm=[0,0,0,0], om=[0,0,0];
  function mixRgb(a,b,t){ if(t<=0) return a.slice(0,3); if(t>=1) return b.slice(0,3);
    latent(a[0]/255,a[1]/255,a[2]/255,ca,ra); latent(b[0]/255,b[1]/255,b[2]/255,cb,rb);
    for(let j=0;j<4;j++) cm[j]=ca[j]+(cb[j]-ca[j])*t; evalC(cm,om);
    return [0,1,2].map(j=>clamp((om[j]+ra[j]+(rb[j]-ra[j])*t)*255,0,255)); }
  // a transparent film whose colour over white is g, over a dry b: light passes through it twice (all 0..1)
  const Rb=new Float64Array(NB), Rg=new Float64Array(NB), Rx=new Float64Array(NB), ox=[0,0,0];
  function glazeInto(b,gl,out){ latent(b[0],b[1],b[2],ca,ra); latent(gl[0],gl[1],gl[2],cb,rb);
    specOf(ca,Rb); specOf(cb,Rg); for(let i=0;i<NB;i++) Rx[i]=Rb[i]*Rg[i]/WHITE_R; toRgb(Rx,ox);
    for(let j=0;j<3;j++) out[j]=clamp(ox[j]+ra[j]*gl[j]+rb[j]*b[j]-ra[j]*rb[j],0,1); return out; }
  // a stroke colour given as paint ('cadmium red 1 + titanium white 3', {'ultramarine':2,...}); null if it names no pigment
  function tryRecipe(h){ if(Array.isArray(h)) return null; if(typeof h==='string' && !/[g-z]/i.test(h.replace(/^#/,''))) return null;
    let ok=false; try{ for(const [n] of parse(h)) if(P[n]) ok=true; }catch(e){ return null; } return ok?recipe(h):null; }
  return {P,names:Object.keys(P),recipe,tryRecipe,mixRgb,latent,evalC,glazeInto,s2l,l2s};
})();


const FORMATS={ portrait:[800,1000], landscape:[1000,800], square:[1000,1000], tall:[625,1000], wide:[1000,625], leporello:[1000,300], banner:[1000,400] };   // banner: 5:2, for a header image   // leporello: a long strip folded into six panels
const GROUNDS={
  linen:    {color:'#efe9dd', kind:'weave', label:'Primed linen'},
  panel:    {color:'#ebe3d2', kind:'fine',  label:'Gessoed panel'},
  coldpress:{color:'#f7f4ec', kind:'tooth', label:'Cold-press watercolor paper'},
  hotpress: {color:'#f8f6f1', kind:'fine',  label:'Hot-press paper'},
  toned:    {color:'#9b9286', kind:'laid',  label:'Toned pastel paper'},
  bluegrey: {color:'#86929c', kind:'laid',  label:'Blue-grey pastel paper'},
  sand:     {color:'#c8b38c', kind:'laid',  label:'Sand pastel paper'},
  black:    {color:'#29292c', kind:'laid',  label:'Black pastel paper'},
  bristol:  {color:'#f6f4ef', kind:'fine',  label:'Bristol board'},
  newsprint:{color:'#e3dccb', kind:'fine',  label:'Newsprint'},
  mortar:   {color:'#b8b0a2', kind:'tooth', label:'Mortar bed'},
  washi:    {color:'#f3eee2', kind:'fibre', label:'Japanese paper'},
  warp:     {color:'#2f2924', kind:'warp',  label:'Cotton warp on the loom'}
};
const MEDIA={
  oil:       {core:0.86, bristle:0.8,  mix:0.22, impasto:0.11, reach:1150, opaque:true},
  acrylic:   {core:0.9,  bristle:0.62, mix:0.05, impasto:0.045,reach:800,  opaque:true},
  gouache:   {core:0.94, bristle:0.45, mix:0.1,  impasto:0.0,  reach:650,  opaque:true},
  watercolor:{core:0.0,  bristle:0.5,  mix:0.0,  impasto:0.0,  reach:500,  wet:true, grainAlpha:0.7},
  ink:       {core:0.0,  bristle:0.85, mix:0.0,  impasto:0.0,  reach:900},
  pastel:    {grainAlpha:0.92},
  charcoal:  {grainAlpha:0.88},
  graphite:  {grainAlpha:0.62},
  type:      {},
  mosaic:    {},
  woodcut:   {},
  cyan:      {},
  etch:      {},
  marble:    {}
};
const DEFAULT_TOOL={marble:'drop',etch:'needle',cyan:'coat',weave:'tabby',leaf:'lay',kintsugi:'gold',woodcut:'u',mosaic:'smalti',type:'key',oil:'round',acrylic:'round',gouache:'round',watercolor:'round',ink:'pen',pastel:'stick',charcoal:'stick',graphite:'pencil'};
const MEDIUM_NAMES={marble:'Marbling',etch:'Etching',cyan:'Cyanotype',weave:'Weaving',leaf:'Metal leaf',kintsugi:'Kintsugi',woodcut:'Woodcut',mosaic:'Mosaic',type:'Typewriter',oil:'Oil',acrylic:'Acrylic',gouache:'Gouache',watercolor:'Watercolor',ink:'Ink',pastel:'Soft pastel',charcoal:'Charcoal',graphite:'Graphite'};

function family(m,t){
  if(m==='type') return 'type';
  if(m==='mosaic') return 'mosaic';
  if(m==='woodcut') return 'wood';
  if(m==='leaf'||m==='kintsugi') return 'metal';
  if(m==='weave') return 'weave';
  if(m==='cyan') return 'cyan';
  if(m==='etch') return 'etch';
  if(m==='marble') return 'marble';
  if(t==='spatter') return 'spatter';
  if(t==='mask') return 'mask';
  if(t==='unmask') return 'unmask';
  if(t==='scratch') return 'scratch';
  if(t==='glaze') return 'wet';
  if(t==='lift'||t==='eraser') return 'lift';
  if(t==='blend'||t==='smudge') return 'smear';
  if(t==='knife') return 'knife';
  if(m==='watercolor'){ return (t==='dry') ? 'grain' : 'wet'; }
  if(m==='ink'){ return t==='wash' ? 'wet' : t==='sumi' ? 'sumi' : (t==='brush' ? 'bristle' : 'pen'); }
  if(m==='pastel'||m==='charcoal'||m==='graphite') return 'grain';
  return 'bristle';
}

