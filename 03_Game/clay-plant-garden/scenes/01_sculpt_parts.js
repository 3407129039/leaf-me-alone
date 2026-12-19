"use strict";
// 01_sculpt_parts.js — Scene · Sculpt: the soft clay leaf, fruit and root you shape by hand, their fired 3D versions, textures and watercolour shading.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- sculpt scene: live clay ----------
const loader=new T.TextureLoader();
const sceneS=new T.Scene();camS=new T.OrthographicCamera(0,W,0,-H,-3000,3000);camS.position.z=1000;
sceneS.add(new T.AmbientLight(0xffffff,.32));const key=new T.DirectionalLight(0xfff2df,1.25);key.position.set(-.9,1,.55);sceneS.add(key);
const fill=new T.DirectionalLight(0xc6dcff,.35);fill.position.set(.7,-.4,.6);sceneS.add(fill);
const clayMat=new T.MeshStandardMaterial({color:new T.Color(0x7fa06c).convertSRGBToLinear(),roughness:.8,metalness:0,normalScale:new T.Vector2(.55,.55),transparent:true,opacity:1});
const mkClay=c=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.8,metalness:0,normalScale:new T.Vector2(.55,.55),transparent:true,opacity:1});
const clayMats={leaf:clayMat,fruit:mkClay(0xb5644a),root:mkClay(0xa27d5a)};
let clayObj=null;
function rebuild(){if(clayObj){sceneS.remove(clayObj);clayObj.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 if(kind==='leaf'){const shape=new T.Shape(P.map(([x,y])=>new T.Vector2(x,-y)));clayObj=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.5,bevelEnabled:true,bevelThickness:4,bevelSize:6,bevelOffset:-6,bevelSegments:4,curveSegments:1}),clayMat)}
 else clayObj=kind==='fruit'?fruitClay():rootClay();
 sceneS.add(clayObj);dirty=false}
// ---------- reveal scene: fired 3D leaf ----------
const PRESETS=[{k:'slender',name:'slender, pinnate veins',f:[3.0,.02,.02,.5]},{k:'parallel',name:'parallel veins',f:[5.5,.01,.01,.35]},{k:'broad',name:'broad, pinnate veins',f:[1.7,.03,.02,.75]},{k:'cordate',name:'heart-shaped, veins from the base',f:[1.15,.03,.02,.86]},{k:'palmate',name:'palmate veins',f:[1.15,.15,.06,.55]},{k:'serrate',name:'toothed, net veins',f:[1.8,.05,.14,.6]}];
// Textures arrive as small script files (tex/<set>.js) that hold the images as data: addresses. Unlike images read by code,
// this works both on the published page and when clay.html is opened straight from a folder (file://), where browsers block image reads.
const texCache={},TEXCB={},WAIT=[1500,4000,9000];
window.PLANT_TEX=(k,d)=>{const cb=TEXCB[k];if(cb){delete TEXCB[k];cb(d)}};
function loadPack(k){return new Promise(res=>{let tries=0;const go=()=>{const s=document.createElement('script');s.src=`tex/${k}.js`+(tries?`?r=${tries}`:'');TEXCB[k]=d=>{s.remove();res(d)};
 s.onerror=()=>{s.remove();if(tries<WAIT.length)setTimeout(go,WAIT[tries++]);else{delete TEXCB[k];console.warn('Plant clay: could not load',s.src);res(null)}};document.head.appendChild(s)};go()})}
// on a touch screen each picture is redrawn at no more than 512 px: a phone's memory, not its screen, is the limit
const TEX_MAX=(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)?512:0;
function fitTex(img){const k=TEX_MAX/Math.max(img.width,img.height);if(!TEX_MAX||!(k<1))return img;const c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
function dataTex(url,opt){return new Promise(res=>{if(!url)return res(null);const img=new Image();img.onload=()=>{const t=new T.Texture(fitTex(img));opt(t);t.needsUpdate=true;res(t)};img.onerror=()=>res(null);img.src=url})}
function texSet(k){if(texCache[k])return texCache[k];const rep=!/^(slender|parallel|broad|cordate|palmate|serrate)$/.test(k),wrap=t=>{if(rep)t.wrapS=t.wrapT=T.RepeatWrapping};
 return texCache[k]=loadPack(k).then(d=>Promise.all([dataTex(d&&d.map,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;wrap(t)}),dataTex(d&&d.nrm,wrap)]))
  .then(([map,nrm])=>{if(!map||!nrm)delete texCache[k];return{map,nrm}})}
// the clay's fine surface bumps
loadPack('clay').then(d=>dataTex(d&&d.nrm,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/150,1/150)})).then(t=>{if(t)for(const m of[clayMat,...Object.values(clayMats)]){m.normalMap=t;m.needsUpdate=true}})
const sceneR=new T.Scene();camR=new T.PerspectiveCamera(32,W/H,.1,100);camR.position.set(0,.15,6.4);camR.lookAt(0,0,0);
sceneR.add(new T.HemisphereLight(0xfbfcf2,0x8a9a78,.75));const k2=new T.DirectionalLight(0xffffff,1.05);k2.position.set(-2,3,4);sceneR.add(k2);
const rim=new T.DirectionalLight(0xf3f6e6,.35);rim.position.set(3,1,-3);sceneR.add(rim);
const TOON=new T.DataTexture(new Uint8Array([150,150,150,205,205,205,255,255,255]),3,1,T.RGBFormat);TOON.minFilter=TOON.magFilter=T.NearestFilter;TOON.generateMipmaps=false;TOON.needsUpdate=true;
const backL=new T.DirectionalLight(0xffe6a8,0);backL.position.set(-.6,1.4,-4);sceneR.add(backL);const backV={value:new T.Vector3()};
function translucent(mat){mat.onBeforeCompile=sh=>{sh.uniforms.uBack=backV;sh.fragmentShader='uniform vec3 uBack;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\nvec4 texelRoughness = texture2D( roughnessMap, vUv );\nroughnessFactor = mix(0.5, 0.9, texelRoughness.g);\n#endif').replace('#include <output_fragment>',`float bt=max(dot(-geometryNormal,uBack),0.0);float rimv=pow(1.0-abs(dot(geometryNormal,normalize(vViewPosition))),2.0);outgoingLight+=diffuseColor.rgb*vec3(1.25,1.15,.55)*(1.35*bt+.18*rimv);\n#include <output_fragment>`)}}
const sg=document.createElement('canvas');sg.width=sg.height=256;{const c=sg.getContext('2d'),gr=c.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(88,108,74,.38)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,256,256)}
const ground=new T.Mesh(new T.PlaneGeometry(2.6,1.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(sg),transparent:true,depthWrite:false}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.75;sceneR.add(ground);
// ---------- watercolour shading for fruit and roots: pigment pools at the ends and along the outline ----------
// aDark (per vertex, 0..1) says where the painter would lay a darker wash; noise makes its boundary bleed unevenly.
function watercolor(mat,tint){mat.defines=Object.assign(mat.defines||{},{USE_UV:''});mat.onBeforeCompile=sh=>{sh.uniforms.uTint={value:tint};
 sh.vertexShader='attribute float aDark;\nvarying float vDark;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDark=aDark;');
 sh.fragmentShader='uniform vec3 uTint;\nvarying float vDark;\nfloat wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}\n'+sh.fragmentShader
  .replace('#include <map_fragment>','#include <map_fragment>\nfloat wn=.6*wv(vUv*vec2(7.,11.))+.4*wv(vUv*vec2(23.,37.));float dk=smoothstep(.3,.82,vDark+.42*(wn-.5));diffuseColor.rgb*=mix(vec3(1.),uTint,dk);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat rimk=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);diffuseColor.rgb*=1.-.34*rimk*(.7+.6*wn);')}}
const ss=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
const hash=i=>{const s=Math.sin(i*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
// a tube swept along a 3D polyline with a radius per point (parallel-transport frames)
function sweep(pts,radii,seg,vScale,dark){const n=pts.length,pos=[],uv=[],dk=[],idx=[];let Np=null,s=0;
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],t=new T.Vector3().subVectors(b,a).normalize();
  if(!Np){const up=Math.abs(t.z)<.9?new T.Vector3(0,0,1):new T.Vector3(1,0,0);Np=new T.Vector3().crossVectors(t,up).normalize()}else{Np.sub(t.clone().multiplyScalar(Np.dot(t))).normalize()}
  const B=new T.Vector3().crossVectors(t,Np);if(i)s+=pts[i].distanceTo(pts[i-1]);
  for(let j=0;j<=seg;j++){const th=j/seg*Math.PI*2,c=Math.cos(th),sn=Math.sin(th),r=radii[i];
   pos.push(pts[i].x+(Np.x*c+B.x*sn)*r,pts[i].y+(Np.y*c+B.y*sn)*r,pts[i].z+(Np.z*c+B.z*sn)*r);uv.push(j/seg,s*vScale);dk.push(dark?dark[i]:0)}}
 for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('aDark',new T.Float32BufferAttribute(dk,1));geo.setIndex(idx);geo.computeVertexNormals();
 // make sure faces point outward
 const m=Math.floor(n/2)*(seg+1),nr=geo.attributes.normal,ps=geo.attributes.position,c=pts[Math.floor(n/2)];
 if(radii[Math.floor(n/2)]>0&&(ps.getX(m)-c.x)*nr.getX(m)+(ps.getY(m)-c.y)*nr.getY(m)+(ps.getZ(m)-c.z)*nr.getZ(m)<0){for(let k=0;k<idx.length;k+=3){const t=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=t}geo.setIndex(idx);geo.computeVertexNormals()}
 return geo}
// rounded ends: a dome on the crown, a closed point at a tip
function domeStart(pts,radii,dark){const a=pts[0],t=new T.Vector3().subVectors(pts[1],a).normalize(),r=radii[0];
 for(const[f,k]of[[.5,.87],[.85,.5],[1,0]]){pts.unshift(a.clone().addScaledVector(t,-f*r));radii.unshift(k*r);if(dark)dark.unshift(dark[0])}}
function closeEnd(pts,radii,dark){const n=pts.length,a=pts[n-1],t=new T.Vector3().subVectors(a,pts[n-2]).normalize(),r=Math.max(radii[n-1],1e-4);
 pts.push(a.clone().addScaledVector(t,r*1.4));radii.push(0);if(dark)dark.push(dark[n-1])}

// ---------- roots: a tree of polylines (screen pixels) ----------
let RB=[];const SEG=10;
function brLen(b){let L=0;for(let i=1;i<b.p.length;i++)L+=Math.hypot(b.p[i][0]-b.p[i-1][0],b.p[i][1]-b.p[i-1][1]);return L}
function arcS(b,i){let L=0;for(let k=1;k<=i&&k<b.p.length;k++)L+=Math.hypot(b.p[k][0]-b.p[k-1][0],b.p[k][1]-b.p[k-1][1]);return L}
function pointAtS(b,S){let acc=0;for(let i=1;i<b.p.length;i++){const a=b.p[i-1],c=b.p[i],d=Math.hypot(c[0]-a[0],c[1]-a[1]);
  if(acc+d>=S){const f=(S-acc)/(d||1);return{p:[a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f],t:[(c[0]-a[0])/(d||1),(c[1]-a[1])/(d||1)],i:i-1+f}}acc+=d}
 const n=b.p.length,a=b.p[Math.max(0,n-2)],c=b.p[n-1],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return{p:c.slice(),t:[(c[0]-a[0])/d,(c[1]-a[1])/d],i:n-1}}
function resampleBr(b){const L=brLen(b),m=Math.max(1,Math.round(L/SEG)),q=[],sw=[];
 for(let k=0;k<=m;k++){const r=pointAtS(b,k*L/m),i0=Math.floor(r.i),f=r.i-i0;q.push(r.p);sw.push((b.sw[i0]??1)*(1-f)+(b.sw[Math.min(i0+1,b.sw.length-1)]??1)*f)}
 q[0]=b.p[0].slice();b.p=q;b.sw=sw}
function rad(b,i){const n=b.p.length,t=n>1?i/(n-1):0;return b.r0*Math.pow(1-.88*t,.8)*(b.sw[i]??1)}
function addBr(par,S,ang,len,curl){const pb=par>=0?RB[par]:null,at=pb?pointAtS(pb,S):null,a=pb?at.p:[W/2,H*.15];
 const b={p:[a.slice()],par,atS:S,r0:pb?Math.max(2.5,rad(pb,Math.round(at.i))*.58):H*.036,sw:[]};
 const m=Math.max(1,Math.round(len/SEG));let x=a[0],y=a[1];
 for(let k=1;k<=m;k++){const f=k/m,ag=ang+(Math.PI/2-ang)*curl*f+.06*Math.sin(k*.9+par);x+=Math.cos(ag)*len/m;y+=Math.sin(ag)*len/m;b.p.push([x,y])}
 b.sw=b.p.map(()=>1);RB.push(b);return b}
function initRoot(){RB=[];addBr(-1,0,Math.PI/2,H*.62,0);addBr(0,H*.16,Math.PI*.18,H*.24,.45);addBr(0,H*.29,Math.PI*.84,H*.2,.45);dirty=true}
function syncKids(bi){RB.forEach((c,ci)=>{if(c.par!==bi)return;const pb=RB[bi],a=pointAtS(pb,Math.min(c.atS,brLen(pb)*.97)).p,dx=a[0]-c.p[0][0],dy=a[1]-c.p[0][1];
 if(Math.abs(dx)+Math.abs(dy)>1e-6){c.p.forEach(q=>{q[0]+=dx;q[1]+=dy});syncKids(ci)}})}
function rNearest(x,y){let best=null;RB.forEach((b,bi)=>b.p.forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-y)-rad(b,i)*.6;if(!best||d<best.d)best={b:bi,i,d}}));return best}
// Roots: time decides what a pinch does. Pinch and pull out quickly: a new root sprouts there (or, at a tip, the root grows).
// Pinch and hold still for HOLD_MS (a ring fills to show it): you are now shaping that root, the edge thickens or thins it, the middle bends it.
const HOLD_MS=1000;
function rPick(x,y){const n=rNearest(x,y);if(!n)return null;const tol=Math.min(W,H)*.03;let best=null;   // where roots meet, the thicker one wins
 RB.forEach((b,bi)=>{let ni=-1,nd=1e9;b.p.forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<nd){nd=d;ni=i}});const r=rad(b,ni);   // nearest point on each root
  if(nd<=r+tol&&(!best||r>best.r))best={b:bi,i:ni,r}});return best?{b:best.b,i:best.i,d:n.d}:n}
function rGrab(id,x,y){if(locked)return;const n=rPick(x,y);if(!n||n.d>Math.min(W,H)*.08)return;
 grabs[id]={t:'pend',n,at:[x,y],t0:performance.now(),last:[x,y]};heat[id]={x,y,a:0,on:true};sfx.grab()}
function rShape(id){const gr=grabs[id],b=RB[gr.n.b],i=gr.n.i,q=b.p[i],r=rad(b,i),[x,y]=gr.last,dc=Math.hypot(x-q[0],y-q[1]);
 grabs[id]=r>=7&&dc>=.7*r?{t:'edge',n:{b:gr.n.b,i},d:Math.max(dc,4),last:[x,y]}:{t:'bend',b:gr.n.b,i,start:[x,y],orig:b.p.map(p=>p.slice()),last:[x,y]};sfx.rule(1)}
function rTick(){const now=performance.now();for(const id in grabs){const g=grabs[id];if(g.t==='pend'&&now-g.t0>=HOLD_MS)rShape(id)}}
function rMove(id,x,y){const gr=grabs[id];if(!gr)return;
 if(gr.t==='pend'){gr.last=[x,y];if(Math.hypot(x-gr.at[0],y-gr.at[1])<Math.min(W,H)*.03)return;          // still holding: wait
  const b=RB[gr.n.b],L=b.p.length,tip=b.p[L-1];
  if(gr.n.i>=L-3||Math.hypot(tip[0]-gr.at[0],tip[1]-gr.at[1])<Math.min(W,H)*.06){grabs[id]={t:'tip',b:gr.n.b,last:gr.at.slice()};rMove(id,x,y);return}
  const S=arcS(b,gr.n.i),at=pointAtS(b,S),nb={p:[at.p.slice(),[x,y]],par:gr.n.b,atS:S,r0:Math.max(2.5,rad(b,Math.round(at.i))*.58),sw:[1,1]};   // quick pull: sprout
  resampleBr(nb);RB.push(nb);grabs[id]={t:'tip',b:RB.length-1,last:[x,y]};sfx.rule(4);dirty=true;return}
 if(gr.t==='edge'){const b=RB[gr.n.b],q=b.p[Math.min(gr.n.i,b.p.length-1)],d=Math.max(Math.hypot(x-q[0],y-q[1]),4),f=Math.max(.94,Math.min(1.06,d/gr.d));
  gr.d=d;swellAt(gr.n,f);sfx.drag(Math.abs(f-1)*260);heat[id].x=x;heat[id].y=y;gr.last=[x,y];return}
 if(gr.t==='bend'){const b=RB[gr.b],dx=x-gr.start[0],dy=y-gr.start[1],n=b.p.length;
  for(let k=0;k<n&&k<gr.orig.length;k++){if(k===0||(gr.b===0&&k<2))continue;const w=Math.exp(-((k-gr.i)**2)/(2*36));b.p[k][0]=gr.orig[k][0]+dx*w;b.p[k][1]=gr.orig[k][1]+dy*w}
  syncKids(gr.b);sfx.drag(Math.hypot(x-gr.last[0],y-gr.last[1]));gr.last=[x,y];heat[id].x=x;heat[id].y=y;dirty=true;return}
 const b=RB[gr.b],n=b.p.length,dx=x-gr.last[0],dy=y-gr.last[1];sfx.drag(Math.hypot(dx,dy));
 for(let k=1;k<n;k++){if(gr.b===0&&k<2)continue;const w=Math.exp(-((n-1-k)**2)/(2*30));b.p[k][0]+=dx*w;b.p[k][1]+=dy*w}  // tip follows the hand, the rest bends after it
 resampleBr(b);syncKids(gr.b);gr.last=[x,y];const tp=b.p[b.p.length-1];heat[id].x=tp[0];heat[id].y=tp[1];dirty=true}
function rSmooth(x,y,r){const R2=r*r;let any=false;RB.forEach((b,bi)=>{const Q=b.p.map(q=>q.slice());
  for(let k=1;k<b.p.length-1;k++){if(bi===0&&k<2)continue;const d=(b.p[k][0]-x)**2+(b.p[k][1]-y)**2;if(d>R2)continue;any=true;const w=.3*(1-d/R2);
   Q[k][0]+=w*((b.p[k-1][0]+b.p[k+1][0])/2-b.p[k][0]);Q[k][1]+=w*((b.p[k-1][1]+b.p[k+1][1])/2-b.p[k][1])}b.p=Q;syncKids(bi)});
 if(any){dirty=true;sfx.brush()}}
function swellAt(n,f){const b=RB[n.b];b.sw=b.sw.map((v,k)=>Math.max(.35,Math.min(3.5,v*(1+(f-1)*Math.exp(-((k-n.i)**2)/(2*20))))));dirty=true}
function rTwo(a,b){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
 if(!stretch){const n=rNearest(m[0],m[1]);stretch=n&&n.d<Math.min(W,H)*.15?{d,n}:{d,n:null};return}
 if(!stretch.n)return;const f=Math.max(.96,Math.min(1.04,d/stretch.d));stretch.d=d;swellAt(stretch.n,f);sfx.drag(Math.abs(f-1)*300)}
function prune(){const gone=new Set();RB.forEach((b,bi)=>{if(bi>0&&(gone.has(b.par)||brLen(b)<SEG*1.6))gone.add(bi)});if(!gone.size)return;
 const map=[];let k=0;RB.forEach((b,bi)=>{map[bi]=gone.has(bi)?-1:k++});RB=RB.filter((b,bi)=>!gone.has(bi));RB.forEach(b=>{if(b.par>=0)b.par=map[b.par]});sfx.back();dirty=true}
function rootPath(){const p=new Path2D();RB.forEach(b=>b.p.forEach((q,i)=>{const r=Math.max(3,rad(b,i));p.moveTo(q[0]+r,q[1]);p.arc(q[0],q[1],r,0,Math.PI*2)}));return p}
const RULES_ROOT=[
 {k:'root_tuber',name:'swollen storage root',test:s=>s.swell>=1.6,need:'swell a root to 1.6 ×'},
 {k:'root_fibrous',name:'fine fibrous roots',test:s=>s.count>=7,need:'7 or more roots'},
 {k:'root_woody',name:'woody root',test:()=>true,need:'anything else'}];
function rootRead(){const count=RB.length,swell=Math.max(...RB.map(b=>Math.max(...b.sw))),tot=RB.reduce((a,b)=>a+brLen(b),0);const s={count,swell};s.rule=RULES_ROOT.find(r=>r.test(s));
 return{rules:RULES_ROOT,rule:s.rule,rows:[['Roots',count,count/7],['Swelling','× '+swell.toFixed(1),(swell-1)/.6],['Total length',(tot/H).toFixed(1)+'×',tot/(H*4)]]}}
function rootClay(){const grp=new T.Group();RB.forEach(b=>{const pts=b.p.map(([x,y])=>new T.Vector3(x,-y,0)),r=b.p.map((_,i)=>rad(b,i));if(pts.length<2)return;
  if(b.par<0)domeStart(pts,r);closeEnd(pts,r);grp.add(new T.Mesh(sweep(pts,r,14,1/60),clayMats.root))});return grp}

// ---------- fruit: the sculpted outline is a profile, spun around the vertical axis ----------
const fruitColor=new T.Color().setHSL(.02,.5,.6).convertSRGBToLinear();let fruitCss='hsl(4,72%,50%)';
function initFruit(){P=[];const cx=W/2,cy=H*.52,a=H*.29,b=H*.26;for(let i=0;i<N;i++){const t=i/N*2*Math.PI,s=Math.sin(t),c=Math.cos(t),w=b*Math.abs(s)**.8*(1-.07*c);P.push([cx+Math.sign(s)*w,cy-a*c])}dirty=true}
const RULES_FRUIT=[
 {k:'fruit_ribbed',name:'ribbed, like a squash',test:s=>s.aspect<.85,need:'height < 0.85 × width'},
 {k:'fruit_speckled',name:'seeded or netted',test:s=>s.widest<.4||s.aspect>=1.4,need:'widest near the top, or tall'},
 {k:'fruit_smooth',name:'smooth berry',test:()=>true,need:'anything else'}];
function fruitRead(){const h=N/2;let mny=1e9,mxy=-1e9,mxx=-1e9,wy=0;for(let i=0;i<=h;i++){const[x,y]=P[i];mny=Math.min(mny,y);mxy=Math.max(mxy,y);if(x>mxx){mxx=x;wy=y}}
 const Ht=mxy-mny,Wd=2*(mxx-W/2),aspect=Ht/Math.max(Wd,1e-6),widest=(wy-mny)/Math.max(Ht,1e-6),s={aspect,widest};s.rule=RULES_FRUIT.find(r=>r.test(s));
 return{rules:RULES_FRUIT,rule:s.rule,rows:[['Height ÷ width',aspect.toFixed(2),aspect/2],['Widest, from top',Math.round(widest*100)+'%',widest]]}}
function fruitClay(){const h=N/2,cx=W/2,pts=[];for(let i=h;i>=0;i--)pts.push(new T.Vector2(i===0||i===h?0:Math.max(0,P[i][0]-cx),-P[i][1]));
 const m=new T.Mesh(new T.LatheGeometry(pts,48),clayMats.fruit);m.position.x=cx;return m}
function setColorFrom(x,y){const hu=Math.max(0,Math.min(1,x/W)),sa=.08+.57*Math.max(0,Math.min(1,1-y/H));
 fruitColor.setHSL(hu,sa,.6).convertSRGBToLinear();fruitCss=`hsl(${Math.round(hu*360)},${Math.round(sa*100)}%,60%)`;clayMats.fruit.color.copy(fruitColor);colorAt=[x,y]}
let colorAt=null;

// ---------- 3D builds for fruit and root ----------


function buildFruit(pre,tx,stx){const h=N/2,cx=W/2;let mny=1e9,mxy=-1e9,mr=0;for(let i=0;i<=h;i++){mny=Math.min(mny,P[i][1]);mxy=Math.max(mxy,P[i][1]);mr=Math.max(mr,P[i][0]-cx)}
 const cy=(mny+mxy)/2,s=2.25/Math.max(mxy-mny,2*mr*.9),pts=[];
 for(let i=h;i>=0;i--)pts.push(new T.Vector2(i===0||i===h?0:Math.max(0,(P[i][0]-cx)*s),-(P[i][1]-cy)*s));     // bottom → top
 let len=0,ar=0;for(let i=1;i<pts.length;i++){len+=pts[i].distanceTo(pts[i-1]);ar+=pts[i].x}ar/=pts.length;
 const geo=new T.LatheGeometry(pts,80),uv=geo.attributes.uv,dk=new Float32Array(uv.count);
 for(let i=0;i<uv.count;i++){const v=uv.getY(i);dk[i]=Math.max(ss(.24,0,v),ss(.78,1,v))}          // darker wash at the blossom end and the stalk end
 geo.setAttribute('aDark',new T.BufferAttribute(dk,1));
 const rep=Math.max(1,Math.round(2*Math.PI*ar/Math.max(len,1e-3)));for(const t of[tx.map,tx.nrm])if(t){t.repeat.set(rep,1);t.needsUpdate=true}
 const tint=new T.Vector3(fruitColor.r,fruitColor.g,fruitColor.b).multiplyScalar(.75);
 const mat=new T.MeshToonMaterial({color:fruitColor,map:tx.map,normalMap:tx.nrm,gradientMap:TOON});watercolor(mat,tint);
 const grp=new T.Group();grp.add(new T.Mesh(geo,mat));
 // a short stalk at the top
 const top=pts[pts.length-1].y,sp=[new T.Vector3(0,top-.06,0),new T.Vector3(0,top+.1,0),new T.Vector3(.04,top+.21,0),new T.Vector3(.12,top+.29,.02)],sr=[.032,.03,.024,.018],sd=[0,0,0,.6];closeEnd(sp,sr,sd);
 const smat=new T.MeshToonMaterial({map:stx.map,normalMap:stx.nrm,color:new T.Color(0xb8c08a).convertSRGBToLinear(),gradientMap:TOON});watercolor(smat,new T.Vector3(.5,.45,.35));
 grp.add(new T.Mesh(sweep(sp,sr,12,1/(2*Math.PI*.03),sd),smat));grp.userData={attach:new T.Vector3(.12,top+.29,.02),h:top-pts[0].y};return grp}
function buildRoot(pre,tx){const cx=W/2,v2=q=>[q[0]-cx,-q[1]],M=[],P3=[];
 RB.forEach((b,bi)=>{if(b.par<0){M[bi]=v=>new T.Vector3(v[0],v[1],0);P3[bi]=b.p.map(q=>M[bi](v2(q)));return}
  const pb=RB[b.par],at=pointAtS(pb,Math.min(b.atS,brLen(pb))),t2=[at.t[0],-at.t[1]],n2=[-t2[1],t2[0]];
  const t3=M[b.par](t2).normalize(),n3=M[b.par](n2).normalize(),z3=new T.Vector3().crossVectors(t3,n3);
  const ph=(bi%2?1:-1)*(.55+.6*hash(bi)),n3p=n3.clone().multiplyScalar(Math.cos(ph)).addScaledVector(z3,Math.sin(ph));   // swing each side root out of the drawing plane
  M[bi]=v=>t3.clone().multiplyScalar(v[0]*t2[0]+v[1]*t2[1]).addScaledVector(n3p,v[0]*n2[0]+v[1]*n2[1]);
  const i0=Math.floor(at.i),f=at.i-i0,pp=P3[b.par],A3=pp[i0].clone().lerp(pp[Math.min(i0+1,pp.length-1)],f),o=v2(b.p[0]);
  P3[bi]=b.p.map(q=>{const d=v2(q);return A3.clone().add(M[bi]([d[0]-o[0],d[1]-o[1]]))})});
 const bb=new T.Box3();P3.forEach(a=>a.forEach(p=>bb.expandByPoint(p)));const c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),s=2.7/Math.max(sz.y,sz.x*.8,sz.z*.8);
 const tint=new T.Vector3(.45,.36,.28),mat=new T.MeshToonMaterial({map:tx.map,normalMap:tx.nrm,color:tx.map?0xffffff:new T.Color(0x9b7b58).convertSRGBToLinear(),gradientMap:TOON});watercolor(mat,tint);
 const grp=new T.Group();
 RB.forEach((b,bi)=>{const raw=P3[bi].map(p=>p.clone().sub(c).multiplyScalar(s));if(raw.length<2)return;
  const m=Math.max(4,raw.length*3),curve=new T.CatmullRomCurve3(raw,false,'centripetal'),pts=curve.getPoints(m-1),rr=[],dd=[];
  for(let k=0;k<m;k++){const t=k/(m-1),fi=t*(b.p.length-1),i0=Math.floor(fi),f=fi-i0;rr.push(((1-f)*rad(b,i0)+f*rad(b,Math.min(i0+1,b.p.length-1)))*s);
   dd.push(Math.max(ss(.68,1,t)*.95,bi===0?ss(.16,0,t):0))}          // darker toward every tip, and at the crown
  if(b.par<0)domeStart(pts,rr,dd);closeEnd(pts,rr,dd);
  grp.add(new T.Mesh(sweep(pts,rr,16,1/(2*Math.PI*Math.max(rr[3]||rr[0],.01)),dd),mat))});
 grp.userData={crown:P3[0][0].clone().sub(c).multiplyScalar(s),h:sz.y*s,r0:RB[0]?rad(RB[0],0)*s:.05};return grp}
