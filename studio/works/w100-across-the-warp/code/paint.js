/* Across the Warp: the studio's own loom, headless.
   An unfinished tapestry. Bare warp at the foot, an undyed header, then one band for every work in the gallery so far,
   in the order they were finished, each woven in its own measured colours; then one weft row of the next work, partway
   across, its yarn trailing up and away. usage: node paint.js <longPx> [framesDir stepsPerBand] */
const {createCanvas}=require('@napi-rs/canvas'); const Engine=require('./engine.js'); const fs=require('fs');
const PX=+process.argv[2]||1000, FR=process.argv[3]||'', STEPS=+process.argv[4]||8;
const bands=JSON.parse(fs.readFileSync(__dirname+'/bands.json','utf8'));
const W=800, FOOT=960, HEAD=12, HB=6.3;
const rect=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];
const strokes=[];
strokes.push({m:'weave',t:'tabby',yarn:'cotton',c:'undyed',d:900,p:rect(0,FOOT-HEAD,W,FOOT)});
bands.forEach((b,i)=>{ const y1=FOOT-HEAD-i*HB, y0=y1-HB;
  const s={m:'weave',t:'tabby',yarn:b.yarn,d:1000+i,p:rect(0,y0,W,y1)};
  if(b.dye==='heather'){ s.dye='heather'; s.cs=Array.from(new Set(b.cs)).slice(0,4); s.c=s.cs[0]; }
  else { s.dye='variegated'; s.cs=b.cs; s.c=b.cs[0]; s.run=84; }
  strokes.push(s); });
const TOP=FOOT-HEAD-bands.length*HB, ROW=3.6*0.5, REACH=452;
strokes.push({m:'weave',t:'tabby',yarn:'wool',c:'madder',d:2000,p:rect(0,TOP-ROW,REACH,TOP)});
strokes.push({m:'weave',t:'soumak',yarn:'wool',c:'madder',d:2001,p:[REACH,TOP-1, REACH+22,TOP-34, REACH+58,TOP-110, REACH+92,TOP-200, REACH+112,TOP-290, REACH+126,-12]});
const e=new Engine({createCanvas,format:'portrait',ground:'warp',medium:'weave',physics:14,longPx:PX,seed:100}); if(e.reset) e.reset();
let frame=0; const log=[]; let cur=-1; const grab=()=>{ log.push(cur); if(FR) fs.writeFileSync(`${FR}/f_${String(frame++).padStart(5,'0')}.jpg`,e.paint.toBuffer('image/jpeg',92)); };
grab(); e.beginPass({dry:0});
strokes.forEach((s,si)=>{ cur=si; const st=e.prepare(JSON.parse(JSON.stringify(s)),si);
  const n=FR?(si===strokes.length-1?48:si===strokes.length-2?48:STEPS):1;
  for(let k=1;k<=n;k++){ e.render(st,(k-1)/n,k/n); grab(); } });
if(!FR){ fs.writeFileSync(`still_${PX}.png`,e.paint.toBuffer('image/png')); fs.writeFileSync(`relief_${PX}.png`,e.height.toBuffer('image/png')); }
else { fs.writeFileSync(`${FR}/last.png`,e.paint.toBuffer('image/png')); fs.writeFileSync(`${FR}/log.json`,JSON.stringify(log)); }
console.log('done',PX,frame,'top',TOP.toFixed(1),'strokes',strokes.length);
