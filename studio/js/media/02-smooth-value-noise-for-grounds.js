/* ---------- smooth value noise for grounds ---------- */
function makeGrid(rng,gw,gh){ const a=new Float32Array((gw+2)*(gh+2)); for(let i=0;i<a.length;i++) a[i]=rng(); return a; }
function octave(rng,w,h,cell){
  const gw=Math.ceil(w/cell)+1, gh=Math.ceil(h/cell)+1, g=makeGrid(rng,gw,gh), out=new Float32Array(w*h), stride=gw+2;
  for(let y=0;y<h;y++){ const gy=y/cell, yi=gy|0, fy=gy-yi, sy=fy*fy*(3-2*fy);
    for(let x=0;x<w;x++){ const gx=x/cell, xi=gx|0, fx=gx-xi, sx=fx*fx*(3-2*fx), i=yi*stride+xi;
      const a=g[i], b=g[i+1], c=g[i+stride], d=g[i+stride+1];
      out[y*w+x]=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy; } }
  return out;
}

