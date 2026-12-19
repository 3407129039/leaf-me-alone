"use strict";
// 10_garden_render_loop.js — The garden's render loop (every frame: walking, the well, planting, swaying plants, ink), and the start of the sculpting loop.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

let lastG=performance.now();
let skipG=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-lastG)/1000);lastG=now;const t=now/1000;U.uTime.value=reduce?0:t;
 if(state==='walk'||state==='intro'){
  if(state==='walk'){const PAD=window.__pad||{f:0,turn:0};   // the thumb stick, when there is one; the keys win while they are held
   const f=((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0))||PAD.f,
         turn=((keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0))||PAD.turn;
   PY.yv+=(turn*.72-PY.yv)*Math.min(1,dt*3);PY.yawT+=PY.yv*dt;PY.fv+=(f*1.55-PY.fv)*Math.min(1,dt*3);
   const fw=FW(),sp=PY.fv*dt;PY.x+=fw.x*sp;PY.z+=fw.z*sp;if(Math.abs(PY.fv)>.05)PY.bob+=dt*7*Math.abs(PY.fv)/2.1;
   let r=Math.hypot(PY.x,PY.z);if(r>27){PY.x*=27/r;PY.z*=27/r}
   for(const [x,z,w] of rocks){const dx=PY.x-x,dz=PY.z-z,d=Math.hypot(dx,dz),m=w+.5;if(d<m){PY.x=x+dx/d*m;PY.z=z+dz/d*m}}
   if(Math.hypot(PY.x,PY.z)<2.65){const k=2.65/Math.hypot(PY.x,PY.z);PY.x*=k;PY.z*=k;arrive()}}
  else PY.yawT=Math.sin(t*.12)*.12;
  if(!drag)PY.pitchT+=(PITCH0-PY.pitchT)*Math.min(1,dt*.9);                     // the gaze drifts back to level
  PY.yaw+=(PY.yawT-PY.yaw)*Math.min(1,dt*5);PY.pitch+=(PY.pitchT-PY.pitch)*Math.min(1,dt*4);
  PY.roll=0;
  if(state==='walk'||state==='intro'){cam.position.set(PY.x,1.6,PY.z);cam.quaternion.setFromEuler(new T.Euler(PY.pitch,PY.yaw,PY.roll,'YXZ'))}}
 if(state==='rise'||state==='descend'){const k=Math.min(1,(now-tr.t0)/tr.dur),e=ease(k),to=state==='rise'?topPose():standPose();
  cam.position.lerpVectors(tr.from.pos,to.pos,e);cam.quaternion.slerpQuaternions(tr.from.q,to.q,e);
  U.uPaper.value=state==='rise'?ease(Math.max(0,(k-.45)/.55)):1-ease(Math.min(1,k/.5));
  if(state==='rise'&&k>.7&&!tr.ui){tr.ui=true;walking=false;document.body.classList.remove('walking');updateNote();dirty=true;setTimeout(()=>{if((state==='top'||state==='rise')&&window.__askCamera)window.__askCamera()},900)}   // v02: ask about the camera once the view has settled over the well
  if(k>=1)state=state==='rise'?'top':'walk'}
 if(PL)plantTick(dt,t,now);
 if(PL&&['pl_draw','pl_bloom','pl_end'].includes(PL.phase))return;
 uFwd.value.set(FW().x,FW().z);
 if(state==='top'){const p=topPose();cam.position.copy(p.pos);cam.quaternion.copy(p.q);U.uPaper.value=1}
 if(!reduce)for(const s of sway){if(s.puff){s.g.position.y=s.y0+.008*Math.sin(t*2+s.ph);continue}if(!s.amp)continue;
  const a=s.amp*(Math.sin(t*1.2+s.ph)+.45*Math.sin(t*2.6+s.ph*1.7));s.g.quaternion.copy(s.q0).multiply(new T.Quaternion().setFromAxisAngle(VG(1,0,0),a))}
 MOTES.forEach((m,k)=>{const mp=m.geometry.attributes.position,H=m.userData.h;if(!reduce){for(let i=0;i<mp.count;i++){let y=mp.getY(i)+dt*(.06+.05*k+.04*Math.sin(i));if(y>H+.5)y=.1;mp.setY(i,y);mp.setX(i,mp.getX(i)+Math.sin(t*.5+i*1.3)*dt*.06);mp.setZ(i,mp.getZ(i)+Math.cos(t*.4+i*.7)*dt*.05)}mp.needsUpdate=true}
  m.material.opacity=(1-U.uPaper.value)*(.38+.12*Math.sin(t*(1.1+k*.35)+k))});
 // every plant stirs a little; the one the pointer rests on sways properly (see 12_garden_judges.js)
 if(!reduce)for(const w of WPL){w.hv=(w.hv||0)+((w.o.userData.hov||0)-(w.hv||0))*.08;const A=.02+.075*w.hv,f=1+1.6*w.hv;w.o.rotation.set(A*Math.sin(t*1.1*f+w.ph),w.ry,A*Math.sin(t*.9*f+w.ph*1.3))}
 // over the well the garden is only a still frame round the edge: while the camera is reading your hands, draw it at half rate to leave the graphics card to them
 if(state==='top'&&camOn&&(skipG=(skipG+1)%2))return;
 R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.setRenderTarget(null);R.autoClear=true;R.render(S,cam);
 if(WPL.length){cam.updateMatrixWorld();backV.value.copy(backL.position).normalize().transformDirection(cam.matrixWorldInverse);
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.autoClear=false;R.render(SP,cam);
  // ink: plants as normals, everything else as an invisible occluder, then the same pen as the sculpting page
  noMask.forEach(o=>o.userData.v=o.visible,o=>0);noMask.forEach(o=>o.visible=false);
  R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rtW);R.setClearColor(0x000000,0);R.clear();
  inkStones.forEach(o=>{o.userData.vis=o.visible;o.visible=false});S.overrideMaterial=occl;R.render(S,cam);S.overrideMaterial=null;inkStones.forEach(o=>o.visible=o.userData.vis);   // inked solids are left out of the occluder pass, or their own depth punches pin-holes (flickering dots) into the mask
  inkStones.forEach(o=>{o.userData.m=o.material;o.material=o.userData.sil||nrmM});cam.layers.set(1);R.render(S,cam);cam.layers.set(0);inkStones.forEach(o=>{o.material=o.userData.m});
  SP.overrideMaterial=nrmM;R.render(SP,cam);SP.overrideMaterial=null;
  noMask.forEach(o=>o.visible=o.userData.v);R.setRenderTarget(null);R.render(inkQ,cam);R.autoClear=true}}
requestAnimationFrame(frame)



store.leaf=P;updateNote();showTraits();requestAnimationFrame(loop);
