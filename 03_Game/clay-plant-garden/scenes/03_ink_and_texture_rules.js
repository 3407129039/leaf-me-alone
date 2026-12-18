"use strict";
// 03_ink_and_texture_rules.js — Shared look: the ink outline pass, and the rules that read your sculpted shape to choose its texture.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- ink outline: a screen-space pass, so the line follows the silhouette from any angle ----------
const rtM=new T.WebGLRenderTarget(4,4);const maskMat=new T.MeshNormalMaterial({side:T.DoubleSide});maskMat.toneMapped=false;
const inkMat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
 uniforms:{tM:{value:rtM.texture},px:{value:new T.Vector2(1/4,1/4)},uW:{value:1.4},uInk:{value:new T.Color(0x3b2a1e)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float uW;uniform vec3 uInk;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 sp=vUv/px;
  float n1=vn(sp*.011),n2=vn(sp*.06+7.),n3=vn(sp*.35+3.);
  float r=uW*(.45+1.1*n1);                                   // the pen presses harder in some places than others
  vec2 uv=vUv+(vec2(vn(sp*.025),vn(sp*.025+9.))-.5)*2.*uW*px; // a slight hand wobble
  vec4 c=texture2D(tM,uv);float amin=c.a,amax=c.a,nd=0.;
  for(int i=0;i<12;i++){float a=6.2831853*float(i)/12.;vec4 q=texture2D(tM,uv+vec2(cos(a),sin(a))*r*px);amin=min(amin,q.a);amax=max(amax,q.a);if(q.a>.5&&c.a>.5)nd=max(nd,length(q.rgb-c.rgb));}
  float ink=max(amax-amin,smoothstep(.3,.6,nd)*.75);         // outer silhouette, plus folds where the leaf crosses itself
  ink*=.7+.3*smoothstep(.25,.65,n2);ink*=.85+.15*n3;         // dry-brush break-up along the stroke
  gl_FragColor=vec4(uInk,clamp(ink,0.,1.)*.95);}`});
const inkScene=new T.Scene(),inkCam=new T.Camera();{const q=new T.Mesh(new T.PlaneGeometry(2,2),inkMat);q.frustumCulled=false;inkScene.add(q)}
function sizeInk(){rtM.setSize(Math.round(W*dpr),Math.round(H*dpr));inkMat.uniforms.px.value.set(1/(W*dpr),1/(H*dpr));inkMat.uniforms.uW.value=1.7*dpr}
sizeInk();window.__inkReady=true;
function renderReveal(){ground.visible=false;sceneR.overrideMaterial=maskMat;renderer.setRenderTarget(rtM);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sceneR,camR);
 sceneR.overrideMaterial=null;ground.visible=groundOn;renderer.setRenderTarget(null);renderer.render(sceneR,camR);
 renderer.autoClear=false;renderer.render(inkScene,inkCam);renderer.autoClear=true}
let group=null,t0=0;
// split long triangle edges until every edge is short, then weld shared vertices so normals come out smooth
function fine(geo,maxE){let p=Array.from(geo.toNonIndexed().attributes.position.array);
 for(let pass=0;pass<18;pass++){const q=[];let split=false;
  for(let t=0;t<p.length;t+=9){const v=[[p[t],p[t+1],p[t+2]],[p[t+3],p[t+4],p[t+5]],[p[t+6],p[t+7],p[t+8]]],
    d=[0,1,2].map(k=>{const a=v[k],b=v[(k+1)%3];return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}),m=d.indexOf(Math.max(...d));
   if(d[m]>maxE){split=true;const a=v[m],b=v[(m+1)%3],c=v[(m+2)%3],mp=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];q.push(...a,...mp,...c,...mp,...b,...c)}else q.push(...v[0],...v[1],...v[2])}
  p=q;if(!split)break}
 const key=new Map(),vs=[],idx=[];for(let i=0;i<p.length;i+=3){const k=Math.round(p[i]*2e4)+','+Math.round(p[i+1]*2e4)+','+Math.round(p[i+2]*2e4);let j=key.get(k);if(j===undefined){j=vs.length/3;key.set(k,j);vs.push(p[i],p[i+1],p[i+2])}idx.push(j)}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(vs,3));out.setAttribute('uv',new T.Float32BufferAttribute(new Array(vs.length/3*2).fill(0),2));out.setIndex(idx);return out}
// ---------- reading the sculpted shape to pick a texture ----------
// Rules are checked in order; the first one that holds wins. Each uses a feature you can make by hand.
const RULES=[
 {k:'palmate',name:'palmate veins',test:s=>s.lobes>=1,need:'one deep cut between lobes'},
 {k:'serrate',name:'toothed, net veins',test:s=>s.dents>=2&&s.dentDeg>=20,need:'2 dents along one edge'},
 {k:'parallel',name:'parallel veins',test:s=>s.aspect>=4.5,need:'length ≥ 4.5 × width'},
 {k:'slender',name:'slender, pinnate veins',test:s=>s.aspect>=2.3,need:'length ≥ 2.3 × width'},
 {k:'cordate',name:'heart-shaped, veins from the base',test:s=>s.notch>=.02,need:'a notch at the base'},
 {k:'broad',name:'broad, pinnate veins',test:()=>true,need:'anything else'}];
function gsmooth(Q,s){const m=Math.ceil(3*s),w=[];for(let k=-m;k<=m;k++)w.push(Math.exp(-k*k/(2*s*s)));const ws=w.reduce((a,b)=>a+b,0),n=Q.length;
 return Q.map((_,i)=>{let x=0,y=0;for(let k=-m;k<=m;k++){const q=Q[(i+k+n)%n];x+=q[0]*w[k+m];y+=q[1]*w[k+m]}return[x/ws,y/ws]})}
function distToPoly(p,Hl){let m=1e9;for(let i=0;i<Hl.length;i++){const a=Hl[i],b=Hl[(i+1)%Hl.length],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy))}return m}
function readShape(){
 const n=P.length,h=n/2;let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;P.forEach(([x,y])=>{mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y)});
 const L=Math.max(mxy-mny,1e-6),aspect=L/Math.max(mxx-mnx,1e-6);
 // how deep each margin point sits below the convex hull, as a share of leaf length
 const Hl=hull(P),dep=P.map(p=>distToPoly(p,Hl)/L);
 // turning angle at each point of a lightly smoothed outline; negative = the edge bends inward
 const S=gsmooth(P,1.5);let sa=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];sa+=a[0]*b[1]-b[0]*a[1]}const sg=Math.sign(sa)||1;
 const tu=S.map((p,i)=>{const a=S[(i-2+n)%n],b=S[(i+2)%n];let t=Math.atan2(b[1]-p[1],b[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0]);while(t>Math.PI)t-=2*Math.PI;while(t<-Math.PI)t+=2*Math.PI;return t*sg/2});
 // walk one side from the tip (u=0) to the base (u=h)
 const side=r=>{const id=u=>r?u%n:(n-u)%n;let lobes=0,dents=0,dentDeg=0;
  for(let u=1;u<=h;){if(dep[id(u)]>.01){let mx=0,am=u;while(u<=h&&dep[id(u)]>.01){if(dep[id(u)]>mx){mx=dep[id(u)];am=u}u++}if(mx>=.065&&am>4&&am<h-8)lobes++}else u++}
  for(let u=4;u<h-6;){if(tu[id(u)]<0){let s=0;while(u<h-6&&tu[id(u)]<0){s-=tu[id(u)];u++}s*=180/Math.PI;if(s>=4){dents++;dentDeg+=s}}else u++}
  return{lobes,dents,dentDeg,notch:dep[id(h)]}};
 const R=side(true),Lf=side(false),b=R.dents>=Lf.dents?R:Lf;
 const s={aspect,lobes:Math.max(R.lobes,Lf.lobes),dents:b.dents,dentDeg:b.dentDeg,notch:Math.max(R.notch,Lf.notch)};
 s.rule=RULES.find(r=>r.test(s));return s}
function buildLeaf(pre,tx){let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;P.forEach(([x,y])=>{mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y)});
 const cx=(mnx+mxx)/2,cy=(mny+mxy)/2,s=2.5/Math.max(mxy-mny,(mxx-mnx)*.85);
 const pts=P.map(([x,y])=>[(x-cx)*s,-(y-cy)*s]),hw=(mxx-mnx)*s/2,hh=(mxy-mny)*s/2;
 const flat=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))));const fg=fine(flat,.035);flat.dispose();
 const fp=fg.attributes.position,n=fp.count,fi=fg.index.array,vs=[],uvs=[],ix=[];
 const edge=(x,y)=>{let m=1e9;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy))}return m};
 const ss=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
 const top=[],bot=[];
 for(let i=0;i<n;i++){const x=fp.getX(i),y=fp.getY(i),v=y/(2*hh)+.5,d=edge(x,y);
  const blade=.006*ss(0,.12,d),rib=.028*Math.exp(-((x/.028)**2))*(1-.8*v)*ss(0,.05,d);   // thin blade, thicker midrib tapering to the tip, zero at the margin
  top.push(.004*ss(0,.12,d)+.25*rib);bot.push(-blade-.75*rib)}
 for(const side of[top,bot])for(let i=0;i<n;i++){const x=fp.getX(i),y=fp.getY(i),v=y/(2*hh)+.5,nx=x/hw;vs.push(x,y,side[i]-.22*nx*nx-.16*Math.sin(Math.PI*v)+.12*v*v*v);uvs.push(x/(2*hw)+.5,v)}
 for(let k=0;k<fi.length;k+=3){ix.push(fi[k],fi[k+1],fi[k+2]);ix.push(n+fi[k],n+fi[k+2],n+fi[k+1])}
 fg.dispose();const geoF=new T.BufferGeometry();geoF.setAttribute('position',new T.Float32BufferAttribute(vs,3));geoF.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geoF.setIndex(ix);geoF.computeVertexNormals();
 const geo2=geoF;
 const mat=new T.MeshToonMaterial({map:tx.map,normalMap:tx.nrm,color:tx.map?0xffffff:new T.Color(0x8fae6b).convertSRGBToLinear(),normalScale:new T.Vector2(1,1),gradientMap:TOON,side:T.DoubleSide});translucent(mat);
 // a light copy for the whole plant, where the leaf is drawn small and often: a coarse single sheet with the same curl
 const lowFlat=new T.ShapeGeometry(new T.Shape(pts.filter((_,i)=>i%4===0).map(p=>new T.Vector2(p[0],p[1])))),lg=fine(lowFlat,.16);lowFlat.dispose();
 const lp=lg.attributes.position,luv=[];for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),v=y/(2*hh)+.5,nx=x/hw;lp.setZ(i,-.22*nx*nx-.16*Math.sin(Math.PI*v)+.12*v*v*v);luv.push(x/(2*hw)+.5,v)}
 lg.setAttribute('uv',new T.Float32BufferAttribute(luv,2));lg.computeVertexNormals();
 const grp=new T.Group();grp.add(new T.Mesh(geo2,mat));grp.userData={base:new T.Vector3(pts[N/2][0],pts[N/2][1],0),len:2*hh,low:lg};return grp}
let fireTok=0;
async function reveal(){const pre=readCurrent().rule,tok=++fireTok,k0=kind;$('dim').style.opacity=1;note('Loading textures…');
 const[tx,stx0]=await Promise.all([texSet(pre.k,true),k0==='fruit'?texSet('root_woody',true):null]),stx=stx0||{map:null,nrm:null};
 if(tok!==fireTok||kind!==k0||!locked)return;                  // the person went back or switched tabs while it loaded
 const grp=k0==='leaf'?buildLeaf(pre,tx):k0==='fruit'?buildFruit(pre,tx,stx):buildRoot(pre,tx);
 if(group){sceneR.remove(group);group.traverse(o=>{if(o.geometry)o.geometry.dispose()})}group=grp;
 group.position.y=.15;sceneR.add(group);mode='reveal';t0=performance.now();$('dim').style.opacity=1;updateNote();if(!tx.map)note($('note').textContent+'\n(Its texture did not load this time.)')}
function unreveal(){fireTok++;if(mode==='reveal')sfx.back();mode='sculpt';locked=false;colorAt=null;$('dim').style.opacity=0;updateNote();dirty=true}
function enterColor(){mode='color';locked=true;sfx.rule(2);updateNote()}
