"use strict";
// 05_overlay_sound_loop.js — The sculpting overlay (hands, heat glow), the synthesized sounds, the sculpting loop and mouse control.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- overlay drawing ----------
let hands=[],mouse=null,smoothMode=false;
const CONN=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
function leafPath(){const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p}
function drawOverlay(dt){g.clearRect(0,0,W,H);gs.clearRect(0,0,W,H);
 if(mode==='sculpt'||mode==='color'){const path=kind==='root'?rootPath():leafPath();
  gs.save();gs.filter='blur(12px)';gs.translate(10,16);gs.fillStyle='rgba(0,0,0,.24)';gs.fill(path);gs.restore();
  if(mode==='sculpt'){g.save();g.clip(path);for(const id in heat){const h=heat[id];h.a=h.on?Math.min(1,h.a+dt*4):h.a-dt*1.1;if(h.a<=0){delete heat[id];continue}
   const r=Math.min(W,H)*.12,gr=g.createRadialGradient(h.x,h.y,0,h.x,h.y,r),a=h.a;
   gr.addColorStop(0,`rgba(255,252,225,${.95*a})`);gr.addColorStop(.22,`rgba(255,222,90,${.85*a})`);gr.addColorStop(.48,`rgba(255,140,40,${.6*a})`);gr.addColorStop(.75,`rgba(225,50,70,${.35*a})`);gr.addColorStop(1,'rgba(120,20,120,0)');
   g.fillStyle=gr;g.fillRect(h.x-r,h.y-r,2*r,2*r)}g.restore()}
  }
 if(mode==='sculpt'&&kind==='root')for(const id in grabs){const gb=grabs[id];if(gb.t!=='pend')continue;const f=Math.min(1,(performance.now()-gb.t0)/HOLD_MS),R=Math.min(W,H)*.035;
  g.save();g.lineWidth=4;g.lineCap='round';g.strokeStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(gb.at[0],gb.at[1],R,0,7);g.stroke();g.strokeStyle='#f2c94c';g.beginPath();g.arc(gb.at[0],gb.at[1],R,-Math.PI/2,-Math.PI/2+f*Math.PI*2);g.stroke();g.restore()}
 if(mode==='choose'&&group){const fs=Math.round(W*.06);g.save();g.font=`900 ${Math.round(fs*.8)}px Rubik, 'Arial Black', sans-serif`;g.textAlign='center';g.textBaseline='middle';
  group.children.forEach(h=>{const n=h.userData.n,v=new T.Vector3(CELLS[n-1][0]-.5,CELLS[n-1][1]+.5,0).project(camR),x=(v.x+1)/2*W,y=(1-v.y)/2*H;
   g.fillStyle='#5B3F28';g.fillText(String(n),x,y);
   if(fingerN===n&&camOn){const f=Math.min(1,(performance.now()-fingerT)/700);g.strokeStyle='#6f9a5a';g.lineWidth=3;g.beginPath();g.arc(x,y,fs*.55,-Math.PI/2,-Math.PI/2+f*Math.PI*2);g.stroke()}});g.restore()}
 for(const h of hands){const col=h.pinch?'#f2c94c':'#F6F3ED';g.strokeStyle=col;g.lineWidth=3;g.lineCap='round';g.globalAlpha=.9;
  for(const[a,b]of CONN){g.beginPath();g.moveTo(h.pts[a][0],h.pts[a][1]);g.lineTo(h.pts[b][0],h.pts[b][1]);g.stroke()}
  g.fillStyle=col;for(const p of h.pts){g.beginPath();g.arc(p[0],p[1],3.6,0,7);g.fill()}
  if(h.pinch){g.beginPath();g.arc(h.x,h.y,9,0,7);g.fill()}if(h.palm&&mode==='sculpt'){g.strokeStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(h.px,h.py,BR,0,7);g.stroke()}g.globalAlpha=1}
 if(mouse&&mode==='sculpt'){g.strokeStyle='rgba(238,241,234,.45)';g.lineWidth=1.2;g.beginPath();g.arc(mouse[0],mouse[1],smoothMode?BR:8,0,7);g.stroke()}}
const BR=42;
// ---------- sound: everything synthesized with Web Audio, no files ----------
let lastRule=null;
const sfx=(()=>{let ac=null,on=true,master,nb,dragG,dragF,brushG,dl=0,bl=0;
 function init(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const loopN=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start();return[g,fl]};
  [dragG,dragF]=loopN('bandpass',300,5);[brushG]=loopN('highpass',2600,.7)}
 const T0=()=>ac.currentTime,ok=()=>ac&&on&&ac.state==='running';
 function tone(f,t,dur,vol,type='sine',f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
 function whoosh(t,dur,vol,f0,f1,q=1){const s=ac.createBufferSource();s.buffer=nb;const fl=ac.createBiquadFilter();fl.type='bandpass';fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+dur+.05)}
 return{
  unlock(){init();if(ac.state!=='running')ac.resume()},
  toggle(){on=!on;dl=bl=0;return on},
  tick(dt){if(!ac)return;dl*=Math.exp(-dt*9);bl*=Math.exp(-dt*7);const t=T0();dragG.gain.setTargetAtTime(on?.4*dl:0,t,.025);dragF.frequency.setTargetAtTime(240+560*dl,t,.05);brushG.gain.setTargetAtTime(on?.1*bl:0,t,.04)},
  grab(){if(!ok())return;const t=T0();tone(540,t,.09,.16,'sine',320);whoosh(t,.05,.1,2600,1300,2)},       // soft press into clay
  drag(v){dl=Math.max(dl,Math.min(1,v/12))},                                                           // squelch that follows pull speed
  release(){if(!ok())return;tone(320,T0(),.12,.12,'sine',560)},                                         // little pop as the clay lets go
  brush(){bl=1},                                                                                         // dry rubbing for the smooth brush
  rule(i){if(!ok())return;const t=T0(),f=[392,440,523.25,587.33,659.25,783.99][i]||440;tone(f,t,.4,.11,'triangle');tone(f*2,t+.015,.25,.035)}, // the texture it will get just changed
  fire(){if(!ok())return;const t=T0();whoosh(t,.9,.45,160,2800,.8);[660,990,1320,1760].forEach((f,k)=>tone(f*(1+(k%2?.003:-.002)),t+.72,2.4-k*.4,.12/(k+1)))}, // kiln whoosh, then a glassy chime
  back(){if(!ok())return;const t=T0();whoosh(t,.5,.22,2200,240,.8);tone(520,t,.4,.07,'sine',260)}}})();
// ---------- loop ----------
let last=performance.now(),tt=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;sfx.tick(dt);if(kind==='root'&&mode==='sculpt')rTick();
 if(mode==='assemble'&&plantDirty&&now-lastPlantBuild>90)rebuildPlant();
 if(mode==='done'&&!group){renderer.setRenderTarget(null);renderer.clear()}
 else if(mode==='sculpt'||mode==='color'){if(dirty&&!window.__growing)rebuild();if(clayObj)clayObj.visible=!window.__growing;renderer.render(sceneS,camS);if(mode==='sculpt'&&now-tt>120){tt=now;showTraits()}}
 else if(mode==='choose'){const t=(now-t0)/1000,e=Math.min(1,t/.9),back=1+2.2*(e-1)**3+1.2*(e-1)**2;group.scale.setScalar(Math.max(.01,back));group.rotation.set(0,0,0);group.position.y=0;
  group.children.forEach((h,i)=>{h.children[0].rotation.y=t*.45+i*1.3});camR.updateMatrixWorld();backV.value.copy(backL.position).normalize().transformDirection(camR.matrixWorldInverse);renderReveal()}
 else{const t=(now-t0)/1000,e=Math.min(1,t/.9),back=1+2.2*(e-1)**3+1.2*(e-1)**2;group.scale.setScalar(Math.max(.01,back));group.rotation.y=t*.55;group.rotation.x=(group.userData.tilt??-.16)+.05*Math.sin(t*.8);group.position.y=.15+.05*Math.sin(t*1.1);camR.updateMatrixWorld();backV.value.copy(backL.position).normalize().transformDirection(camR.matrixWorldInverse);renderReveal()}
 drawOverlay(dt);requestAnimationFrame(loop)}
// ---------- mouse ----------
let down=false;const pos=e=>{const r=ov.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
ov.addEventListener('pointerdown',e=>{if(mode==='choose'){const[x,y]=pos(e);setForm((y<H/2?1:3)+(x<W/2?0:1));return}if(mode==='assemble'){ov.setPointerCapture(e.pointerId);const[x,y]=pos(e);mtune={x,y,d:dens,f:fsz};return}if(mode==='color'||mode==='reveal'){advance();return}if(mode!=='sculpt')return;ov.setPointerCapture(e.pointerId);down=true;smoothMode=e.shiftKey;const[x,y]=pos(e);if(!smoothMode)grab('m',x,y)});
ov.addEventListener('dblclick',()=>{if(mode==='sculpt'||mode==='assemble')advance()});
addEventListener('keydown',e=>{if(mode==='choose'&&/^[1-4]$/.test(e.key))setForm(+e.key)});
let mtune=null;
ov.addEventListener('pointermove',e=>{const[x,y]=pos(e);mouse=[x,y];if(mode==='assemble'){if(mtune){dens=Math.max(0,Math.min(1,mtune.d+(x-mtune.x)/(W*.6)));fsz=Math.max(0,Math.min(1,mtune.f-(y-mtune.y)/(H*.6)));plantDirty=true}return}if(mode==='color'&&!camOn){setColorFrom(x,y);return}if(!down||locked)return;smoothMode?smoothAt(x,y,BR):move('m',x,y)});
const up=()=>{down=false;mtune=null;drop('m')};ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);ov.addEventListener('pointerleave',()=>mouse=null);
ov.addEventListener('wheel',e=>{if(kind!=='root'||mode!=='sculpt')return;e.preventDefault();const[x,y]=pos(e),n=rNearest(x,y);if(n&&n.d<Math.min(W,H)*.1){swellAt(n,e.deltaY<0?1.07:.935);sfx.drag(6)}},{passive:false});
document.addEventListener('pointerdown',()=>sfx.unlock(),{capture:true});
$('reset').onclick=()=>{if(mode==='done'){restartAll();return}if(mode==='choose')return;if(mode==='assemble'){dens=.55;fsz=.45;plantDirty=true;return}if(mode!=='sculpt'){unreveal();return}if(kind==='leaf'){initLeaf();store.leaf=P}else if(kind==='fruit'){initFruit();store.fruit=P}else initRoot()};
