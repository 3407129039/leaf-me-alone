"use strict";
// 08_walking_well.js — Scene · Walking and the well: WASD walking, looking around, arriving at the well and the camera rising to look down into it.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- walking ----------
const PY={x:0,z:10,yaw:0,pitch:-.06,bob:0,yawT:0,pitchT:-.06,yv:0,fv:0,roll:0};const PITCH0=-.06;const keys={};
const FW=()=>VG(-Math.sin(PY.yaw),0,-Math.cos(PY.yaw));
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(walking&&['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
 if(k==='escape'&&!walking&&state==='top')leaveWell()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
let drag=null;cv.addEventListener('pointerdown',e=>{if(!walking)return;drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;PY.yawT-=(e.clientX-drag[0])*.0022;PY.pitchT=Math.max(-.55,Math.min(.3,PY.pitchT-(e.clientY-drag[1])*.0016));drag=[e.clientX,e.clientY]});
const endDrag=()=>{drag=null};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
let state='intro',tr=null;
function topPose(){const st=$('stage').getBoundingClientRect(),rp=st.width/2,cx=st.left+rp,cy=st.top+rp,f=(innerHeight/2)/Math.tan(cam.fov*Math.PI/360),d=WR*f/rp;
 const up=FW(),right=new T.Vector3().crossVectors(up,VG(0,-1,0)).normalize();
 const ox=cx-innerWidth/2,oy=cy-innerHeight/2,pos=VG(0,WH+d,0).add(right.clone().multiplyScalar(-ox*d/f)).add(up.clone().multiplyScalar(oy*d/f));
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(pos,pos.clone().add(VG(0,-1,0)),up));return{pos,q}}
function standPose(){return{pos:VG(PY.x,1.6,PY.z),q:new T.Quaternion().setFromEuler(new T.Euler(PY.pitch,PY.yaw,0,'YXZ'))}}
function arrive(){state='rise';tr={t0:performance.now(),from:{pos:cam.position.clone(),q:cam.quaternion.clone()},dur:2300,ui:false};sfx.fire()}
function leaveWell(){const fw=FW();PY.x=fw.x*-3.6;PY.z=fw.z*-3.6;PY.pitch=PY.pitchT=-.12;PY.yawT=PY.yaw;PY.yv=PY.fv=0;state='descend';tr={t0:performance.now(),from:{pos:cam.position.clone(),q:cam.quaternion.clone()},dur:1600};
 walking=true;document.body.classList.add('walking');updateNote()}
window.__garden={P:PY,arrive:()=>arrive(),get rtW(){return rtW},get R(){return R},get state(){return state}};
window.__wellStart=()=>{if(state==='intro'){state='walk';document.body.classList.add('walking');updateNote()}};window.__wellStart();
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
