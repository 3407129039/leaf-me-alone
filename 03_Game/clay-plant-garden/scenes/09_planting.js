"use strict";
// 09_planting.js — Scene · Planting: the light rising from the well, carrying your plant to bare earth, setting it in, and the 2D cross-section where it roots and grows.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- v01: planting. When the plant is complete a light rises from the well with the plant in it; take it, carry it to bare earth,
// set it in the ground, then watch it root and draw its stem upward in a 2D cross-section of the earth. Every plant made stays in the garden ----------
const gc=$('growCv'),gx=gc.getContext('2d'),hc=$('handCv'),hx=hc.getContext('2d');
let GW=1,GH=1,GD=1,soilCv=null;
function gsize(){GD=Math.min((matchMedia('(pointer:coarse)').matches?1.5:2),devicePixelRatio||1);GW=innerWidth;GH=innerHeight;for(const c of[gc,hc]){c.width=Math.round(GW*GD);c.height=Math.round(GH*GD)}soilCv=null}
gsize();addEventListener('resize',gsize);
const ssf=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},clamp01=x=>Math.max(0,Math.min(1,x));
const outBack=x=>{const c=1.6;x=clamp01(x);return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
// --- where new plants may go: a ring of bare plots around the well, clear of the stones and fiddleheads
const OBST=[...rocks.map(([x,z,w])=>[x,z,w+.9]),...[[2.9,2.1],[-2.6,2.7],[6,4],[-4,-5],[9,-2],[-8,3]].map(([x,z])=>[x,z,.8])];
const PLOTS=[];for(let k=0;k<16;k++){const a=k/16*6.283+.2,r=k%2?6.8:5.2,x=Math.cos(a)*r,z=Math.sin(a)*r;if(OBST.every(([ox,oz,w])=>Math.hypot(x-ox,z-oz)>w+.7))PLOTS.push({x,z,used:false})}
let planted=0;window.__gardenAPI={SP,blob,WPL,PLOTS,cam,cv,get walking(){return walking}};
// --- the light from the well
const pillar=new T.Mesh(new T.CylinderGeometry(.6,.78,9,56,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 uniforms:{uA:{value:0},uT:U.uTime},
 vertexShader:`varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uA,uT;varying vec2 vU;varying vec3 vN,vV;
  void main(){float e=pow(abs(dot(normalize(vN),vV)),1.7),h=vU.y,fade=smoothstep(0.,.05,h)*(1.-smoothstep(.25,1.,h));
   float st=.72+.28*sin(vU.x*37.7+uT*.5+sin(vU.x*12.6)*2.)*sin(h*8.-uT*1.1);
   gl_FragColor=vec4(vec3(1.,.95,.8)*pow(e,1.3)*fade*st*uA*.2,1.);}`}));   // soft: a glow you can see through, not a searchlight
pillar.position.set(0,WH-.05+4.5,0);pillar.visible=false;S.add(pillar);noMask.push(pillar);
const pool=new T.Mesh(new T.CircleGeometry(WR*.98,48),new T.MeshBasicMaterial({map:moteTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));   // the water lit from below
pool.rotation.x=-Math.PI/2;pool.position.y=WH-.02;pool.visible=false;S.add(pool);noMask.push(pool);
// motes drifting up: most inside the light, some drifting around it
const beam=(()=>{const n=230,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*6.283,out=i%10<3,r=out?.75+Math.random()*1.5:Math.sqrt(Math.random())*.62;pos.set([Math.cos(a)*r,WH+Math.random()*(out?3:4.5),Math.sin(a)*r],i*3)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const p=new T.Points(geo,new T.PointsMaterial({size:.07,map:moteTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));p.visible=false;S.add(p);noMask.push(p);return p})();
// --- a plot: a low mound of turned earth with a dark hole and a soft ring of light around it
function makePlot(pl){const g=new T.Group();GID++;const m=inked(solid(MOUNDS[2],0x8f6c4a,0x6a4c33,{flat:1}),0);m.scale.set(.46,.085,.38);g.add(m);
 const hole=new T.Mesh(new T.CircleGeometry(.15,24),new T.MeshBasicMaterial({color:col(0x4a3524)}));hole.rotation.x=-Math.PI/2;hole.position.y=.09;hole.scale.set(1,.8,1);g.add(hole);
 const ring=new T.Mesh(new T.RingGeometry(.5,.66,64),new T.MeshBasicMaterial({map:moteTex,color:0xfff3d0,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;g.add(ring);noMask.push(ring);
 g.position.set(pl.x,0,pl.z);S.add(g);blob(pl.x+.08,pl.z+.08,1.1,.9);pl.g=g;pl.ring=ring}
// --- the planting state
let PL=null;const H0=VG(0,0,0);
const holdPoint=[innerWidth*.5,innerHeight*.66];let mouseHeld=false,mouseAt=null,pinchPt=null,pinchNow=false,thumbT0=0,lastPinch=false;
function toScreen(p){const vw=video.videoWidth||640,vh=video.videoHeight||480,s=Math.max(GW/vw,GH/vh),dw=vw*s,dh=vh*s,ox=(GW-dw)/2,oy=(GH-dh)/2;return[GW-(ox+p.x*dw),oy+p.y*dh]}
function readHands(){pinchNow=false;let sx=0,sy=0,n=0,thumb=false;
 if(camOn)for(const h of hands){if(!h.lm)continue;if(h.g==='Thumb_Up')thumb=true;if(!h.pinch)continue;const a=toScreen(h.lm[4]),b=toScreen(h.lm[8]);sx+=(a[0]+b[0])/2;sy+=(a[1]+b[1])/2;n++}
 if(n){pinchNow=true;const p=[sx/n,sy/n];pinchPt=pinchPt?[pinchPt[0]+(p[0]-pinchPt[0])*.35,pinchPt[1]+(p[1]-pinchPt[1])*.35]:p}else pinchPt=null;
 return thumb}
function drawHands(){hx.setTransform(GD,0,0,GD,0,0);hx.clearRect(0,0,GW,GH);if(!PL||!camOn)return;
 for(const h of hands){if(!h.lm)continue;const pts=h.lm.map(toScreen),col=h.pinch?'#f2c94c':'#F6F3ED';
  hx.lineCap='round';for(const[w,c]of[[6,'rgba(59,42,30,.45)'],[3,col]]){hx.strokeStyle=c;hx.lineWidth=w;hx.beginPath();for(const[a,b]of CONN){hx.moveTo(pts[a][0],pts[a][1]);hx.lineTo(pts[b][0],pts[b][1])}hx.stroke()}
  for(const p of pts){hx.fillStyle='rgba(59,42,30,.55)';hx.beginPath();hx.arc(p[0],p[1],5,0,7);hx.fill();hx.fillStyle=col;hx.beginPath();hx.arc(p[0],p[1],3.4,0,7);hx.fill()}
  if(h.pinch){const a=pts[4],b=pts[8];hx.fillStyle=col;hx.beginPath();hx.arc((a[0]+b[0])/2,(a[1]+b[1])/2,9,0,7);hx.fill()}}}
function setPhase(p){if(!PL)return;PL.phase=p;PL.t0=performance.now();planting=p;hintKey='';updateNote()}
function shotOf(k){const im=kept.find(i=>i.alt===`Your ${k}`);return im&&im.complete&&im.naturalWidth?im:null}
function beginPlanting(prebuilt){if(PL||state!=='top')return;
 const pl=prebuilt||buildPlant();pl.rotation.x=0;const inner=pl.children[0];pl.position.set(0,-inner.position.y,0);
 const holder=new T.Group();holder.add(pl);holder.position.set(0,WH+1.05,0);holder.scale.setScalar(.001);SP.add(holder);
 const form=plantForm,gsc=form===1?.42:form===2?.36:.5;
 PL={holder,pl,gsc,form,dens,fsz,fcol:'#'+fruitColor.clone().convertLinearToSRGB().getHexString(),leaf:shotOf('leaf'),fruit:shotOf('fruit'),root:shotOf('root'),phase:'',t0:0};
 if(group)group.visible=false;
 const fw=FW();PY.x=fw.x*-3.7;PY.z=fw.z*-3.7;PY.pitch=PY.pitchT=.04;PY.yawT=PY.yaw;PY.yv=PY.fv=0;
 tr={t0:performance.now(),from:{pos:cam.position.clone(),q:cam.quaternion.clone()},dur:2600};state='pl_desc';
 pillar.visible=pool.visible=beam.visible=true;document.body.classList.add('planting');setPhase('pl_desc');sfx.fire()}
window.__plantBegin=()=>beginPlanting();
function camFromPY(){cam.position.set(PY.x,1.6,PY.z);cam.quaternion.setFromEuler(new T.Euler(PY.pitch,PY.yaw,0,'YXZ'))}
function screenToWorld(sx,sy,d){const v=VG(sx/innerWidth*2-1,-(sy/innerHeight)*2+1,.5).unproject(cam).sub(cam.position).normalize();return cam.position.clone().addScaledVector(v,d)}
function project(p){const v=p.clone().project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
function pickPlot(){const me=VG(PY.x,0,PY.z).normalize();let best=null,bs=-9;for(const p of PLOTS){if(p.used)continue;const s=VG(p.x,0,p.z).normalize().dot(me)-.02*Math.hypot(p.x-PY.x,p.z-PY.z);if(s>bs){bs=s;best=p}}
 if(!best){const LP=window.__LIBPOS||[];let x=0,z=0;for(let tr=0;tr<80;tr++){const a=Math.random()*6.283,r=8+Math.min(13,planted*.4+tr*.15);x=Math.cos(a)*r;z=Math.sin(a)*r;
  if(LP.every(([px,pz,pr])=>Math.hypot(x-px,z-pz)>pr+.9)&&PLOTS.every(p=>Math.hypot(x-p.x,z-p.z)>1.4))break}best={x,z,used:false};PLOTS.push(best)}return best}
function grabG(){if(PL.phase!=='pl_wait')return;sfx.unlock();sfx.release();PL.plot=pickPlot();makePlot(PL.plot);
 const from=VG(PY.x,0,PY.z),to=VG(PL.plot.x,0,PL.plot.z),dir=to.clone().sub(from).normalize(),stand=to.clone().addScaledVector(dir,-2.1);
 PL.walk={dir,from:[PY.x,PY.z,PY.yaw,PY.pitch],to:[stand.x,stand.z,Math.atan2(-dir.x,-dir.z)],dur:Math.max(2.6,from.distanceTo(stand)/1.2)};setPhase('pl_walk')}
function sink(){if(PL.phase!=='pl_aim')return;PL.sinkFrom={p:PL.holder.position.clone(),s:PL.holder.scale.x};sfx.fire();setPhase('pl_sink')}
// mouse: in 3D, click takes the plant and drags it; in 2D, drag draws the stem
cv.addEventListener('pointerdown',e=>{if(!PL)return;mouseHeld=true;mouseAt=[e.clientX,e.clientY];if(PL.phase==='pl_wait')grabG()});
addEventListener('pointermove',e=>{if(PL)mouseAt=[e.clientX,e.clientY]});
addEventListener('pointerup',()=>{if(!PL)return;mouseHeld=false;if(PL.phase==='pl_aim'&&PL.over&&(PL.overT||0)>.25)sink();if(G2.drawing&&G2.by==='m')endStroke()});
gc.addEventListener('pointerdown',e=>{if(!PL)return;sfx.unlock();if(PL.phase==='pl_draw'&&!G2.drawing)startStroke(e.clientX,e.clientY,'m');else if(PL.phase==='pl_end')finishPlanting()});
gc.addEventListener('pointermove',e=>{if(G2.drawing&&G2.by==='m')strokeTo(e.clientX,e.clientY)});
// ---------- the 2D cross-section ----------
const G2={stems:[],stem:[],raw:[],drawing:false,by:'',start:null,leaves:[],fruits:[],rootlets:[]};
const GYF=.56;   // the surface of the earth, as a fraction of the screen height
function paintSoil(){const c=document.createElement('canvas');c.width=Math.round(GW*GD);c.height=Math.round(GH*GD);const x=c.getContext('2d');x.scale(GD,GD);const GY=GH*GYF;
 const pg=x.createRadialGradient(GW/2,GH*.3,GH*.1,GW/2,GH*.35,GW*.75);pg.addColorStop(0,'#F4ECDA');pg.addColorStop(1,'#E6D7BA');x.fillStyle=pg;x.fillRect(0,0,GW,GH);
 let gr=x.createLinearGradient(0,GY-GH*.06,0,GY);gr.addColorStop(0,'rgba(132,152,96,0)');gr.addColorStop(1,'rgba(132,152,96,.32)');x.fillStyle=gr;x.fillRect(0,GY-GH*.06,GW,GH*.06);
 const top=[];for(let i=0;i<=80;i++){const u=i/80;top.push([u*GW,GY+Math.sin(u*9.1)*GH*.004+Math.sin(u*23+1)*GH*.002])}
 const soil=()=>{x.beginPath();x.moveTo(0,GH);top.forEach(([a,b])=>x.lineTo(a,b));x.lineTo(GW,GH);x.closePath()};
 gr=x.createLinearGradient(0,GY,0,GH);gr.addColorStop(0,'#a3825c');gr.addColorStop(.45,'#8b6c4b');gr.addColorStop(1,'#6c5038');x.fillStyle=gr;soil();x.fill();
 x.save();soil();x.clip();
 for(let k=0;k<6;k++){const y0=GY+GH*(.05+.075*k);x.beginPath();x.moveTo(0,y0);for(let i=0;i<=48;i++){const u=i/48;x.lineTo(u*GW,y0+Math.sin(u*(5+k)+k*2)*GH*.012+Math.sin(u*31+k)*GH*.003)}
  x.lineTo(GW,y0+GH*.035);x.lineTo(0,y0+GH*.035);x.closePath();x.fillStyle=k%2?'rgba(70,50,32,.13)':'rgba(176,142,100,.16)';x.fill()}
 for(let i=0;i<90;i++){const px=hash(i*3.1)*GW,py=GY+hash(i*5.7)*(GH-GY),r=GH*(.012+.035*hash(i*9.3)),g2=x.createRadialGradient(px,py,0,px,py,r);
  g2.addColorStop(0,i%3?'rgba(60,42,28,.11)':'rgba(190,160,120,.12)');g2.addColorStop(1,'rgba(60,42,28,0)');x.fillStyle=g2;x.fillRect(px-r,py-r,2*r,2*r)}
 for(let i=0;i<34;i++){const px=hash(i*7.7+1)*GW,py=GY+GH*.03+hash(i*2.9+4)*(GH-GY-GH*.05),r=GH*(.004+.009*hash(i*4.4));if(Math.abs(px-GW/2)<GW*.16&&py<GY+GH*.36)continue;
  x.beginPath();x.ellipse(px,py,r*1.45,r,hash(i)*3,0,7);x.fillStyle=['#c0a984','#938f80','#a77d52'][i%3];x.fill();x.lineWidth=1;x.strokeStyle='rgba(59,42,30,.75)';x.stroke()}
 x.restore();
 x.strokeStyle='#3B2A1E';x.lineWidth=1.5;x.lineJoin='round';x.beginPath();top.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
 x.lineWidth=1;for(let i=0;i<46;i++){const u=hash(i*6.1+.3),px=u*GW;if(Math.abs(px-GW/2)<GW*.07)continue;const py=GY+Math.sin(u*9.1)*GH*.004+Math.sin(u*23+1)*GH*.002;
  for(let j=-1;j<=1;j++){x.beginPath();x.moveTo(px+j*3,py);x.quadraticCurveTo(px+j*4,py-GH*.007,px+j*7+2,py-GH*(.01+.006*hash(i*3+j)));x.stroke()}}
 return c}
function makeRootlets(){const R=[];for(let k=0;k<11;k++){let a=Math.PI/2+(hash(k*3.3+.7)-.5)*2.1,x=0,y=0;const L=.07+.17*hash(k*7.1),n=22,pts=[[0,0]];
  for(let i=0;i<n;i++){a+=(hash(k*11+i*1.3)-.5)*.55;a+=(Math.PI/2-a)*.08;x+=Math.cos(a)*L/n;y+=Math.sin(a)*L/n;pts.push([x,y])}
  R.push({pts,w:.6+1.1*hash(k*2.2),d:.25*hash(k*5.5)})}
 return R}
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function chaikin(p,n=2){for(let k=0;k<n;k++){if(p.length<3)return p;const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p[p.length-1]);p=q}return p}
function along(p,f){const L=polyLen(p)*f;let acc=0;for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc+s>=L){const u=s?(L-acc)/s:0;return{x:p[i-1][0]+(p[i][0]-p[i-1][0])*u,y:p[i-1][1]+(p[i][1]-p[i-1][1])*u,a:Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])}}acc+=s}
 const n=p.length-1;return{x:p[n][0],y:p[n][1],a:n?Math.atan2(p[n][1]-p[n-1][1],p[n][0]-p[n-1][0]):-Math.PI/2}}
function cut(p,f){if(f>=1)return p;const L=polyLen(p)*f;let acc=0;const q=[p[0]];for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc+s>=L){const u=s?(L-acc)/s:0;q.push([p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]);return q}acc+=s;q.push(p[i])}return q}
// the stem as a tapered watercolour ribbon with an ink edge
function ribbon(p,w0,w1,fill){if(p.length<2)return;const L=[],Rr=[];let acc=0;const tot=polyLen(p)||1;
 for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;if(i)acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  const w=(w0+(w1-w0)*acc/tot)/2,nx=-dy/l*w,ny=dx/l*w;L.push([p[i][0]+nx,p[i][1]+ny]);Rr.push([p[i][0]-nx,p[i][1]-ny])}
 gx.beginPath();L.forEach(([x,y],i)=>i?gx.lineTo(x,y):gx.moveTo(x,y));for(let i=Rr.length-1;i>=0;i--)gx.lineTo(Rr[i][0],Rr[i][1]);gx.closePath();
 gx.fillStyle=fill;gx.fill();gx.strokeStyle='#3B2A1E';gx.lineWidth=1.2;gx.lineJoin='round';gx.stroke()}
function leafShape(h){gx.beginPath();gx.moveTo(0,0);gx.bezierCurveTo(h*.42,-h*.25,h*.3,-h*.8,0,-h);gx.bezierCurveTo(-h*.3,-h*.8,-h*.42,-h*.25,0,0);gx.fillStyle='#8aa565';gx.fill();gx.strokeStyle='#3B2A1E';gx.lineWidth=1.1;gx.stroke();
 gx.beginPath();gx.moveTo(0,0);gx.lineTo(0,-h*.9);gx.stroke()}
function leafAt(x,y,ang,h,s){if(s<=.001)return;gx.save();gx.translate(x,y);gx.rotate(ang+Math.PI/2);gx.scale(s,s);const im=PL.leaf;
 if(im){const w=h*im.naturalWidth/im.naturalHeight;gx.drawImage(im,-w/2,-h,w,h)}else leafShape(h);gx.restore()}
function fruitAt2(x,y,h,s){if(s<=.001)return;gx.save();gx.translate(x,y);gx.scale(s,s);const im=PL.fruit;
 if(im){const w=h*im.naturalWidth/im.naturalHeight;gx.drawImage(im,-w/2,-h*.08,w,h)}else{gx.beginPath();gx.ellipse(0,h*.45,h*.4,h*.45,0,0,7);gx.fillStyle=PL.fcol;gx.fill();gx.strokeStyle='#3B2A1E';gx.lineWidth=1.2;gx.stroke()}gx.restore()}
function base(){return[GW/2,GH*GYF]}
function stubPath(f){const[bx,by]=base(),h=GH*.075*f;return[[bx,by+GH*.004],[bx+GH*.004,by-h*.5],[bx-GH*.002,by-h]]}
function startStroke(x,y,by){if(PL.phase!=='pl_draw')return;G2.drawing=true;G2.by=by;G2.start=[x,y];const tip=stubPath(1)[2];G2.raw=[tip.slice()];G2.lastSnd=0}
function strokeTo(x,y){if(!G2.drawing)return;const tip=stubPath(1)[2];let px=tip[0]+(x-G2.start[0]),py=tip[1]+(y-G2.start[1]);py=Math.min(py,tip[1]-2);py=Math.max(py,GH*.07);px=Math.max(GW*.12,Math.min(GW*.88,px));
 const l=G2.raw[G2.raw.length-1];if(Math.hypot(px-l[0],py-l[1])<4)return;if(polyLen(G2.raw)>GH*.5)return;G2.raw.push([px,py]);const now=performance.now();if(now-G2.lastSnd>90){G2.lastSnd=now;sfx.drag(4)}}
// the stem follows the plant's form: 1 tree straight, 2 rosette as drawn, 3 vine curling, 4 creeping three stems at once
function resampleStem(p,n){const L=polyLen(p),q=[];for(let i=0;i<=n;i++){const a=along(p,i/n);q.push([a.x,a.y])}return q}
function shapeStems(p){const b=stubPath(1).slice(0,2),f=PL.form;if(p.length<2)return[b.concat(p)];
 if(f===1){const a=p[0],z=p[p.length-1],n=p.length-1;return[b.concat(p.map((q,i)=>{const u=i/n;return[q[0]*.3+(a[0]+(z[0]-a[0])*u)*.7,q[1]*.3+(a[1]+(z[1]-a[1])*u)*.7]}))]}
 if(f===3){const r=resampleStem(p,90),L=polyLen(p),waves=Math.max(2,L/(GH*.085));return[b.concat(r.map((q,i)=>{const u=i/90,a=along(r,u).a,amp=GH*.026*Math.min(1,u*5);
   const o=amp*Math.sin(u*waves*6.283);return[q[0]-Math.sin(a)*o,q[1]+Math.cos(a)*o]}))]}
 if(f===4){const main=b.concat(p),[bx,by]=stubPath(1)[2],rot=(th,sc)=>main.map(([x,y])=>{const dx=(x-bx)*sc,dy=(y-by)*sc;return[bx+dx*Math.cos(th)-dy*Math.sin(th),Math.min(by+GH*.004,by+dx*Math.sin(th)+dy*Math.cos(th))]});
  const side=(th)=>rot(th,.86).slice(2);return[main,side(-1.05),side(1.05)]}   // the two side stems start at the sprout's tip
 return[b.concat(p)]}
// where the crown of the visitor's root sits in its picture, so root and stem meet
function rootAnchor(im){if(im.__anchor)return im.__anchor;let ax=.5,ay=0;try{const c=document.createElement('canvas'),w=c.width=Math.min(200,im.naturalWidth),h=c.height=Math.round(w*im.naturalHeight/im.naturalWidth),x=c.getContext('2d');
  x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let top=-1;for(let y=0;y<h&&top<0;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>60){top=y;break}
  if(top>=0){let sx=0,n=0;for(let y=top;y<Math.min(h,top+Math.max(3,h*.06));y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>60){sx+=i;n++}ax=n?sx/n/w:.5;ay=top/h}}catch(e){}
 return im.__anchor=[ax,ay]}
function endStroke(){if(!G2.drawing)return;G2.drawing=false;let p=G2.raw;
 if(polyLen(p)<GH*.14){const tip=stubPath(1)[2],L=GH*.32;p=[tip];for(let i=1;i<=10;i++){const u=i/10;p.push([tip[0]+Math.sin(u*2.6)*GH*.035,tip[1]-L*u])}PL.auto=true}   // too short: the plant finds its own way up
 G2.stems=shapeStems(chaikin(p,3));G2.stem=G2.stems[0];G2.stemGrow=PL.auto?0:1;layoutBloom();setPhase('pl_bloom')}
function layoutBloom(){const n=3+Math.round(4*PL.dens),F=PL.form,L=[],Fr=[],fh=GH*(.07+.06*PL.fsz),side=k=>k%2?1:-1;let t=.35;
 if(F===1){   // tree: a straight trunk, the leaves only in a crown at the top, fruit hanging under it
  const m=4+Math.round(4*PL.dens);for(let k=0;k<m;k++){const u=m>1?k/(m-1):.5,f=.8+.2*Math.sin(u*3.14);L.push({si:0,f,side:side(k),fan:-Math.PI/2+(u-.5)*2.6,h:GH*(.1-.02*Math.abs(u-.5)),t:t+k*.22})}
  t+=m*.22+.2;Fr.push({si:0,f:.86,side:-1,t,h:fh});if(PL.fsz>.3)Fr.push({si:0,f:.9,side:1,t:t+.3,h:fh*.85})}
 else if(F===2){   // rosette: leaves spread low at the ground, one bare stalk, four fruits bursting at its top
  const m=4+Math.round(3*PL.dens);for(let k=0;k<m;k++){const u=k/(m-1||1);L.push({si:0,f:.015+.03*u,side:side(k),fan:-Math.PI/2+side(k)*(1.45-.5*u),h:GH*(.12-.025*u),t:t+k*.2})}
  t+=m*.2+.3;[-1.05,-.38,.38,1.05].forEach((o,k)=>Fr.push({si:0,f:1,ang:-Math.PI/2+o,t:t+k*.18,h:fh*.72}))}
 else if(F===3){   // vine: the curling stem, leaves both sides, fruit hanging out from the sides
  for(let k=0;k<n;k++){const f=.18+.75*k/Math.max(1,n-1);L.push({si:0,f,side:side(k),h:GH*(.09-.03*f),t:t+k*.26})}
  t+=n*.26+.2;const nf=2+Math.round(2*PL.fsz);for(let k=0;k<nf;k++)Fr.push({si:0,f:.35+.55*k/Math.max(1,nf-1),side:side(k+1),hang:1,t:t+k*.3,h:fh*.8})}
 else{   // creeping: three stems at once, small leaves along each, fruit near their ends
  for(let si=0;si<3;si++){for(let k=0;k<3;k++)L.push({si,f:.3+.25*k,side:side(k+si),h:GH*.07,t:t+(si*3+k)*.12});}
  t+=9*.12+.2;for(let si=0;si<3;si++)Fr.push({si,f:.92,side:si===1?-1:1,t:t+si*.25,h:fh*.75})}
 L.forEach(l=>{if(l.fan===undefined){const q=along(G2.stems[l.si],l.f);l.ang=q.a+l.side*(1.0-.25*l.f)}else l.ang=l.fan});
 G2.leaves=L;G2.fruits=Fr;G2.done=Math.max(...Fr.map(f=>f.t),...L.map(l=>l.t))+1.4}
function draw2D(t){const k=PL.phase;if(!soilCv)soilCv=paintSoil();gx.setTransform(1,0,0,1,0,0);gx.drawImage(soilCv,0,0);gx.setTransform(GD,0,0,GD,0,0);
 const[bx,by]=base(),rt=k==='pl_root'?t:99;
 // roots: the user's own root, revealed from the crown down, with fine ink rootlets
 const pr=ssf(.4,3.2,rt);if(PL.root){const im=PL.root,rh=Math.min(GH*.34,GW*.3*im.naturalHeight/im.naturalWidth),rw=rh*im.naturalWidth/im.naturalHeight,[ax,ay]=rootAnchor(im);
  gx.save();gx.beginPath();gx.rect(bx-rw*1.5,by-GH*.01,rw*3,(rh+GH*.02)*pr);gx.clip();gx.globalAlpha=.95;gx.drawImage(im,bx-rw*ax,by-rh*ay,rw,rh);gx.restore()}   // the root's crown right under the sprout
 gx.strokeStyle='#5B3F28';gx.lineCap='round';for(const r of G2.rootlets){const f=clamp01((pr-r.d)/(1-r.d));if(f<=0)continue;const q=cut(r.pts.map(([x,y])=>[bx+x*GH,by+y*GH]),f);gx.lineWidth=r.w;gx.beginPath();q.forEach(([x,y],i)=>i?gx.lineTo(x,y):gx.moveTo(x,y));gx.stroke()}
 // the sprout and its first two leaves
 const sp=ssf(2.4,3.3,rt);if(sp>0){const st=stubPath(sp);
  if(G2.stems.length){const g=k==='pl_bloom'&&PL.auto?ssf(0,1.4,t):1;G2.stems.forEach((S2,i)=>ribbon(cut(S2,g),GH*(i?.009:.011),GH*.0045,'#86a05e'))}
  else if(G2.drawing&&G2.raw.length>1)shapeStems(chaikin(G2.raw,2)).forEach((S2,i)=>ribbon(S2,GH*(i?.009:.011),GH*.0045,'#86a05e'));
  else ribbon(st,GH*.011,GH*.008,'#86a05e');
  const c=ssf(2.9,3.8,rt),tip=st[st.length-1];leafAt(tip[0],tip[1]+GH*.012,-Math.PI/2-1.05,GH*.05,outBack(c));leafAt(tip[0],tip[1]+GH*.012,-Math.PI/2+1.05,GH*.05,outBack(c))}
 // the guide: a faint dotted line upward from the sprout, until the stem is drawn
 if(k==='pl_draw'&&!G2.drawing){const tip=stubPath(1)[2],a=.35+.25*Math.sin(t*3);gx.save();gx.setLineDash([2,7]);gx.strokeStyle=`rgba(59,42,30,${a})`;gx.lineWidth=1.6;gx.beginPath();gx.moveTo(tip[0],tip[1]-GH*.02);gx.quadraticCurveTo(tip[0]+GH*.03,tip[1]-GH*.17,tip[0],tip[1]-GH*.3);gx.stroke();gx.setLineDash([]);
  gx.beginPath();gx.moveTo(tip[0]-GH*.012,tip[1]-GH*.285);gx.lineTo(tip[0],tip[1]-GH*.305);gx.lineTo(tip[0]+GH*.012,tip[1]-GH*.285);gx.stroke();gx.restore()}
 // leaves along the stem, then fruit
 if((k==='pl_bloom'||k==='pl_end'||k==='pl_back')&&G2.stems.length){const tb=k==='pl_bloom'?t-(PL.auto?1.2:0):99;
  G2.leaves.forEach(l=>{const s=outBack((tb-l.t)/.55);if(s<=0)return;const q=along(G2.stems[l.si||0],l.f),px=q.x+Math.cos(l.ang)*GH*.012,py=q.y+Math.sin(l.ang)*GH*.012;
   gx.strokeStyle='#3B2A1E';gx.lineWidth=1.1;gx.beginPath();gx.moveTo(q.x,q.y);gx.lineTo(px,py);gx.stroke();leafAt(px,py,l.ang,l.h,s)});
  G2.fruits.forEach(fr=>{const s=outBack((tb-fr.t)/.6);if(s<=0)return;const q=along(G2.stems[fr.si||0],fr.f),sd=fr.side||(q.x<bx?-1:1),e=fr.ang!==undefined?[q.x+Math.cos(fr.ang)*GH*.05,q.y+Math.sin(fr.ang)*GH*.05]:[q.x+sd*GH*(fr.hang?.04:.028),q.y+GH*(fr.hang?.045:.03)];
   gx.strokeStyle='#3B2A1E';gx.lineWidth=1.3;gx.beginPath();gx.moveTo(q.x,q.y);gx.quadraticCurveTo((q.x+e[0])/2+sd*GH*.012,Math.min(q.y,e[1])-GH*.006,e[0],e[1]);gx.stroke();fruitAt2(e[0],e[1],fr.h,s)})}}
function finishPlanting(){if(!PL||PL.phase!=='pl_end')return;sfx.release();sfx.rule(5);gc.style.opacity=0;gc.style.pointerEvents='none';PL.skip=false;setPhase('pl_back')}
// ---------- one step of the planting, called every frame ----------
function plantTick(dt,t,now){const P=PL,k=P.phase,el=(now-P.t0)/1000,thumb=readHands();drawHands();
 if(k==='pl_desc'){const e=ease(Math.min(1,el*1000/tr.dur));cam.position.lerpVectors(tr.from.pos,standPose().pos,e);cam.quaternion.slerpQuaternions(tr.from.q,standPose().q,e);
  U.uPaper.value=1-ease(Math.min(1,el/1.3));pillar.material.uniforms.uA.value=ssf(.6,2.4,el);P.holder.scale.setScalar(.33*outBack((el-1.2)/1.2)+.001);if(el*1000>=tr.dur)setPhase('pl_wait')}
 else camFromPY();
 if(k==='pl_wait'||k==='pl_desc'){const b=Math.sin(t*1.3)*.05;P.holder.position.set(0,WH+1.05+b,0);P.holder.rotation.y+=dt*.35;if(k==='pl_wait'&&pinchNow)grabG()}
 const lightOn=k==='pl_desc'||k==='pl_wait'?1:k==='pl_walk'?1-ssf(.3,1.8,el):0;
 if(k!=='pl_desc')pillar.material.uniforms.uA.value=lightOn;pool.material.opacity=lightOn*.3;beam.material.opacity=lightOn*.75;pillar.visible=pool.visible=beam.visible=lightOn>.002;
 if(!reduce&&beam.visible){const bp=beam.geometry.attributes.position;for(let i=0;i<bp.count;i++){let y=bp.getY(i)+dt*(.25+.2*Math.sin(i));if(y>WH+4.5)y=WH;bp.setY(i,y)}bp.needsUpdate=true}
 // held in the hand: the plant floats at the pinch, or at the mouse
 if(k==='pl_walk'||k==='pl_aim'){const src=pinchNow?pinchPt:(!camOn||mouseHeld)&&mouseAt?mouseAt:null;if(src){holdPoint[0]=src[0];holdPoint[1]=src[1]}
  const target=screenToWorld(holdPoint[0],holdPoint[1],1.3),r=Math.min(1,dt*(el<.9&&k==='pl_walk'?3.2:9));P.holder.position.lerp(target,r);
  P.holder.scale.setScalar(P.holder.scale.x+(.13-P.holder.scale.x)*Math.min(1,dt*3));P.holder.rotation.y+=dt*.25}
 if(k==='pl_walk'){const w=P.walk,f=ssf(.5,.5+w.dur,el);PY.x=w.from[0]+(w.to[0]-w.from[0])*f;PY.z=w.from[1]+(w.to[1]-w.from[1])*f;
  let dy=w.to[2]-w.from[2];dy=Math.atan2(Math.sin(dy),Math.cos(dy));PY.yaw=PY.yawT=w.from[2]+dy*ssf(.3,.3+w.dur*.8,el);PY.pitch=PY.pitchT=w.from[3]+(-.55-w.from[3])*ssf(.5+w.dur*.55,1.2+w.dur,el);
  P.plot.ring.material.opacity=.4*ssf(.5,2,el);if(el>1.3+w.dur)setPhase('pl_aim')}
 if(P.plot&&P.plot.ring&&(k==='pl_aim'||k==='pl_walk'))P.plot.ring.scale.setScalar(1+.06*Math.sin(t*2.4));
 if(k==='pl_aim'){const ps=project(VG(P.plot.x,.1,P.plot.z)),hp=holdPoint,near=Math.min(innerWidth,innerHeight)*.17;
  // you can carry it about as long as you like: it goes in only when held right over the hole for a moment
  P.over=el>1.2&&Math.hypot(hp[0]-ps[0],(hp[1]-ps[1])*1.1)<near;P.overT=P.over&&(pinchNow||mouseHeld)?(P.overT||0)+dt:Math.max(0,(P.overT||0)-dt*2);
  P.plot.ring.material.opacity=P.over?.5+.4*Math.min(1,P.overT/.5):.3+.12*Math.sin(t*3);P.plot.ring.scale.setScalar((P.over?.92-.12*Math.min(1,P.overT/.5):1)+.06*Math.sin(t*2.4));
  if(P.overT>.5)sink()}
 if(k==='pl_sink'){const f=ease(clamp01(el/1.1)),to=VG(P.plot.x,.06,P.plot.z);P.holder.position.lerpVectors(P.sinkFrom.p,to,f);P.holder.scale.setScalar(P.sinkFrom.s+(.02-P.sinkFrom.s)*f);
  P.plot.ring.material.opacity=.7*(1-f);
  if(el>1.0&&!P.cut){P.cut=true;G2.stem=[];G2.stems=[];G2.raw=[];G2.leaves=[];G2.fruits=[];G2.rootlets=makeRootlets();P.auto=false;soilCv=null;gc.style.pointerEvents='auto';gc.style.opacity=1;setPhase('pl_root')}}
 if(k==='pl_root'||k==='pl_draw'||k==='pl_bloom'||k==='pl_end'){draw2D(el);
  if(k==='pl_root'&&el>3.9)setPhase('pl_draw');
  if(k==='pl_draw'){if(pinchNow&&!lastPinch&&!G2.drawing)startStroke(pinchPt[0],pinchPt[1],'h');if(G2.drawing&&G2.by==='h'){if(pinchNow)strokeTo(pinchPt[0],pinchPt[1]);else endStroke()}}
  if(k==='pl_bloom'){const tl=G2.done+(P.auto?1.2:0);if(el>tl)setPhase('pl_end');const n=G2.leaves.filter(l=>el-(P.auto?1.2:0)>l.t).length;if(n!==P.lc){P.lc=n;sfx.rule(1+n%5)}}
  if(k==='pl_end'){if(thumb){thumbT0=thumbT0||now;if(now-thumbT0>650){thumbT0=0;finishPlanting()}}else thumbT0=0}}
 lastPinch=pinchNow;
 if(k==='pl_back'){if(el<.9)draw2D(99);else gx.clearRect(0,0,gc.width,gc.height);
  const f=outBack((el-.5)/1.6);P.holder.position.set(P.plot.x,0,P.plot.z);P.holder.scale.setScalar(.02+(P.gsc-.02)*Math.max(0,f));P.holder.rotation.y=P.ry??(P.ry=Math.random()*6.283);
  const bk=ease(clamp01((el-.2)/2)),d=P.walk.dir;PY.x=P.walk.to[0]-d.x*.9*bk;PY.z=P.walk.to[1]-d.z*.9*bk;PY.pitch=PY.pitchT=-.55+(.55-.34)*bk;
  if(el>2.6){P.plot.used=true;planted++;WPL.push({o:P.holder,ph:Math.random()*6.28,ry:P.holder.rotation.y});if(window.__gardenAPI.onPlanted)try{__gardenAPI.onPlanted(P.holder,P)}catch(e){console.warn(e)}
   if(P.plot.ring)P.plot.g.remove(P.plot.ring);
   SAY.walk=`Your garden holds ${planted} new plant${planted>1?'s':''}.\nWalk back to the well to grow another.`;
   PL=null;planting='';hx.clearRect(0,0,hc.width,hc.height);document.body.classList.remove('planting');
   restartAll();walking=true;document.body.classList.add('walking');state='walk';updateNote()}}}
window.__plant={begin:p=>beginPlanting(p),get PL(){return PL},grab:()=>grabG(),stroke:(pts)=>{startStroke(pts[0][0],pts[0][1],'m');pts.slice(1).forEach(p=>strokeTo(p[0],p[1]));endStroke()},finish:()=>finishPlanting(),growOne,kept};
