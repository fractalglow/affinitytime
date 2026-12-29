import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const helpers='const seedRandom=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};const mix=(a,b,t)=>a+(b-a)*t;';
const {makeSurfaceField,surfaceValue,materialPigment,transferSurface,transferPigment,defaultTransmutation,grayScott,waterSim,studioMaterials}=vm.runInNewContext(helpers+['surface-data','materials','forms','transmutation'].map(x=>fs.readFileSync('worker/'+x+'.js','utf8')).join('\n')+'\n;({makeSurfaceField,surfaceValue,materialPigment,transferSurface,transferPigment,defaultTransmutation,grayScott,waterSim,studioMaterials})');
const r=defaultTransmutation(),g=grayScott(r.source),f=makeSurfaceField(r.source);
assert.equal(f.W,g.W);assert.equal(f.H,g.H);
for(let i=0;i<f.values.length;i++)assert.ok(Math.abs(f.values[i]-Math.max(0,Math.min(1,(g.v[i]-.018)*3.5)))<1e-7);
assert.ok(f.values.every(x=>Number.isFinite(x)&&x>=0&&x<=1));assert.ok(Math.max(...f.values)>.5&&Math.min(...f.values)<.1);
for(let v of [0,.2,.7,1]){assert.equal(surfaceValue(f,0,v),surfaceValue(f,1,v));assert.ok(Math.abs(surfaceValue(f,.999999,v)-surfaceValue(f,0,v))<.001)}
const wr={room:'water',seed:527,phase:.7,detail:.6,palette:'moss',dabs:[{x:.12,y:.42,r:.09,water:.8,load:.9,pigment:0,wait:2}]};
const wa=waterSim(wr),wf=makeSurfaceField(wr);assert.equal(wf.W,wa.W);assert.equal(wf.H,wa.H);
for(let i=0;i<wf.values.length;i++){let m=0;for(let p=0;p<5;p++)m+=wa.bound[p*wa.N+i]+wa.mobile[p*wa.N+i];assert.ok(Math.abs(wf.values[i]-(1-Math.exp(-3.3*m)))<1e-7)}
for(let v of [.3,.7]){assert.equal(surfaceValue(wf,0,v),surfaceValue(wf,1,v));assert.ok(Math.abs(surfaceValue(wf,.2,v)-surfaceValue(wf,.8,v))<1e-9)}
const a=transferSurface(r,0),b=transferSurface(r,1),pt=[1,1.2,0];assert.deepEqual(transferPigment(a,pt,2.5,"outer"),materialPigment(r.material,0));assert.notDeepEqual(materialPigment(studioMaterials[0],.8),materialPigment(studioMaterials[1],.8));
assert.ok(transferPigment(b,pt,2.5,"outer").every(Number.isFinite));
console.log("Transmutation: exact source-grid values, bounded deterministic field, cylindrical seam continuity, mirrored watercolor, zero-transfer limit and material distinctions passed.");
