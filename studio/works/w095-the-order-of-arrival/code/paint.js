/* The Order of Arrival: the studio's own watercolour engine, headless.
   Two hands' marks, identical in every run (fixed seeds d), arrive A-then-B, B-then-A, or each alone on an untouched sheet. */
const {createCanvas}=require('@napi-rs/canvas'); const Engine=require('./engine.js')   /* build it first: python3 make_engine.py */; const fs=require('fs');
const PX=+process.argv[2]||680, FR=process.argv[3]||'';            // FR: a folder to write frames into (making film)
const A=[{m:'watercolor',t:'wash',c:'ultramarine',a:0.75,d:101,p:[130,260,420,190,610,300,600,560,420,700,170,640,110,450]},
         {m:'watercolor',t:'round',c:'phthalo blue',a:0.9,s:30,d:102,p:[220,820,420,580,640,390,860,190],w:[0.7,1,1,0.8]}];
const B=[{m:'watercolor',t:'wash',c:'hansa yellow',a:0.7,d:201,p:[400,330,700,260,900,380,880,650,650,760,420,690,380,500]},
         {m:'watercolor',t:'round',c:'quinacridone magenta',a:0.9,s:28,d:202,p:[160,210,380,420,600,610,830,850],w:[0.8,1,1,0.7]}];
const SECOND_DRY=+(process.env.SECOND_DRY||1);   // minutes between the first hand's pass and the second's: the first is still wet
function sheet(){ const e=new Engine({createCanvas,format:'square',ground:'coldpress',physics:12,longPx:PX}); if(e.reset) e.reset(); return e; }
let frame=0;
function grab(e,tag){ if(!FR) return; fs.writeFileSync(`${FR}/${tag}_${String(frame++).padStart(5,'0')}.png`,e.paint.toBuffer('image/png')); }
function paint(passes,tag,steps){
  const e=sheet(); grab(e,tag);
  passes.forEach((ps,pi)=>{ e.beginPass({dry:pi===0?0:SECOND_DRY});
    ps.forEach((s,si)=>{ const st=e.prepare(JSON.parse(JSON.stringify(s)),si);
      if(FR&&steps){ for(let k=1;k<=steps;k++){ e.render(st,(k-1)/steps,k/steps); grab(e,tag);} } else e.render(st,0,1); }); });
  return e;
}
const out={AB:paint([A,B],'AB',FR?48:0), BA:paint([B,A],'BA',FR?48:0), A:paint([A],'A',FR?48:0), B:paint([B],'B',FR?48:0), paper:sheet()};
if(!FR) for(const k in out) fs.writeFileSync(`p_${k}.png`,out[k].paint.toBuffer('image/png'));
console.log('done',PX,frame);
