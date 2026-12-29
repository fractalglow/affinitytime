import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
const helper=`const seedRandom=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};`;
const {vesselMesh,sculptureOBJ,grayScott}=vm.runInNewContext(helper+fs.readFileSync("worker/forms.js","utf8")+"\n;({vesselMesh,sculptureOBJ,grayScott})");
const form={room:"sculpture",seed:417,phase:.57,detail:.65,palette:"aurora",angle:.18};
const m=vesselMesh(form,48,31,1),edges=new Map();assert.ok(m.vertices.flat().every(Number.isFinite));
for(const f of m.faces){assert.equal(new Set(f).size,3);for(let i=0;i<3;i++){let a=f[i],b=f[(i+1)%3];assert.ok(a>=0&&b<m.vertices.length);let key=[a,b].sort((x,y)=>x-y).join(",");let counts=edges.get(key)||[0,0];counts[a<b?0:1]++;edges.set(key,counts)}}
assert.ok([...edges.values()].every(([a,b])=>a===1&&b===1),"Every edge should have exactly two opposing orientations");
assert.ok(m.vertices.length-edges.size+m.faces.length===2,"Closed hollow bowl shell (genus zero)");
assert.equal(vesselMesh(form,48,31,.5).height,m.height*.5);
const obj=sculptureOBJ(form);assert.ok(obj.includes("\nv ")&&obj.includes("\nf "));
const life={room:"living",seed:3181,phase:.85,detail:.58,palette:"moss"};
const s=grayScott(life,1,60,46),q=grayScott(life,1,60,46),start=grayScott(life,0,60,46);
assert.deepEqual(s.v,q.v);assert.ok(s.u.every(x=>Number.isFinite(x)&&x>=0&&x<=1.5));assert.ok(s.v.every(x=>Number.isFinite(x)&&x>=0&&x<=1.5));
assert.notDeepEqual(s.v,start.v);assert.ok(Math.max(...s.v)>0.1&&Math.min(...s.v)<0.1);
console.log("Sculpture: closed, consistently oriented triangular manifold; process and OBJ checks passed. Growth: deterministic, finite, nonnegative and nontrivial. Steps:",s.steps,"peak V:",Math.max(...s.v).toFixed(4));
