/* A small dependency-free WebGL gallery. World coordinate units are approximate meters.
   Artwork textures come directly from their archived recipes or original imported images. */
function spatialGallery(){
  const slots=[
    {x:-3.8,z:-5.85,axis:"back",width:3.15,h:2.36,y:2.23},
    {x:0,z:-5.85,axis:"back",width:3.15,h:2.36,y:2.23},
    {x:3.8,z:-5.85,axis:"back",width:3.15,h:2.36,y:2.23},
    {x:-6.38,z:-2.3,axis:"left",width:3.0,h:2.25,y:2.18},
    {x:6.38,z:-2.3,axis:"right",width:3.0,h:2.25,y:2.18},
    {x:-6.38,z:2.4,axis:"left",width:3.0,h:2.25,y:2.18},
    {x:6.38,z:2.4,axis:"right",width:3.0,h:2.25,y:2.18}
  ];
  const groups=Math.max(1,Math.ceil(works.length/slots.length));
  setPage(head("The Walkable Gallery","Enter the same room as the works. Wander, change your vantage, and step closer to anything that draws you.","Spatial exhibition")+
    '<div class="spatial-shell"><div class="spatial-stage"><canvas id="spatial-canvas" tabindex="0" aria-label="Three-dimensional gallery. Use W A S D or the directional controls to walk and turn." role="application"></canvas><div class="spatial-top"><div><span class="eyebrow">The North Gallery</span><p id="exhibition-label">Opening exhibition</p></div><button class="btn ghost" id="reset-view">Return to entrance</button></div><div class="spatial-overlay"><div class="reticle"></div></div><div class="spatial-bottom"><div class="spatial-hint">Drag to look around · W A S D to move · tap a painting to examine it</div><div class="direction-pad" aria-label="Gallery movement"><button data-move="turnLeft" aria-label="Turn left">↶</button><button data-move="forward" aria-label="Walk forward">↑</button><button data-move="turnRight" aria-label="Turn right">↷</button><button data-move="left" aria-label="Step left">‹</button><button data-move="back" aria-label="Walk backward">↓</button><button data-move="right" aria-label="Step right">›</button></div></div></div><aside class="spatial-side"><h2>On these walls</h2><label class="caption" for="wing-select">Exhibition</label><select id="wing-select">'+Array.from({length:groups},(_,i)=>'<option value="'+i+'">'+(groups===1?"All exhibited works":"Exhibition "+(i+1))+'</option>').join("")+'</select><div id="spatial-list" class="spatial-list"></div><div id="spatial-selection"></div><a class="btn ghost" href="#gallery">Browse the flat gallery</a></aside></div><div class="info">This spatial gallery is a live, rendered geometric room. The artworks on its walls are the archived works, not invented reproductions. The soft light and architectural materials are stylized shading.</div>');
  const canvas=$("#spatial-canvas"),gl=canvas.getContext("webgl",{antialias:true,alpha:false});
  if(!gl){$(".spatial-stage").innerHTML='<div class="empty" style="padding:50px">This browser does not support the 3D renderer. All works are still available in the flat gallery.<p><a class="btn" href="#gallery">Open gallery</a></p></div>';$("#spatial-list").innerHTML=works.map(w=>'<a class="spatial-item" href="#work/'+esc(w.id)+'">'+esc(w.title)+'</a>').join("");$("#wing-select").disabled=true;return;}
  let exhibition=0,cur=[],selected=null,mesh=[],textures=[],localized=false,frame;
  let cam={x:0,y:1.69,z:5.6,yaw:0,pitch:.045};
  const vs=`
attribute vec3 aPosition;
attribute vec2 aUV;
varying vec2 vUV;
varying vec3 vWorld;
uniform vec3 uCam;
uniform float uYaw,uPitch,uAspect;
void main(){
 vec3 r=aPosition-uCam;
 float horizontal=r.x*cos(uYaw)+r.z*sin(uYaw);
 float z=r.x*sin(uYaw)-r.z*cos(uYaw);
 float y=r.y*cos(uPitch)-z*sin(uPitch);
 float dep=r.y*sin(uPitch)+z*cos(uPitch);
 float ne=.06,fa=55.0;
 gl_Position=vec4(horizontal/(.67*uAspect),y/.67,((fa+ne)/(fa-ne))*dep-2.0*fa*ne/(fa-ne),dep);
 vUV=aUV; vWorld=aPosition;
}`;
  const fs=`
precision mediump float;
varying vec2 vUV;
varying vec3 vWorld;
uniform vec3 uColor;
uniform sampler2D uImage;
uniform int uKind;
float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec3 c=uColor;
 if(uKind==1){gl_FragColor=texture2D(uImage,vUV);return;}
 if(uKind==2){
  float a=mod(floor(vWorld.z*1.85),2.0);
  float seam=min(fract(vWorld.z*1.85),fract((vWorld.x+a*1.2)*.44));
  float grain=.028*sin(vWorld.x*34.0+2.0*sin(vWorld.z*18.0));
  c*=.91+.12*noise(vec2(floor(vWorld.x*.44+a),floor(vWorld.z*1.85)))+grain;
  if(seam<.013)c*=.58;
  c*=.78+.24*exp(-length(vWorld.xz)*.09);
 }else if(uKind==3){
  float lum=.71;
  if(abs(vWorld.z+6.0)<.2){
    lum+=.24*exp(-pow((vWorld.x+3.8)/1.65,2.0)-pow((vWorld.y-2.7)/1.8,2.0));
    lum+=.24*exp(-pow(vWorld.x/1.65,2.0)-pow((vWorld.y-2.7)/1.8,2.0));
    lum+=.24*exp(-pow((vWorld.x-3.8)/1.65,2.0)-pow((vWorld.y-2.7)/1.8,2.0));
  } else {
    lum+=.24*exp(-pow((vWorld.z+2.3)/1.6,2.0)-pow((vWorld.y-2.7)/1.8,2.0));
    lum+=.23*exp(-pow((vWorld.z-2.4)/1.6,2.0)-pow((vWorld.y-2.7)/1.8,2.0));
  }
  c*=lum+.012*noise(vWorld.xy*100.0+vWorld.z);
 }
 gl_FragColor=vec4(c,1.0);
}`;
  function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  let prog;
  try{prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));}catch(e){$(".spatial-stage").innerHTML='<div class="empty">The 3D renderer could not start on this device. <a href="#gallery">Browse the gallery instead.</a></div>';return}
  const U=k=>gl.getUniformLocation(prog,k),pos=gl.getAttribLocation(prog,"aPosition"),uv=gl.getAttribLocation(prog,"aUV");
  const uCam=U("uCam"),uYaw=U("uYaw"),uPitch=U("uPitch"),uAspect=U("uAspect"),uColor=U("uColor"),uKind=U("uKind"),uImage=U("uImage");
  gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.clearColor(.05,.09,.085,1);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(uv);gl.uniform1i(uImage,0);gl.activeTexture(gl.TEXTURE0);
  function hex(h){return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]}
  function quad(a,b,c,d){
    return [a,b,c,a,c,d].flatMap((v,i)=>[...v,...[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]][i]]);
  }
  function add(verts,color,kind=0,texture=null){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);mesh.push({buf,count:verts.length/5,color:hex(color),kind,texture});}
  function surface(a,b,c,d,color,kind=0,texture=null){add(quad(a,b,c,d),color,kind,texture)}
  function box3(x1,y1,z1,x2,y2,z2,color){
    let A=[x1,y1,z1],B=[x2,y1,z1],C=[x2,y2,z1],D=[x1,y2,z1],E=[x1,y1,z2],F=[x2,y1,z2],G=[x2,y2,z2],H=[x1,y2,z2];
    add([...quad(A,B,C,D),...quad(E,F,G,H),...quad(A,E,H,D),...quad(B,F,G,C),...quad(D,C,G,H),...quad(A,B,F,E)],color)
  }
  function plane(slot,w,h,off=0,dy=0){
    const {x,z,y,axis}=slot;let l=w/2,b=h/2,cen=y+dy;
    if(axis==="back")return [[x-l,cen+b,z+off],[x+l,cen+b,z+off],[x+l,cen-b,z+off],[x-l,cen-b,z+off]];
    if(axis==="left")return [[x+off,cen+b,z+l],[x+off,cen+b,z-l],[x+off,cen-b,z-l],[x+off,cen-b,z+l]];
    return [[x-off,cen+b,z-l],[x-off,cen+b,z+l],[x-off,cen-b,z+l],[x-off,cen-b,z-l]];
  }
  function picturePlane(s,w,h,off,dy,col,kind=0,tex=null){const a=plane(s,w,h,off,dy);surface(...a,col,kind,tex)}
  function newTexture(source){
    const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([30,43,38,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const upload=img=>{if(!document.contains(canvas)||!textures.includes(t))return;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);draw()};
    if(typeof source==="string"){let img=new Image();img.onload=()=>upload(img);img.src=source}else upload(source);
    return t;
  }
  function signTexture(title,author){
    let cv=document.createElement("canvas");cv.width=1024;cv.height=256;let ctx=cv.getContext("2d");ctx.fillStyle="#e0d3b6";ctx.fillRect(0,0,1024,256);ctx.fillStyle="#332f27";ctx.font="bold 62px Georgia";let short=title.length>42?title.slice(0,40)+"…":title;while(ctx.measureText(short).width>944){short=short.slice(0,-2)+"…"}ctx.fillText(short,38,104);ctx.font="39px system-ui";ctx.fillStyle="#6b6655";ctx.fillText(author.slice(0,50),38,176);return cv;
  }
  function createRoom(){
    for(const m of mesh)gl.deleteBuffer(m.buf);for(const t of textures)gl.deleteTexture(t);mesh=[];textures=[];cur=works.slice(exhibition*slots.length,(exhibition+1)*slots.length);selected=null;
    // Shell: a plaster-walled north room, dark carved timber, patterned oak.
    surface([-6.5,0,-6],[6.5,0,-6],[6.5,0,6.6],[-6.5,0,6.6],"8b765d",2);
    surface([-6.5,4.4,6.6],[6.5,4.4,6.6],[6.5,4.4,-6],[-6.5,4.4,-6],"b0b09c");
    surface([-6.5,0,-6],[6.5,0,-6],[6.5,4.4,-6],[-6.5,4.4,-6],"b8b9a0",3);
    surface([-6.5,0,6.6],[-6.5,0,-6],[-6.5,4.4,-6],[-6.5,4.4,6.6],"a9b5a0",3);
    surface([6.5,0,-6],[6.5,0,6.6],[6.5,4.4,6.6],[6.5,4.4,-6],"a9b5a0",3);
    surface([6.5,0,6.6],[-6.5,0,6.6],[-6.5,4.4,6.6],[6.5,4.4,6.6],"7d9580",3);
    box3(-6.45,0,-5.94,6.45,.17,-5.81,"343e31");box3(-6.45,0,-5.8,-6.28,.17,6.54,"343e31");box3(6.28,0,-5.8,6.45,.17,6.54,"343e31");
    box3(-6.44,3.9,-5.94,6.44,4.02,-5.80,"596351");box3(-6.44,3.9,-5.8,-6.29,4.02,6.54,"596351");box3(6.29,3.9,-5.8,6.44,4.02,6.54,"596351");
    // Warm recessed luminous ceiling bands and dark trim.
    for(let i=0;i<5;i++){let x=-5.2+i*2.6;box3(x-.04,4.22,-5.9,x+.04,4.38,6.55,"546047")}
    for(let i=0;i<3;i++){let x=-3.8+i*3.8;box3(x-.5,3.83,-5.74,x+.5,3.95,-5.62,"696044");box3(x-.43,3.84,-5.61,x+.43,3.9,-5.56,"f5dba1")}
    // Gallery bench. Deliberately keeps an unobstructed sightline.
    box3(-1.6,.45,1.15,1.6,.57,1.8,"534331");box3(-1.5,.08,1.22,-1.35,.45,1.72,"302c27");box3(1.35,.08,1.22,1.50,.45,1.72,"302c27");
    // Brass inlay on the floor, a quiet route through the room.
    for(let a=0;a<80;a++){let t=a/80*2*Math.PI,k=(a+1)/80*2*Math.PI,r=2.05,rr=2.065;surface([r*Math.cos(t),.007,-1.8+r*Math.sin(t)],[r*Math.cos(k),.007,-1.8+r*Math.sin(k)],[rr*Math.cos(k),.007,-1.8+rr*Math.sin(k)],[rr*Math.cos(t),.007,-1.8+rr*Math.sin(t)],"c6a566")}
    // Any sculptural recipe in this exhibition can exist as an actual object in space, not only on a picture plane.
    const exhibited=cur.find(w=>["sculpture","transmutation"].includes(w.room));
    if(exhibited){
      let px=-2.75,pz=-.15;box3(px-.76,0,pz-.76,px+.76,.58,pz+.76,"61644e");box3(px-.79,.56,pz-.79,px+.79,.64,pz+.79,"ab946b");
      const trans=exhibited.room==="transmutation"?transferSurface(exhibited.recipe):null, model=vesselMesh(exhibited.recipe,trans?.relief?96:48,trans?.relief?64:32,1,trans),L=unit3([-.45,1,.85]),p=palettes[exhibited.recipe.palette]||palettes.aurora,colors=[rgb3(p.b),rgb3(p.a),rgb3(p.c)],buckets=new Map();
      for(let i=0;i<model.faces.length;i++){
        const tri=model.faces[i],vs=tri.map(j=>model.vertices[j]),n=unit3(cross3(sub3(vs[1],vs[0]),sub3(vs[2],vs[0]))),height=vs.reduce((sum,v)=>sum+v[1],0)/3/model.height;
        let shade=Math.round((.37+.62*Math.max(0,dot3(n,L)))*8)/8,band=Math.round((.5+.48*Math.sin(height*11+(exhibited.recipe.seed%17)*.2))*5)/5;
        let rgb=trans?transferPigment(trans,[0,1,2].map(j=>vs.reduce((sum,v)=>sum+v[j],0)/3),model.height,model.groups[i]):colors[0].map((q,k)=>mix(q,colors[1][k],band*.65));let color=rgb.map(q=>clamp8(Math.round(q*shade/12)*12)).map(x=>x.toString(16).padStart(2,"0")).join("");
        const group=buckets.get(color)||[];const scale=.61;for(const v of vs)group.push(px+v[0]*scale,.64+v[1]*scale,pz+v[2]*scale,0,0);buckets.set(color,group)
      }for(const [col,verts] of buckets)add(verts,col);
    }
    for(let i=0;i<cur.length;i++){
      let w=cur[i],s=slots[i];
      picturePlane(s,s.width+.26,s.h+.26,.005,0,"1f3029");picturePlane(s,s.width+.20,s.h+.20,.022,0,"aa8d58");picturePlane(s,s.width+.13,s.h+.13,.034,0,"e1d8bf");
      let source=w.image;if(!source){source=document.createElement("canvas");source.width=810;source.height=608;render(source,w.recipe)}
      picturePlane(s,s.width,s.h,.05,0,"ffffff",1,newTexture(source));
      picturePlane(s,1.25,.31,.07,-s.h/2-.34,"ffffff",1,newTexture(signTexture(w.title,w.author)));
    }
    $("#exhibition-label").textContent=exhibited?"Sculpture on the plinth":groups===1?"The opening collection":'Exhibition '+(exhibition+1)+' of '+groups;
    $("#spatial-list").innerHTML=cur.map((w,i)=>'<button class="spatial-item" data-slot="'+i+'"><span>'+esc(w.title)+'</span><small>'+esc(w.author)+'</small></button>').join("");
    $$(".spatial-item").forEach(b=>b.onclick=()=>focusSlot(+b.dataset.slot));$("#spatial-selection").innerHTML='<p class="caption">Select a work from the wall or the list.</p>';draw();
  }
  function resize(){const rect=canvas.getBoundingClientRect(),r=Math.min(1.5,devicePixelRatio||1);let W=Math.round(rect.width*r),H=Math.round(rect.height*r);if(canvas.width!==W||canvas.height!==H){canvas.width=Math.max(1,W);canvas.height=Math.max(1,H)}gl.viewport(0,0,canvas.width,canvas.height)}
  function draw(){if(!document.contains(canvas))return;resize();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);gl.uniform3f(uCam,cam.x,cam.y,cam.z);gl.uniform1f(uYaw,cam.yaw);gl.uniform1f(uPitch,cam.pitch);gl.uniform1f(uAspect,canvas.width/canvas.height);for(let m of mesh){gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);gl.uniform3fv(uColor,m.color);gl.uniform1i(uKind,m.kind);if(m.texture)gl.bindTexture(gl.TEXTURE_2D,m.texture);gl.drawArrays(gl.TRIANGLES,0,m.count)}}
  function focusSlot(i){let s=slots[i],w=cur[i];if(!w)return;selected=i;if(s.axis==="back"){cam.x=s.x;cam.z=s.z+3.1;cam.yaw=0}else if(s.axis==="left"){cam.x=s.x+3.1;cam.z=s.z;cam.yaw=-Math.PI/2}else{cam.x=s.x-3.1;cam.z=s.z;cam.yaw=Math.PI/2}cam.pitch=.12;$$(".spatial-item").forEach((b,k)=>b.classList.toggle("active",k===i));$("#spatial-selection").innerHTML='<div class="selected-art"><span class="tag">Selected artwork</span><h3>'+esc(w.title)+'</h3><p class="caption">'+esc(w.statement)+'</p><a class="btn primary" href="#work/'+esc(w.id)+'">Examine artwork</a></div>';draw()}
  function project(v){let x=v[0]-cam.x,y=v[1]-cam.y,z=v[2]-cam.z,h=x*Math.cos(cam.yaw)+z*Math.sin(cam.yaw),d=x*Math.sin(cam.yaw)-z*Math.cos(cam.yaw),vy=y*Math.cos(cam.pitch)-d*Math.sin(cam.pitch),dep=y*Math.sin(cam.pitch)+d*Math.cos(cam.pitch);if(dep<.06)return null;return [(h/(.67*(canvas.width/canvas.height)*dep)+1)*.5*canvas.clientWidth,(1-vy/(.67*dep))*.5*canvas.clientHeight,dep]}
  function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
  function pick(x,y){let hit=null;cur.forEach((w,i)=>{let s=slots[i],p=plane(s,s.width+.26,s.h+.26,.04).map(project);if(p.some(v=>!v))return;if(inside([x,y],p)){let depth=p.reduce((a,v)=>a+v[2],0)/4;if(!hit||depth<hit.depth)hit={i,depth}}});if(hit)focusSlot(hit.i)}
  function move(kind,amount=.36){let dx=0,dz=0;if(kind==="turnLeft")cam.yaw-=.16;if(kind==="turnRight")cam.yaw+=.16;
    if(kind==="forward"){dx=Math.sin(cam.yaw)*amount;dz=-Math.cos(cam.yaw)*amount}if(kind==="back"){dx=-Math.sin(cam.yaw)*amount;dz=Math.cos(cam.yaw)*amount}if(kind==="left"){dx=-Math.cos(cam.yaw)*amount;dz=-Math.sin(cam.yaw)*amount}if(kind==="right"){dx=Math.cos(cam.yaw)*amount;dz=Math.sin(cam.yaw)*amount}
    cam.x=Math.max(-6.0,Math.min(6.0,cam.x+dx));cam.z=Math.max(-5.45,Math.min(6.1,cam.z+dz));draw()}
  let pointer=null;canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};canvas.focus()};canvas.onpointermove=e=>{if(!pointer)return;cam.yaw-=(e.clientX-pointer.x)*.005;cam.pitch=Math.max(-.63,Math.min(.63,cam.pitch+(e.clientY-pointer.y)*.004));pointer.x=e.clientX;pointer.y=e.clientY;draw()};canvas.onpointerup=e=>{if(pointer&&Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)<8){let r=canvas.getBoundingClientRect();pick(e.clientX-r.left,e.clientY-r.top)}pointer=null};canvas.onpointercancel=()=>pointer=null;
  canvas.onkeydown=e=>{let k={w:"forward",s:"back",a:"left",d:"right",ArrowUp:"forward",ArrowDown:"back",ArrowLeft:"turnLeft",ArrowRight:"turnRight"}[e.key];if(k){e.preventDefault();move(k)}};
  $$("[data-move]").forEach(b=>{let timer;const end=()=>{if(timer)clearInterval(timer);timer=null};b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(b.dataset.move);timer=setInterval(()=>move(b.dataset.move,.12),75)};b.onpointerup=b.onpointercancel=end;b.onclick=e=>{if(e.detail===0)move(b.dataset.move)}});
  $("#wing-select").onchange=e=>{exhibition=+e.target.value;cam={x:0,y:1.69,z:5.6,yaw:0,pitch:.045};createRoom()};
  $("#reset-view").onclick=()=>{cam={x:0,y:1.69,z:5.6,yaw:0,pitch:.045};draw()};
  let ro=new ResizeObserver(()=>draw());ro.observe(canvas);window.addEventListener("hashchange",()=>{ro.disconnect();for(const x of mesh)gl.deleteBuffer(x.buf);for(const t of textures)gl.deleteTexture(t)},{once:true});
  createRoom();
}
