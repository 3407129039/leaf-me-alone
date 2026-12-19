"use strict";
// 04_flow_and_text.js — Scene flow and words: sculpt → colour → fire → keep → next part → choose form → assemble; the narration, hints and buttons for each step.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// sculpt → (fruit: pick a colour) → fire → back
function advance(){if(mode==='reveal'){accept();return}if(mode==='done'||mode==='choose')return;if(mode==='assemble'){mode='done';sfx.rule(5);sfx.release();updateNote();setTimeout(()=>window.__plantBegin&&window.__plantBegin(),1500);return}
 if(mode==='sculpt'){for(const id in grabs)drop(id);showTraits();if(kind==='fruit'){enterColor();return}}
 locked=true;reveal();sfx.fire()}
// ---------- one set of gestures, routed to whatever is being sculpted ----------
function grab(id,x,y){kind==='root'?rGrab(id,x,y):cGrab(id,x,y)}
function move(id,x,y){kind==='root'?rMove(id,x,y):cMove(id,x,y)}
function smoothAt(x,y,r){kind==='root'?rSmooth(x,y,r):cSmooth(x,y,r)}
function twoHand(a,b){kind==='root'?rTwo(a,b):cTwoHand(a,b)}
const ORDER=['leaf','fruit','root'];
const NOTES={
 cam:{leaf:{sculpt:'Pinch the edge and pull.\nSmooth with an open palm.\nThumbs up to turn it into a 3D leaf.'},
  fruit:{sculpt:'Now a fruit. Pinch its edge and pull.\nSmooth with an open palm.\nThumbs up to choose its colour.',color:'Move your hand left and right for hue,\nup and down for depth of colour.\nThumbs up to turn it into a 3D fruit.'},
  root:{sculpt:'Last, a root. Pinch and pull out quickly\nto sprout a new root or grow a tip.\nPinch and hold still, then pull:\nits edge thickens it, its middle bends it.\nThumbs up to turn it into a 3D root.'},
  reveal:'Thumbs up to keep it.\nReset to sculpt it again.'},
 mouse:{leaf:{sculpt:'Drag the edge and pull.\nShift-drag to smooth.\nDouble-click to turn into a 3D leaf.'},
  fruit:{sculpt:'Now a fruit. Drag its edge and pull.\nShift-drag to smooth.\nDouble-click to choose its colour.',color:'Move left and right for hue,\nup and down for depth of colour.\nClick to turn into a 3D fruit.'},
  root:{sculpt:'Last, a root. Drag out quickly\nto sprout a new root or grow a tip.\nPress and hold still, then drag:\nits edge thickens it, its middle bends it.\nDouble-click to turn into a 3D root.'},
  reveal:'Click to keep it.\nReset to sculpt it again.'},
 choose:{cam:'Four ways to put your parts together:\n1 tree, 2 rosette, 3 vine, 4 creeping.\nHold up 1 to 4 fingers to choose one.\nOnce chosen, it stays.',
  mouse:'Four ways to put your parts together:\n1 tree, 2 rosette, 3 vine, 4 creeping.\nClick one, or press 1 to 4, to choose.\nOnce chosen, it stays.'},
 assemble:{cam:'Pinch and drag: sideways for leaves,\nup and down for fruit.\nThumbs up to finish.',
  mouse:'Drag: sideways for leaves,\nup and down for fruit.\nDouble-click to finish.'},
 done:'Your plant is complete.\nReset to begin a new one.'};
let camOn=false;
function note(t){$('note').textContent=t}
// v01: short narration, chapter card, gesture badges and buttons all follow the same state
const SAY={walk:'A quiet garden, and somewhere in it, a well.\nWalk to it and look in.',leaf:{sculpt:'A leaf, still soft as clay.\nPull its edge into the shape you imagine.'},
 fruit:{sculpt:'Now a fruit. Pull it round, long or lumpy.',color:'Give it a colour: across for hue, up and down for depth.'},
 root:{sculpt:'Last, a root. Pull out quickly to sprout one,\nor hold still first, then drag to thicken or bend it.'},
 reveal:'Fired. Keep it, or go back and sculpt it again.',
 choose:'Your parts are ready. How should they grow together?\n1 tree · 2 rosette · 3 vine · 4 creeping',
 assemble:'Spread the leaves sideways, swell the fruit up and down.',
 done:'Your plant is complete.'};
const IC={pull:'<path d="M5 19c3-1 5-4 6-7M11 12l7-7M13 5h5v5"/>',smooth:'<path d="M4 9c2.5-2 5.5 2 8 0s5.5-2 8 0M4 15c2.5-2 5.5 2 8 0s5.5-2 8 0"/>',
 fire:'<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.4 2.6-5 3.6-8.3 1.6 1.3 2 3 2 4.4 1-.8 1.8-2.2 2-3.6 2.5 2 3.9 4.8 3.9 7.5 0 3.5-2.6 6.2-5 6.2z"/>',
 keep:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 thumb:'<path d="M7.4 21.4H5.3a1.7 1.7 0 0 1-1.7-1.7v-6.4a1.7 1.7 0 0 1 1.7-1.7h2.1z"/><path d="M7.4 11.6l3.5-7.7a1.1 1.1 0 0 1 1-.6A2.3 2.3 0 0 1 14.2 5.6v3.8h4.4a2.1 2.1 0 0 1 2 2.6l-1.5 6.7a2.5 2.5 0 0 1-2.4 2H9.1a1.7 1.7 0 0 1-1.7-1.7z"/>',hold:'<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 7.5 7.5"/><circle cx="12" cy="12" r="1.6"/>',
 hue:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M5 8l14 8M19 8L5 16"/>',back:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2"/>',
 count:'<path d="M7 20V9M11 20V5M15 20V6M19 20V10"/>',
 keyW:'<rect x="7" y="3" width="10" height="9" rx="2"/><rect x="7" y="13" width="10" height="9" rx="2"/><path d="M12 9.5V5.5M10.4 7l1.6-1.6L13.6 7M12 14.5v4M10.4 17l1.6 1.6 1.6-1.6"/>',
 keyA:'<rect x="1.5" y="8" width="9" height="9" rx="2"/><rect x="13.5" y="8" width="9" height="9" rx="2"/><path d="M8 12.5H4M5.5 11L4 12.5 5.5 14M16 12.5h4M18.5 11l1.5 1.5-1.5 1.5"/>',
 // hands, drawn plainly so each gesture reads at a glance
 pinch:'<circle cx="8.2" cy="8.8" r="2.3"/><path d="M11 12.5V5.2a1.2 1.2 0 0 1 2.4 0V12M13.4 12V6.6a1.2 1.2 0 0 1 2.4 0v5.9M15.8 12.5V9.2a1.2 1.2 0 0 1 2.4 0v5c0 3.9-2.6 6.8-6.2 6.8-3 0-5.2-1.9-6.2-4.5-.6-1.6-.3-3.4.9-4.6l1.5-1.3"/><path d="M18.6 5.4L22 2M19 2h3v3"/>',
 shiftDrag:'<rect x="1" y="1.8" width="7.4" height="6.4" rx="1.6"/><path d="M4.7 3.2L2.9 5.1h1.1v1.6h1.4V5.1h1.1z"/><path d="M11 12V6a1.2 1.2 0 0 1 2.4 0v5.5M13.4 11V4.6a1.2 1.2 0 0 1 2.4 0V11M15.8 11.2V6.2a1.2 1.2 0 0 1 2.4 0v4.8M18.2 11V9a1.2 1.2 0 0 1 2.4 0v5c0 3.9-2.6 7-6.2 7-2.6 0-4.4-1.4-5.6-3.4l-2.2-3.4c-.6-1 .6-2.1 1.6-1.4L11 15"/><path d="M1.5 14c1.3-1 2.6-1 3.9 0M1.5 17.5c1.3-1 2.6-1 3.9 0"/>',
 palm:'<path d="M8.6 12V5.5a1.2 1.2 0 0 1 2.4 0V11M11 11V4.2a1.2 1.2 0 0 1 2.4 0V11M13.4 11.2V5.2a1.2 1.2 0 0 1 2.4 0v6M15.8 11.6V8a1.2 1.2 0 0 1 2.4 0v5.6c0 4-2.6 7.4-6.3 7.4-2.6 0-4.4-1.4-5.6-3.4L4.1 14.2c-.6-1 .6-2.1 1.6-1.4l2.9 2.3"/><path d="M1.4 6c1.2-.9 2.4-.9 3.6 0M1.4 9.2c1.2-.9 2.4-.9 3.6 0"/>',
 dblclick:'<rect x="7.2" y="7" width="9.6" height="14.5" rx="4.8"/><path d="M12 7v4.6M7.2 11.6h9.6"/><path d="M12 1.6v2.6M7.4 2.8l1.4 1.9M16.6 2.8l-1.4 1.9"/>',
 drag:'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11M12 10V4.5a1.5 1.5 0 0 1 3 0V11M15 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7s-5-2-6.5-4.5L4 12.6c-.6-1 .6-2.2 1.6-1.5L9 13.5"/>'};
// walking needs no badges: the garden explains itself (W/S, A/D and dragging still work)
const HINTS={walk:[],cam:{leaf:[['pinch','Pinch & pull the edge'],['palm','Open palm smooths'],['thumb','Thumbs up to fire']],fruit:[['pinch','Pinch & pull the edge'],['palm','Open palm smooths'],['thumb','Thumbs up: colour']],
  root:[['pinch','Pinch, pull out'],['hold','Hold still, then drag'],['thumb','Thumbs up to fire']],color:[['hue','Move your hand'],['thumb','Thumbs up to fire'],['back','Back is on screen']],
  reveal:[['thumb','Thumbs up to keep']],choose:[['count','Hold up 1–4 fingers']],assemble:[['pinch','Pinch & drag'],['thumb','Thumbs up to finish']],done:[]},
 mouse:{leaf:[['pinch','Drag the edge out'],['shiftDrag','Hold Shift + drag to smooth'],['dblclick','Double-click to fire']],fruit:[['pinch','Drag the edge out'],['shiftDrag','Hold Shift + drag to smooth'],['dblclick','Double-click: colour']],
  root:[['pinch','Drag out a root'],['hold','Hold, then drag'],['dblclick','Double-click to fire']],color:[['hue','Move the mouse'],['dblclick','Click to fire']],
  reveal:[['keep','Click to keep']],choose:[['count','Click or press 1–4']],assemble:[['pinch','Drag'],['dblclick','Double-click to finish']],done:[]}};
let hintKey='';
function updateUI(){
 const set=planting?(camOn?PHINTS.cam:PHINTS.mouse)[planting]||[]:walking?HINTS.walk:(camOn?HINTS.cam:HINTS.mouse)[mode==='sculpt'?kind:mode]||[],key=planting?'p'+planting+camOn:walking?'walk':(camOn?'c':'m')+mode+kind;
 if(key!==hintKey){hintKey=key;$('hints').innerHTML=set.map(([i,t],k)=>`<div class="hint" style="animation-delay:${.25+k*.45}s"><svg viewBox="0 0 24 24">${IC[i]}</svg><span>${t}</span></div>`).join('')}
 const nx=$('next'),lab=mode==='sculpt'?(kind==='fruit'?'Colour':'Fire'):mode==='color'?'Fire':mode==='reveal'?'Keep':mode==='assemble'?'Finish':'';
 nx.hidden=!lab;nx.textContent=lab;$('back').hidden=!(mode==='color'||mode==='reveal');
 $('reset').textContent=mode==='done'?'Start again':'Reset'}
function updateNote(){if(planting){note(PSAY(planting));updateUI();return}if(walking){note(SAY.walk);updateUI();return}if(mode==='assemble')note(SAY.assemble+`\n${FORMS[plantForm]} · leaves ${Math.round(dens*100)}% · fruit ${Math.round(fsz*100)}%`);
 else note(mode==='choose'?SAY.choose:mode==='done'?SAY.done:mode==='reveal'?SAY.reveal:(SAY[kind][mode]||SAY[kind].sculpt));updateUI()}
function switchKind(k){if(k===kind)return;for(const id in grabs)drop(id);
 if(kind!=='root')store[kind]=P;kind=k;
 if(k==='root'){if(!RB.length)initRoot()}else if(store[k])P=store[k];else{k==='leaf'?initLeaf():initFruit();store[k]=P}
 lastRule=null;dirty=true;showTraits()}
// keep the fired model: take a drawing of it and send it to the top-left corner
const kept=[];
function snapshot(){group.scale.setScalar(1);group.rotation.set(kind==='leaf'?-.25:-.12,kind==='leaf'?.3:.5,0);group.position.y=.15;camR.updateMatrixWorld();ground.visible=false;const gv=ground.material.opacity;ground.material.opacity=0;renderReveal();ground.material.opacity=gv;
 const src=glc,w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.drawImage(src,0,0);
 const d=cx.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<=x0)return null;const pad=8,o=document.createElement('canvas');o.width=x1-x0+2*pad;o.height=y1-y0+2*pad;o.getContext('2d').drawImage(c,x0-pad,y0-pad,o.width,o.height,0,0,o.width,o.height);
 return{url:o.toDataURL('image/png'),box:[x0/w,y0/h,x1/w,y1/h]}}
function accept(){if(mode!=='reveal')return;const shot=snapshot(),u=$('scene').getBoundingClientRect().width/1440;
 if(shot){const img=new Image();img.className='thumb';img.src=shot.url;img.alt=`Your ${kind}`;const slot=kept.length;img.style.top=`calc(var(--u)*${slot*158})`;
  const st=$('stage').getBoundingClientRect(),kp=$('kept').getBoundingClientRect(),tw=140*u,th=150*u,cxs=st.left+st.width*(shot.box[0]+shot.box[2])/2,cys=st.top+st.height*(shot.box[1]+shot.box[3])/2,sc=Math.min(st.width*(shot.box[2]-shot.box[0])/tw,st.height*(shot.box[3]-shot.box[1])/th);
  img.style.transform=`translate(${cxs-kp.left-tw/2}px,${cys-(kp.top+slot*158*u)-th/2}px) scale(${sc})`;img.style.transition='none';$('kept').appendChild(img);kept.push(img);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{img.style.transition='';img.style.transform='none'}))}
 sfx.release();sfx.rule(5);
 if(group){sceneR.remove(group);group.rotation.set(0,0,0);group.scale.setScalar(1);group.position.set(0,0,0);if(parts[kind])parts[kind].traverse(o=>{if(o.geometry)o.geometry.dispose()});parts[kind]=group;group=null}   // keep the part for the whole plant
 fireTok++;locked=false;
 const nx=ORDER[ORDER.indexOf(kind)+1];if(nx){$('dim').style.opacity=0;mode='sculpt';switchKind(nx)}else{enterChoose();return}
 updateNote();dirty=true}
function restartAll(){fireTok++;for(const id in grabs)drop(id);if(group){sceneR.remove(group);disposeOwn(group);group=null}for(const k in parts){parts[k].traverse(o=>{if(o.geometry)o.geometry.dispose()});if(parts[k].userData.low)parts[k].userData.low.dispose();delete parts[k]}groundOn=true;kept.splice(0).forEach(i=>i.remove());$('kept').innerHTML='';
 mode='sculpt';locked=false;$('dim').style.opacity=0;kind='leaf';store.fruit=null;RB=[];initLeaf();store.leaf=P;lastRule=null;dirty=true;updateNote()}
