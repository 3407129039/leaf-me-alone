"use strict";
// 99_scene_jump.js — for the edit page (garden_edit.html): open the garden straight at one scene.
// clay_plant_garden.html?scene=<id> plays the visit forward to that scene by itself (the same steps a visitor takes, sped up),
// so every scene is reached through the page's own code. Without ?scene= this file does nothing.
(()=>{
const want=new URLSearchParams(location.search).get('scene');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(test,ms=30000){const t0=performance.now();while(!test()){if(performance.now()-t0>ms)throw new Error('timed out');await sleep(80)}}
const say=t=>{window.__lastJump=t;try{parent.postMessage({gardenScene:want,status:t},'*')}catch(e){}};
// stand a few steps from a library plant, facing it
function faceLibraryPlant(i=0){const p=LAYOUT.plants[i],r=Math.hypot(p.x,p.z)||1,d=2.6;
 PY.x=p.x-p.x/r*d;PY.z=p.z-p.z/r*d;                     // a few steps from it, on the well's side
 const dx=p.x-PY.x,dz=p.z-PY.z;PY.yaw=PY.yawT=Math.atan2(-dx,-dz);PY.pitch=PY.pitchT=-.18;PY.yv=PY.fv=0;return p}
function screenOf(p){const v=new T.Vector3(p.x,.5,p.z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
async function toWell(){try{await window.__wellPlantsDone}catch(e){}await until(()=>state==='walk');arrive();await until(()=>state==='top');await sleep(300);askedCam=true;try{closeAsk()}catch(e){}await sleep(200)}
async function fireAndKeep(){await sleep(1500);advance();if(mode==='color')advance();await until(()=>mode==='reveal');await sleep(900);accept();await sleep(400)}
const STEPS={
 walk:async()=>{},
 tag:async()=>{const p=faceLibraryPlant(3);try{await until(()=>__gardenAPI.SP.children.some(o=>o.userData.plantKey===p.n),45000)}catch(e){}await sleep(600);__jury.onshow(p.n);const[x,y]=screenOf(p);__jury.open(x,y)},
 judges:async()=>{const p=faceLibraryPlant(3);__jury.onshow(p.n);__jury.deep()},
 fifth:async()=>{const p=faceLibraryPlant(3);__jury.onshow(p.n);__jury.nearest()},
 well:async()=>{await until(()=>state==='walk');arrive()},
 camera:async()=>{await until(()=>state==='walk');arrive()},
 leaf:toWell,
 fruit:async()=>{await toWell();await fireAndKeep()},
 color:async()=>{await toWell();await fireAndKeep();advance()},
 root:async()=>{await toWell();await fireAndKeep();await fireAndKeep()},
 fired:async()=>{await toWell();advance();await until(()=>mode==='reveal')},
 choose:async()=>{await toWell();await fireAndKeep();await fireAndKeep();await fireAndKeep();await until(()=>mode==='choose')},
 assemble:async()=>{await STEPS.choose();await sleep(500);setForm(+(new URLSearchParams(location.search).get('form')||1))},
 rise:async()=>{await STEPS.assemble();await sleep(800);advance();await until(()=>planting==='pl_wait',20000)},
 carry:async()=>{await STEPS.rise();grabG();await until(()=>planting==='pl_aim',20000)},
 underground:async()=>{await STEPS.carry();sink();await until(()=>planting==='pl_draw',20000)},
 grown:async()=>{await STEPS.underground();const W2=innerWidth/2,H2=innerHeight;__plant.stroke([[W2,H2*.62],[W2+8,H2*.5],[W2-6,H2*.38],[W2+4,H2*.26]]);await until(()=>planting==='pl_end',30000)},
};
window.__sceneJump={steps:Object.keys(STEPS)};
if(!want||!STEPS[want])return;
(async()=>{say('going');try{await until(()=>typeof state!=='undefined'&&window.__jury);await STEPS[want]();say('ready')}catch(e){console.warn('scene jump:',e);say('failed: '+e.message)}})();
})();
