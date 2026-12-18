"use strict";
// 02_whole_plant.js — Scene · Assemble: the three kept parts put together as a whole plant in one of four forms (tree, rosette, vine, creeping).
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- the whole plant: the three kept parts put together in one of four forms ----------
const parts={},FORMS={1:'tree',2:'rosette',3:'twining vine',4:'creeping'};let plantForm=1,dens=.55,fsz=.45,plantDirty=false,lastPlantBuild=0,groundOn=true;
const STEM_GREEN=new T.Color(0x86a05e).convertSRGBToLinear();
const stemMat=new T.MeshToonMaterial({color:STEM_GREEN,gradientMap:TOON});watercolor(stemMat,new T.Vector3(.55,.62,.42));
const baseMat=new T.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOON});watercolor(baseMat,new T.Vector3(.55,.58,.42));
function rootColor(){const R=parts.root;if(!R)return new T.Color(0x9b7b58).convertSRGBToLinear();if(R.userData.avg)return R.userData.avg;   // the average colour of the root's own texture
 let c=new T.Color(0x9b7b58).convertSRGBToLinear();const m=R.children[0]&&R.children[0].material,img=m&&m.map&&m.map.image;
 if(img){try{const cv=document.createElement('canvas');cv.width=cv.height=16;const g2=cv.getContext('2d');g2.drawImage(img,0,0,16,16);const d=g2.getImageData(0,0,16,16).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}const n=d.length/4;c=new T.Color(r/n/255,gg/n/255,b/n/255).convertSRGBToLinear()}catch(e){}}
 return R.userData.avg=c}
const V=(x,y,z)=>new T.Vector3(x,y,z);
const cloneKids=G=>{const g=new T.Group();G.children.forEach(c=>g.add(c.clone()));return g};
function tube(grp,ctrl,r0,r1,n=30,fromCrown=false){const pts=ctrl.length>2?new T.CatmullRomCurve3(ctrl,false,'centripetal').getPoints(n):ctrl.map(p=>p.clone());
 let L=0;const arc=pts.map((p,i)=>i?(L+=p.distanceTo(pts[i-1])):0);
 const rc=fromCrown&&parts.root?parts.root.userData.r0*1.25/Math.max(parts.root.userData.h,.1):r0,J=.45;   // crown radius in the plant's units; J = length of the blend
 const rr=pts.map((_,i)=>{const lin=r0+(r1-r0)*i/(pts.length-1);return fromCrown?lin+(Math.max(rc,lin)-lin)*(1-ss(0,J,arc[i])):lin}),dd=pts.map((_,i)=>ss(.85,1,i/(pts.length-1))*.6),keep=pts.map(p=>p.clone());
 const blend=pts.map((_,i)=>fromCrown?ss(0,J,arc[i]):1);closeEnd(pts,rr,dd);blend.push(1);
 const geo=sweep(pts,rr,10,1/(2*Math.PI*Math.max(r0,.01)),dd);let mat=stemMat;
 if(fromCrown){const rc0=rootColor(),col=new Float32Array(geo.attributes.position.count*3),per=11;
  for(let i=0;i<pts.length;i++){const c=rc0.clone().lerp(STEM_GREEN,blend[i]);for(let j=0;j<per;j++){const k=(i*per+j)*3;col[k]=c.r;col[k+1]=c.g;col[k+2]=c.b}}
  geo.setAttribute('color',new T.BufferAttribute(col,3));mat=baseMat}
 const m=new T.Mesh(geo,mat);m.userData.own=true;grp.add(m);return keep}
// a leaf placed by its base, the direction it points and which way its upper face looks; all leaves of a plant are drawn in one batch
const LEAFLIST=[];
function leafM(pos,axis,up,size,roll=0){const L=parts.leaf;if(!L)return;const s=size/L.userData.len,Y=axis.clone().normalize();
 let Z=up.clone().addScaledVector(Y,-up.dot(Y));if(Z.lengthSq()<1e-6)Z=V(0,0,1).addScaledVector(Y,-Y.z);Z.normalize();if(roll)Z.applyAxisAngle(Y,roll);
 const X=new T.Vector3().crossVectors(Y,Z),b=L.userData.base;
 LEAFLIST.push(new T.Matrix4().makeTranslation(pos.x,pos.y,pos.z).multiply(new T.Matrix4().makeBasis(X,Y,Z)).multiply(new T.Matrix4().makeScale(s,s,s)).multiply(new T.Matrix4().makeTranslation(-b.x,-b.y,-b.z)))}
function fruitAt(grp,pos,size,spin){const F=parts.fruit;if(!F)return;const piv=new T.Object3D(),c=cloneKids(F),s=size/Math.max(F.userData.h,.1);
 piv.position.copy(pos);piv.rotation.y=spin;c.scale.setScalar(s);c.position.copy(F.userData.attach).multiplyScalar(-s);piv.add(c);grp.add(piv)}
function stalkTo(grp,from,az,len,drop=.12){const e=V(from.x+Math.cos(az)*len,from.y-drop,from.z+Math.sin(az)*len);    // a short drooping stalk for a fruit
 tube(grp,[from.clone(),V(from.x+Math.cos(az)*len*.55,from.y+.04,from.z+Math.sin(az)*len*.55),e],.016,.011,10);return e}
const dirAE=(az,el)=>V(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),UP=V(0,1,0);
function perp(d){const p1=new T.Vector3().crossVectors(d,Math.abs(d.y)<.9?UP:V(1,0,0)).normalize();return[p1,new T.Vector3().crossVectors(d,p1).normalize()]}
const away=(d,ang,spin)=>{const[p1,p2]=perp(d);return d.clone().multiplyScalar(Math.cos(ang)).add(p1.multiplyScalar(Math.cos(spin)*Math.sin(ang))).add(p2.multiplyScalar(Math.sin(spin)*Math.sin(ang))).normalize()};
// odd-pinnate compound leaf: a rachis with pairs of leaflets and one at the end (奇数羽状复叶)
function pinnate(g,pos,d,len,pairs,lf){const e=pos.clone().addScaledVector(d,len),rp=tube(g,[pos.clone(),pos.clone().addScaledVector(d,len*.5).add(V(0,.03,0)),e],.011,.005,10);
 const side=new T.Vector3().crossVectors(d,UP);if(side.lengthSq()<1e-6)side.set(1,0,0);side.normalize();const up=new T.Vector3().crossVectors(side,d).normalize();
 for(let k=0;k<pairs;k++){const t=.28+.6*k/Math.max(1,pairs-1),p=rp[Math.round(t*(rp.length-1))];for(const sg of[-1,1])leafM(p,side.clone().multiplyScalar(sg).addScaledVector(d,.6),up,lf,.15*sg)}
 leafM(rp[rp.length-1],d,up,lf*1.1)}
// palmately trifoliate leaf at the end of a petiole (掌状三出)
function trifoliate(pos,d,lf){const side=new T.Vector3().crossVectors(d,UP);if(side.lengthSq()<1e-6)side.set(1,0,0);side.normalize();const up=new T.Vector3().crossVectors(side,d).normalize();
 leafM(pos,d,up,lf*1.1);for(const sg of[-1,1])leafM(pos,d.clone().multiplyScalar(.45).addScaledVector(side,sg),up,lf*.88,.25*sg)}
function smallRoot(g,pos,h){const R=parts.root;if(!R)return;const c=cloneKids(R),s=h/Math.max(R.userData.h,.1);c.scale.setScalar(s);c.position.copy(pos).addScaledVector(R.userData.crown,-s);g.add(c)}
function buildPlant(){LEAFLIST.length=0;const g=new T.Group(),D=dens,FS=.22+.5*fsz,GA=2.39996,R=parts.root;let tilt=-.16;
 if(R){const c=cloneKids(R),s=1.25/Math.max(R.userData.h,.1);c.scale.setScalar(s);c.position.copy(R.userData.crown).multiplyScalar(-s);g.add(c);
  const main=c.children[0];if(main&&main.geometry.attributes.aDark){const geo=main.geometry.clone(),pa=geo.attributes.position,dk=geo.attributes.aDark,cy=R.userData.crown.y,span=.25*R.userData.h;   // where the stem carries on, the crown is not darkened
   for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y>cy-span)dk.setX(i,dk.getX(i)*ss(cy,cy-span,y))}dk.needsUpdate=true;main.geometry=geo;main.userData.own=true}}
 if(plantForm===1){            // TREE (乔木): an erect trunk that branches twice; alternate pinnate leaves on the twigs; fruit hanging in the crown
  const grow=(start,dir,len,r,depth,seed,first)=>{const end=start.clone().addScaledVector(dir,len),mid=start.clone().addScaledVector(dir,len*.5).add(V((hash(seed)-.5)*.1,0,(hash(seed+1)-.5)*.1));
   const pts=tube(g,[start.clone(),mid,end],r,r*.62,14,first);
   if(depth<2){const n=3;for(let i=0;i<n;i++)grow(end,away(dir,depth===0?.72:.6,seed*1.7+i*2*Math.PI/n),len*(depth===0?.78:.66),r*.6,depth+1,seed*3+i+1,false);return}
   const nc=2+Math.round(4*D);for(let k=0;k<nc;k++){const t=.25+.75*k/Math.max(1,nc-1),p=pts[Math.round(t*(pts.length-1))];pinnate(g,p,away(dir,1.05,k*GA+seed),.55,2+Math.round(2*D),.23)}
   if(hash(seed*5)>.25){const p=pts[Math.round(.45*(pts.length-1))],a=k0az(dir)+1.3;fruitAt(g,stalkTo(g,p,a,.1,.16),FS*.55,a)}};
  const k0az=d=>Math.atan2(d.z,d.x);grow(V(0,0,0),V(.02,1,0).normalize(),.85,.085,0,1,true)}
 else if(plantForm===2){       // ROSETTE (莲座状集生): leaves in three tiers at the crown, flat outside and upright inside; one tall flower stalk with a cluster of fruit
  const tiers=[[5+Math.round(5*D),-.04,.85,0],[4+Math.round(4*D),.38,.68,.5],[3+Math.round(3*D),.85,.46,.25]];
  tiers.forEach(([n,el,sz,off],ti)=>{for(let k=0;k<n;k++){const az=off+k*2*Math.PI/n,p=V(Math.cos(az)*.03*(3-ti),.02+ti*.03,Math.sin(az)*.03*(3-ti));leafM(p,dirAE(az,el),UP,sz,.15*(hash(k+ti*9)-.5))}});
  const st=tube(g,[V(0,0,0),V(.04,.8,0),V(-.02,1.5,.02),V(0,1.95,0)],.03,.016,30,true),top=st[st.length-1],m=5;
  for(let k=0;k<m;k++){const a=k*2*Math.PI/m+.3;fruitAt(g,stalkTo(g,top,a,.24,.2),FS*.75,a)}}
 else if(plantForm===3){       // TWINING VINE (缠绕藤本): the stem coils up a stake; two-ranked alternate trifoliate leaves on long petioles; tendrils; hanging fruit
  const ax=.075,H=2.35;const stake=new T.Mesh(new T.CylinderGeometry(.02,.024,H+.4,8),new T.MeshToonMaterial({color:new T.Color(0xb39d78).convertSRGBToLinear(),gradientMap:TOON}));
  stake.position.set(ax,(H+.4)/2-.15,0);stake.userData.own=true;g.add(stake);
  const ctrl=[];for(let i=0;i<=48;i++){const t=i/48,a=Math.PI+t*2*Math.PI*3.2;ctrl.push(V(ax+ax*Math.cos(a),t*H,ax*Math.sin(a)))}
  const st=tube(g,ctrl,.034,.014,120,true),n=4+Math.round(8*D);
  for(let k=0;k<n;k++){const t=.1+.86*k/Math.max(1,n-1),p=st[Math.round(t*(st.length-1))],sd=k%2?1:-1,o=V(sd,0,.25*(hash(k)-.5)).normalize();
   const e=p.clone().addScaledVector(o,.3).add(V(0,.1,0));tube(g,[p.clone(),p.clone().addScaledVector(o,.15).add(V(0,.09,0)),e],.011,.007,8);trifoliate(e,o.clone().add(V(0,.35,0)).normalize(),.36)}
  for(const t of[.3,.55,.78]){const p=st[Math.round(t*(st.length-1))],a=t*7;fruitAt(g,stalkTo(g,p,a,.18,.26),FS*.75,a)}
  for(const t of[.2,.45,.68,.97]){const p=st[Math.round(t*(st.length-1))],a=t*11,cur=[];
   for(let i=0;i<=14;i++){const u=i/14,rr=.12*(1-u*.8),b=a+u*5.5;cur.push(V(p.x+Math.cos(a)*.12*u+Math.cos(b)*rr*.5,p.y+.1*u+Math.sin(u*9)*.03,p.z+Math.sin(a)*.12*u+Math.sin(b)*rr*.5))}
   tube(g,cur,.008,.004,24)}}
 else{                         // CREEPING (匍匐茎): a low clump, runners along the ground, a plantlet and small roots at every node, fruit lying low
  tilt=.78;const nl=4+Math.round(4*D);
  for(let k=0;k<nl;k++){const az=k*GA,e=dirAE(az,1.0).multiplyScalar(.36).add(V(0,.02,0));tube(g,[V(0,.02,0),dirAE(az,1.25).multiplyScalar(.2),e],.014,.009,10);leafM(e,dirAE(az,.45),UP,.42,.2*(hash(k)-.5))}
  const m=D>.6?4:3;for(let j=0;j<m;j++){const az=j*2*Math.PI/m+.5,ctrl=[V(0,.02,0)];
   for(let k=1;k<=3;k++){const r=.62*k,w=.12*Math.sin(k*1.7+j);ctrl.push(V(Math.cos(az+w)*(r-.31),.09,Math.sin(az+w)*(r-.31)),V(Math.cos(az+w)*r,.02,Math.sin(az+w)*r))}
   tube(g,ctrl,.02,.011,60);
   for(let k=1;k<=3;k++){const nd=ctrl[2*k],nn=1+Math.round(2*D)+(k<3?1:0);smallRoot(g,nd,.32-.05*k);       // roots grow down from each node
    for(let q=0;q<nn;q++){const a2=az+q*2.2+k,e=nd.clone().add(dirAE(a2,1.15).multiplyScalar(.14));tube(g,[nd.clone(),e],.008,.006,4);leafM(e,dirAE(a2,.75),UP,.3-.03*k,.2*(hash(j*7+k*3+q)-.5))}}}
  for(let k=0;k<3;k++){const a=k*2.2+1.2;fruitAt(g,stalkTo(g,V(0,.05,0),a,.42,-.02),FS*.7,a)}}
 // all leaves in one batch
 const L=parts.leaf;let lbox=null;
 if(L&&LEAFLIST.length){const src=L.children[0],lgeo=L.userData.low||src.geometry,im=new T.InstancedMesh(lgeo,src.material,LEAFLIST.length);LEAFLIST.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;im.userData.inst=true;g.add(im);
  lgeo.computeBoundingBox();const bb=lgeo.boundingBox,cs=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])cs.push(V(x,y,z));
  lbox=new T.Box3();LEAFLIST.forEach(m=>cs.forEach(c=>lbox.expandByPoint(c.clone().applyMatrix4(m))))}
 const box=new T.Box3();g.children.forEach(o=>{if(!o.userData.inst)box.expandByObject(o)});if(lbox)box.union(lbox);
 const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),hz=Math.max(sz.x,sz.z),s=Math.min(3.25/sz.y,2.9/hz,3.45/Math.hypot(hz,sz.y));   // the last term keeps the corners inside the round opening
 g.scale.setScalar(s);g.position.copy(c).multiplyScalar(-s);const out=new T.Group();out.add(g);out.userData.tilt=tilt;return out}
function disposeOwn(G){G.traverse(o=>{if(o.userData&&o.userData.inst&&o.dispose)o.dispose();else if(o.userData&&o.userData.own&&o.geometry)o.geometry.dispose()})}
function rebuildPlant(){const keep=group?[group.rotation.x,group.rotation.y,group.position.y]:null;if(group){sceneR.remove(group);disposeOwn(group)}
 group=buildPlant();sceneR.add(group);plantDirty=false;lastPlantBuild=performance.now();updateNote()}
// all four forms side by side; the one chosen fills the well and cannot be changed afterwards
const CELLS=[[-.62,.6],[.62,.6],[-.62,-.68],[.62,-.68]];   // 1 top left, 2 top right, 3 bottom left, 4 bottom right
function enterChoose(){mode='choose';locked=true;dens=.55;fsz=.45;groundOn=false;fingerN=0;
 if(group){sceneR.remove(group);disposeOwn(group)}group=new T.Group();
 for(let n=1;n<=4;n++){plantForm=n;const p=buildPlant(),holder=new T.Group();holder.add(p);holder.position.set(CELLS[n-1][0],CELLS[n-1][1],0);holder.scale.setScalar(.37);holder.rotation.x=p.userData.tilt??-.16;holder.userData.n=n;group.add(holder)}
 sceneR.add(group);t0=performance.now();$('dim').style.opacity=1;sfx.fire();updateNote()}
function setForm(n){if(mode!=='choose'||!FORMS[n])return;plantForm=n;mode='assemble';rebuildPlant();t0=performance.now();sfx.fire();sfx.rule(n);updateNote()}
