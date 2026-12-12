/* ================= frame loop ================= */
let last=performance.now();
function tick(now){
  const dt=Math.min(0.25,(now-last)/1000); last=now;
  stepPlayer(dt);
  if(WORK.active) workUpdate(dt); else posePainter(now/1000);
  if(P.paintDirty && paintTex){
    if(P.eng.maskOn){ // show masking fluid as a pale rubbery film until it is peeled off
      if(!maskDisp){ maskDisp=mkCanvas(P.eng.pw,P.eng.ph); maskTint=mkCanvas(P.eng.pw,P.eng.ph); }
      const t=maskTint.getContext('2d'); t.globalCompositeOperation='copy'; t.drawImage(P.eng.maskC,0,0); t.globalCompositeOperation='source-in'; t.fillStyle='#e6d79a'; t.fillRect(0,0,maskTint.width,maskTint.height);
      const d=maskDisp.getContext('2d'); d.globalCompositeOperation='copy'; d.drawImage(P.eng.paint,0,0); d.globalCompositeOperation='source-over'; d.globalAlpha=0.55; d.drawImage(maskTint,0,0); d.globalAlpha=1;
      if(paintTex.image!==maskDisp) paintTex.image=maskDisp;
    } else if(paintTex.image!==P.eng.paint) paintTex.image=P.eng.paint;
    if(!specTex && P.eng.spec) attachSpec(P.eng); paintTex.needsUpdate=true; if(specTex) specTex.needsUpdate=true; P.paintDirty=false; }
  P.sketches.forEach(sk=>{ if(sk&&sk.dirty){ sk.tex.needsUpdate=true; sk.dirty=false; } });
  if(overlayDirty && overlayTex){ overlayTex.needsUpdate=true; overlayDirty=false; }
  if(P.hDirty>0 && bumpTex){ if((now|0)%2===0||P.hDirty>1){ bumpTex.needsUpdate=true; P.hDirty=0; } }
  const k=reduceMotion?1:0.09;
  sph.th+=(sphGoal.th-sph.th)*k; sph.ph+=(sphGoal.ph-sph.ph)*k;
  if(Math.abs(camera.fov-fovGoal)>0.05){ camera.fov+=(fovGoal-camera.fov)*k; camera.updateProjectionMatrix(); }
  if(view==='around'){
    eye.lerp(EYE,k); camera.position.copy(eye); camera.lookAt(eye.clone().add(lookDir(sph.th,sph.ph)));
  } else {
    camT.lerp(camGoalT,k); sph.r+=(sphGoal.r-sph.r)*k;
    const sp=Math.sin(sph.ph);
    camera.position.set(camT.x+sph.r*sp*Math.sin(sph.th), camT.y+sph.r*Math.cos(sph.ph), camT.z+sph.r*sp*Math.cos(sph.th));
    // stay inside whichever space you are looking at: the studio, or the workshop and yard beyond the door
    if(camT.x<3.4){ camera.position.x=clamp(camera.position.x,-2.85,3.25); camera.position.y=clamp(camera.position.y,0.25,2.9); }
    else { camera.position.x=clamp(camera.position.x,3.55,16.85); camera.position.y=clamp(camera.position.y,0.25,3.6); }
    camera.position.z=clamp(camera.position.z,-2.25,3.45);
    camera.lookAt(camT);
  }
  applySpace();
  renderer.render(scene,camera);
  if(REC.on) recFrame(now);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
