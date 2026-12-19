"use strict";
// 06_camera_reflection.js — Scene · Well camera: the camera card, MediaPipe hands, and the dark-blue reflection of you in the well.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- camera + MediaPipe (needs a page allowed to use the camera, e.g. localhost) ----------
let rec=null,video=$('cam'),lastTs=-1,thumbT=0,thumbArmed=true,tune=null,lastPinchT=0,fingerN=0,fingerT=0;
const PINCH_ON=.25,PINCH_OFF=.38,HOLD=3,SM=.3,pinchState={},pinchCount={},smooth={};
async function startCam(){if(camOn){stopCam();return}note('Waking the camera…');
 try{let mod;try{mod=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/vision_bundle.mjs')}catch(e){mod=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/+esm')}
  const{FilesetResolver,GestureRecognizer}=mod;const fs=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm');
  const opts=p=>({baseOptions:{modelAssetPath:p,delegate:'GPU'},runningMode:'VIDEO',numHands:2});
  try{rec=await GestureRecognizer.createFromOptions(fs,opts('https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'))}
  catch(e){rec=await GestureRecognizer.createFromOptions(fs,opts('https://storage.googleapis.com/mediapipe-tasks/gesture_recognizer/gesture_recognizer.task'))}
  await loadSeg(mod,fs);
  await openStream(null);
  video.style.display='block';camOn=true;gcv.classList.add('on');$('camBtn').classList.add('on');$('camBtn').setAttribute('aria-label','Turn the camera off');updateNote();if(!tracking){tracking=true;requestAnimationFrame(track)}}
 catch(e){note('The camera could not start here.\nOpen the garden from localhost\nand allow the camera.')}}
let tracking=false;
// v03: the reflection. A small square crop of the camera (the same crop the hands use) is segmented into figure / not-figure;
// only the figure's rim and its strongest light-dark edges are drawn, in the paper colour, at low opacity
let seg=null;const GS=192,gcv=$('ghost'),gctx=gcv.getContext('2d'),scv=document.createElement('canvas'),sctx=scv.getContext('2d',{willReadFrequently:true});
gcv.width=gcv.height=scv.width=scv.height=GS;const gimg=gctx.createImageData(GS,GS),gm=new Float32Array(GS*GS),glum=new Float32Array(GS*GS);
async function loadSeg(mod,fs){try{seg=await mod.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',delegate:'GPU'},runningMode:'VIDEO',outputConfidenceMasks:true,outputCategoryMask:false})}catch(e){seg=null;console.warn('reflection: no segmenter',e)}}
function ghostFrame(){if(!seg||!camOn)return;const vw=video.videoWidth,vh=video.videoHeight;if(!vw)return;const sd=Math.min(vw,vh);
 sctx.drawImage(video,(vw-sd)/2,(vh-sd)/2,sd,sd,0,0,GS,GS);
 try{seg.segmentForVideo(scv,performance.now(),res=>{const m=res.confidenceMasks&&res.confidenceMasks[0];if(!m)return;const a=m.getAsFloat32Array(),n=Math.min(a.length,gm.length);for(let i=0;i<n;i++)gm[i]=gm[i]*.55+a[i]*.45})}catch(e){return}
 const px=sctx.getImageData(0,0,GS,GS).data;for(let i=0,j=0;i<glum.length;i++,j+=4)glum[i]=(px[j]*.299+px[j+1]*.587+px[j+2]*.114)/255;
 const o=gimg.data,L=glum,tt=performance.now()/1000;
 for(let y=1;y<GS-1;y++)for(let x=1;x<GS-1;x++){const i=y*GS+x,k=i*4,m0=gm[i];
  const rim=Math.min(1,Math.hypot(gm[i+1]-gm[i-1],gm[i+GS]-gm[i-GS])*2.2);                       // where the figure meets the water
  const gx=(L[i-GS+1]+2*L[i+1]+L[i+GS+1])-(L[i-GS-1]+2*L[i-1]+L[i+GS-1]),gy=(L[i+GS-1]+2*L[i+GS]+L[i+GS+1])-(L[i-GS-1]+2*L[i-GS]+L[i-GS+1]);
  const e=Math.max(0,Math.min(1,(Math.hypot(gx,gy)-.35)*1.6))*m0;                                       // the strongest lines of face and body, inside the figure only
  // colour: deep blue drifting to indigo along the rim, blue-teal for the inner lines, a faint blue wash for the figure; the mix moves slowly like ink in water
  const ra=rim*.5,ea=e*.3,fa=m0*.06,a=Math.max(ra,ea,fa),w1=.5+.5*Math.sin(tt*.5+y*.035-x*.02),w2=.5+.5*Math.sin(tt*.4+x*.03+y*.01),sw=ra+ea+fa+1e-6;
  o[k]=(ra*(34+38*w1)+ea*(38-4*w2)+fa*34)/sw;o[k+1]=(ra*58+ea*(98-40*w2)+fa*58)/sw;o[k+2]=(ra*(112+16*w1)+ea*(122-10*w2)+fa*112)/sw;o[k+3]=a*255}
 gctx.putImageData(gimg,0,0)}
function stopCam(){if(video.srcObject)video.srcObject.getTracks().forEach(t=>t.stop());video.srcObject=null;video.style.display='none';camOn=false;gcv.classList.remove('on');gm.fill(0);gctx.clearRect(0,0,GS,GS);hands=[];for(const id in grabs)if(id!=='m')drop(id);$('camBtn').classList.remove('on');$('camBtn').setAttribute('aria-label','Turn the camera on');updateNote()}
$('camBtn').onclick=startCam;
// v02: the camera works only where the page is on HTTPS (or localhost) and its frame may use the camera; elsewhere (e.g. inside an embedding viewer) the card says so instead
const camPolicy=document.permissionsPolicy||document.featurePolicy;
const camBlocked=!window.isSecureContext||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||!!(camPolicy&&camPolicy.allowsFeature&&!camPolicy.allowsFeature('camera'));
let askedCam=false;
function closeAsk(){const a=$('askCam');a.classList.remove('show');setTimeout(()=>{a.hidden=true},500)}
window.__askCamera=()=>{if(askedCam||camOn)return;askedCam=true;const a=$('askCam');$('askYes').innerHTML=$('camBtn').querySelector('svg').outerHTML;
 if(camBlocked){$('askP').textContent='The camera cannot open in this window, so shape your plant with the mouse.';$('askYes').setAttribute('aria-label','Close')}
 a.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>a.classList.add('show')));$('askYes').focus({focusVisible:false})};
$('askCard').onclick=e=>{e.stopPropagation();closeAsk();if(!camBlocked){sfx.unlock();startCam()}};
$('askCam').onclick=closeAsk;   // outside the card: carry on with the mouse
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('askCam').hidden)closeAsk()});
$('next').onclick=()=>{sfx.unlock();if(mode==='reveal')accept();else advance()};
$('back').onclick=()=>{if(mode==='color'||mode==='reveal')unreveal()};
$('soundBtn').onclick=()=>{sfx.unlock();const on=sfx.toggle(),b=$('soundBtn');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Turn the sound off':'Turn the sound on')};

// open the camera; if it is a virtual camera that removes the background, quietly switch to a real one
async function openStream(id){if(video.srcObject)video.srcObject.getTracks().forEach(t=>t.stop());
 const st=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:960},...(id?{deviceId:{exact:id}}:{})}});video.srcObject=st;await video.play();
 const virt=/broadcast|virtual|obs|effect|camo|snap|xsplit|mmhmm/i,tr=st.getVideoTracks()[0];
 if(!id&&virt.test(tr.label||'')){const real=(await navigator.mediaDevices.enumerateDevices()).find(d=>d.kind==='videoinput'&&d.label&&!virt.test(d.label));if(real)return openStream(real.deviceId)}}
function toCanvas(p){const vw=video.videoWidth||640,vh=video.videoHeight||480,s=Math.max(W/vw,H/vh),dw=vw*s,dh=vh*s,ox=(W-dw)/2,oy=(H-dh)/2;return[W-(ox+p.x*dw),oy+p.y*dh]}
function track(){if(camOn&&video.readyState>=2&&video.currentTime!==lastTs){lastTs=video.currentTime;try{const res=rec.recognizeForVideo(video,performance.now());if(window.__tutOn){hands=[];for(const id in pinchState)if(pinchState[id]){drop(id);pinchState[id]=false;pinchCount[id]=0}thumbT=0}else handle(res);ghostFrame()}catch(e){console.warn('hands:',e)}}requestAnimationFrame(track)}   // one bad frame must never stop the tracking
function handle(r){const seen=new Set(),pinching=[];hands=[];const now=performance.now();let anyThumb=false;
 (r.landmarks||[]).forEach((lm,k)=>{const id=(r.handednesses?.[k]?.[0]?.categoryName)||('h'+k);seen.add(id);
  const pts=lm.map(toCanvas),sz=Math.hypot(lm[0].x-lm[9].x,lm[0].y-lm[9].y)||1e-3,pd=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y)/sz;
  let x=(pts[4][0]+pts[8][0])/2,y=(pts[4][1]+pts[8][1])/2;const s=smooth[id]||[x,y];x=s[0]+(x-s[0])*SM;y=s[1]+(y-s[1])*SM;smooth[id]=[x,y];
  const raw=pinchState[id]?pd<PINCH_OFF:pd<PINCH_ON;pinchCount[id]=raw?(pinchCount[id]||0)+1:0;const was=pinchState[id];const pinch=was?raw:pinchCount[id]>=HOLD;pinchState[id]=pinch;
  const gname=r.gestures?.[k]?.[0]?.categoryName||'None',palm=gname==='Open_Palm'&&!pinch;if(gname==='Thumb_Up')anyThumb=true;
  hands.push({pts,x,y,pinch,palm,px:pts[9][0],py:pts[9][1],lm,g:gname});
  if(mode==='color'&&k===0)setColorFrom(pts[9][0],pts[9][1]);
  if((mode==='assemble'||mode==='choose')&&k===0){
   if(pinch&&mode==='assemble'){if(!tune)tune={x,y,d:dens,f:fsz};else{const nd=Math.max(0,Math.min(1,tune.d+(x-tune.x)/(W*.6))),nf=Math.max(0,Math.min(1,tune.f-(y-tune.y)/(H*.6)));if(Math.abs(nd-dens)+Math.abs(nf-fsz)>.01){dens=nd;fsz=nf;plantDirty=true;sfx.drag(6)}}lastPinchT=now}
   else{tune=null;const ext=([t,j])=>Math.hypot(lm[t].x-lm[0].x,lm[t].y-lm[0].y)>1.12*Math.hypot(lm[j].x-lm[0].x,lm[j].y-lm[0].y),cnt=[[8,6],[12,10],[16,14],[20,18]].filter(ext).length;   // fingers held up, thumb not counted
    if(now-lastPinchT>500&&gname!=='Closed_Fist'&&gname!=='Thumb_Up'&&cnt>=1){if(cnt!==fingerN){fingerN=cnt;fingerT=now}else if(now-fingerT>700&&mode==='choose')setForm(cnt)}else fingerN=0}}
  if(mode!=='sculpt')return;
  if(pinch){pinching.push([x,y]);if(!was)grab(id,x,y);else move(id,x,y)}else{if(was)drop(id);if(palm)smoothAt(pts[9][0],pts[9][1],BR)}});
 for(const id in pinchState)if(!seen.has(id)){drop(id);pinchState[id]=false;pinchCount[id]=0}
 if(pinching.length===2&&mode==='sculpt'){for(const id in grabs)if(id!=='m')drop(id);twoHand(pinching[0],pinching[1])}else stretch=null;
 if(!anyThumb)thumbArmed=true;   // a thumbs up counts again only once the hand has dropped
 // one gesture says yes at every step: advance() knows what this one asks for, and at the reveal it keeps.
 // Going back is the Back button; no gesture undoes a step any more.
 if(anyThumb&&thumbArmed&&(mode==='sculpt'||mode==='color'||mode==='assemble'||mode==='reveal')){thumbT=thumbT||now;
  if(now-thumbT>700){thumbArmed=false;thumbT=0;advance()}}else thumbT=0}
new ResizeObserver(()=>{const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)>.5||Math.abs(r.height-H)>.5){const ow=W,oh=H;size();const fx=W/ow,fy=H/oh,sc=Q=>Q&&Q.map(([x,y])=>[x*fx,y*fy]);
 if(kind!=='root')store[kind]=P;store.leaf=sc(store.leaf);store.fruit=sc(store.fruit);if(kind!=='root')P=store[kind];RB.forEach(b=>{b.p=sc(b.p);b.r0*=fy;b.atS*=fy});dirty=true}}).observe(stage);
