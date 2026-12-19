/* The four judges as live 3D figures on the judges' page: watercolour clay with an ink outline, soft as jelly.
   Each judge's drawing (jury/sprites/*.png) stays in the page as a placeholder and keeps the layout; once its figure
   is built, a canvas laid over the same box takes over and the drawing is hidden. Click a judge: it bounces.
   The figures (jury/judges3d/*_mesh.js, ~4 MB each) load only when the judges' page is first opened.
   Nothing else in the jury layer changes: this file only finds the judge buttons and draws into them. */
(function(){
if(!window.THREE)return;const T=THREE;
const BASE='jury/judges3d/';
const FIG={India:'marigold',Europe:'gourd',China:'lotus',NorthAmerica:'stump'};
window.__EDITS=window.__EDITS||{"lotus":{"hatFrontTop":{"t":[-0.0055820405193451605,-0.005310413033998207,0.04143418600045987],"r":[4,0,4],"s":1,"p":[0.003885379429919687,1.656131030673928,0.01918759436213055]},"hatFrontUnder":{"t":[-0.0055820405193451605,-0.005310413033998207,0.04143418600045987],"r":[4,0,4],"s":1,"p":[0.003885379429919687,1.656131030673928,0.01918759436213055]},"hatBackTop":{"t":[-0.005976564633037973,-0.30887396160876224,-0.2629695532132159],"r":[-115,-63,-42],"s":0.58,"p":[-0.001821293791617172,1.6669348915929305,-0.18669496663162993]},"hatBackUnder":{"t":[-0.005976564633037973,-0.30887396160876224,-0.2629695532132159],"r":[-115,-63,-42],"s":0.58,"p":[-0.001821293791617172,1.6669348915929305,-0.18669496663162993]},"budL":{"t":[-0.1318572554291258,0.10636160879504353,0.20462157784409385],"r":[-4,-1,-22],"s":1.64,"p":[-0.5037048951114419,1.087526154510051,-0.09925558950738138]},"budR":{"t":[0.13949730400451255,-0.004234422401986793,0.08391452862339968],"r":[26,-4,16],"s":1.41,"p":[0.4682419925605055,1.2982209645474183,-0.07529112949858856]},"goji0":{"t":[-0.02063330274427455,-0.031803182525235396,0.0033814177445809224],"r":[0,0,0],"s":1},"goji1":{"t":[-0.02063330274427455,-0.031803182525235396,0.0033814177445809224],"r":[0,0,0],"s":1},"goji2":{"t":[-0.02063330274427455,-0.031803182525235396,0.0033814177445809224],"r":[0,0,0],"s":1},"petal0":{"t":[0.0028753586356170258,-0.011375808943433818,0.0017592539017139974],"r":[0,0,0],"s":1},"petal1":{"t":[0.0028753586356170258,-0.011375808943433818,0.0017592539017139974],"r":[0,0,0],"s":1},"petal2":{"t":[0.0028753586356170258,-0.011375808943433818,0.0017592539017139974],"r":[0,0,0],"s":1},"petal3":{"t":[0.0028753586356170258,-0.011375808943433818,0.0017592539017139974],"r":[0,0,0],"s":1},"charm_slips":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_cord":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_string":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_cup0":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_cup1":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_cup2":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"charm_cup3":{"t":[0.027977539137544527,0.264659980099748,0.12429558375732463],"r":[-72,25,0],"s":1,"p":[0.3252624325189697,0.29401562410669446,0.5613420254275392]},"sashTail":{"t":[0.004091620277188457,0.18368875459079403,0.07913971098637801],"r":[-133,46,16],"s":1,"p":[0.4656162921677936,0.4619792798026041,0.4858306368643587]},"body":{"t":[-0.006972869318377428,0.0355990705483753,-0.004203851334070335],"r":[0,0,0],"s":0.98,"p":[0,0.7378240265333278,0.019633216979479215]},"sash":{"t":[-0.001044051453840289,0.03398167955218245,-0.005150467519876356],"r":[0,0,0],"s":1},"knot":{"t":[0.004008453515857824,0.03357262578849518,-0.006555002940719534],"r":[0,0,0],"s":1}},"stump":{"twig0":{"t":[3.3306690738754696e-16,0.00831929550924082,-0.0012865681163343745],"r":[0,0,0],"s":1},"twig1":{"t":[3.3306690738754696e-16,0.00831929550924082,-0.0012865681163343745],"r":[0,0,0],"s":1},"twig2":{"t":[3.3306690738754696e-16,0.00831929550924082,-0.0012865681163343745],"r":[0,0,0],"s":1},"twig3":{"t":[3.3306690738754696e-16,0.00831929550924082,-0.0012865681163343745],"r":[0,0,0],"s":1},"twig4":{"t":[3.3306690738754696e-16,0.00831929550924082,-0.0012865681163343745],"r":[0,0,0],"s":1},"creature":{"t":[-0.029298661050530285,0.04458790155268666,-0.004060656424884956],"r":[0,0,0],"s":1},"sproutLeaf0":{"t":[0.03500334505487013,0.11964677874739538,-0.020913065154897673],"r":[0,0,0],"s":1},"sproutLeaf1":{"t":[0.03500334505487013,0.11964677874739538,-0.020913065154897673],"r":[0,0,0],"s":1},"sproutLeaf2":{"t":[0.03500334505487013,0.11964677874739538,-0.020913065154897673],"r":[0,0,0],"s":1},"handL":{"t":[0.0440702820324394,0.002843417034822604,-0.001058776561643271],"r":[0,0,0],"s":1},"handR":{"t":[0.02840870005108992,0.007647024421899906,-0.0011428549878899075],"r":[0,0,0],"s":1},"sproutStem":{"t":[0.023718866802972305,0.10408996074639654,-0.016349728786107506],"r":[0,0,0],"s":1}},"marigold":{"armL":{"t":[0.1030892306024705,0.016097863610558538,0.0012216888509353208],"r":[0,0,0],"s":1},"armR":{"t":[-0.002751960947951493,0.008165707116296383,-0.0012628158732290728],"r":[0,0,0],"s":1}},"gourd":{"berry0":{"t":[-0.0067898160907921,-0.04596801934035555,-0.004872347248016218],"r":[0,0,0],"s":1},"berry1":{"t":[-0.0067898160907921,-0.04596801934035555,-0.004872347248016218],"r":[0,0,0],"s":1},"book0":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"book1":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"book2":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"book3":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"book4":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"book5":{"t":[-0.023958717081139835,0.030448830828295192,0.08176625579511265],"r":[-22,-27,-46],"s":0.83,"p":[0.16503174719400704,0.5999999977648258,0.5283151939511299]},"flower":{"t":[0.0661934184767694,-0.0027704976683580185,0.07660444198567481],"r":[0,0,0],"s":1},"knot":{"t":[0.006572172121709741,-0.006047489217820501,0.013296729893558346],"r":[0,0,0],"s":1},"leaf0":{"t":[-0.05690632778656568,-0.14064354864646678,-0.042813155801850855],"r":[6,0,0],"s":1,"p":[-0.5084925683406301,1.4988015900628688,-0.7162487417555008]},"leaf1":{"t":[-0.05690632778656568,-0.14064354864646678,-0.042813155801850855],"r":[6,0,0],"s":1,"p":[-0.5084925683406301,1.4988015900628688,-0.7162487417555008]},"leafStalk0":{"t":[-0.015252628441652955,-0.13577428115575807,-0.056109033017529286],"r":[21,0,0],"s":1,"p":[-0.2432958084676001,1.1752001719342338,-0.34525139538778205]},"leafStalk1":{"t":[-0.015252628441652955,-0.13577428115575807,-0.056109033017529286],"r":[21,0,0],"s":1,"p":[-0.2432958084676001,1.1752001719342338,-0.34525139538778205]},"cape":{"t":[0.00019430160809186248,-0.018490812581617666,0.0028529710615450288],"r":[0,0,0],"s":1}}};

function makeJudge(canvas,KEY){
let group=null;
const MGR=new T.LoadingManager();let texFail=0,readyRes;const READY=new Promise(r=>readyRes=r);MGR.onLoad=()=>readyRes(!texFail);MGR.onError=()=>{texFail++};

// ---------- Leaf Me Alone: the judges as soft watercolour clay figures ----------
// Each figure is built from simple solids (lathes, petals, ribbons, tubes), painted with watercolour washes made on the spot,
// drawn with the page's ink outline, and made of jelly: it floats, squashes, wobbles and lags behind when turned or poked.
const VIEW={yaw:0,base:0,drag:null,t:0,hold:false};
const CV=(x,y,z)=>new T.Vector3(x,y,z);
// ---- noise ----
function h2(x,y,s){const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n)}
function vn2(x,y,s){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
 const a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
function fbm2(x,y,s,o=4){let v=0,a=.5,f=1;for(let k=0;k<o;k++){v+=a*vn2(x*f,y*f,s+k*17);f*=2.03;a*=.5}return v/(1-Math.pow(.5,o))}
const sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function gradAt(st,v){if(v<=st[0][0])return st[0][1];for(let i=1;i<st.length;i++)if(v<=st[i][0]){const t=(v-st[i-1][0])/(st[i][0]-st[i-1][0]);return mixc(st[i-1][1],st[i][1],sst(0,1,t))}return st[st.length-1][1]}
// ---- watercolour painter: a wash that pools, granulates and separates, on a canvas mapped by uv (u around, v up) ----
// o: grad [[v,[r,g,b]],…] · alt [r,g,b] second pigment and altK · blot · gran · fu,fv noise scale · ribs {n,k} · veins {n,col,w,v0} · edge pooling · draw(ctx,w,h)
function paint(w,h,o){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d'),im=cx.createImageData(w,h),d=im.data,s=o.seed||1,fu=o.fu||6,fv=o.fv||6;
 for(let y=0;y<h;y++){const v=1-y/(h-1),base=gradAt(o.grad,v);
  for(let x=0;x<w;x++){const u=x/(w-1);
   const N=(uu,vv,ss,oc)=>fbm2(uu,vv,ss,oc),n=N(u*fu,v*fv,s,4)*(1-u)+N((u-1)*fu,v*fv,s,4)*u,n2=N(u*fu*.5+3,v*fv*.5,s+9,3)*(1-u)+N((u-1)*fu*.5+3,v*fv*.5,s+9,3)*u;
   let c=base;if(o.alt)c=mixc(c,o.alt,(o.altK??.35)*sst(.45,.8,n2));
   let k=1+(o.blot??.16)*(n-.5)*2;                                         // uneven wash
   k*=1-(o.gran??.05)*h2(x,y,s);                                            // granulation in the paper's tooth
   if(o.edge)k*=1-o.edge*(sst(.1,0,v)+sst(.9,1,v));                          // pigment pools at the ends
   if(o.ribs){const g=Math.cos(2*Math.PI*u*o.ribs.n+(o.ribs.ph||0));k*=1-(o.ribs.k??.25)*Math.pow(Math.max(0,-g),5)+(o.ribs.hi??.06)*Math.pow(Math.max(0,g),3)}
   if(o.veins&&v>(o.veins.v0??.06)){const V=o.veins,q=u*V.n+.04*Math.sin(v*9+u*20),f=Math.abs(q-Math.round(q)),wv=(V.w??.035)*(1-.6*v),ln=Math.exp(-(f*f)/(wv*wv));c=mixc(c,V.col,ln*(V.k??.6)*sst(V.v0??.06,(V.v0??.06)+.08,v))}
   const L=(c[0]+c[1]+c[2])/3,SAT=o.sat??1.22,VAL=o.val??.97,i=(y*w+x)*4;d[i]=Math.max(0,Math.min(255,(L+(c[0]-L)*SAT)*k*VAL));d[i+1]=Math.max(0,Math.min(255,(L+(c[1]-L)*SAT)*k*VAL));d[i+2]=Math.max(0,Math.min(255,(L+(c[2]-L)*SAT)*k*VAL));d[i+3]=255}}   // pigment, a little richer than the drawing so it survives the light
 cx.putImageData(im,0,0);if(o.draw)o.draw(cx,w,h);
 const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.wrapS=T.RepeatWrapping;t.anisotropy=4;t.userData={cv};return t}
// brush helpers: strokes with a slightly uneven, watery edge
function stroke(cx,pts,wd,col,al=.9){cx.save();cx.lineCap=cx.lineJoin='round';cx.strokeStyle=col;cx.globalAlpha=al;cx.lineWidth=wd;cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();
 cx.globalAlpha=al*.35;cx.lineWidth=wd*1.5;cx.stroke();cx.restore()}
function blob(cx,x,y,rx,ry,col,al=.85,rot=0){cx.save();cx.globalAlpha=al;cx.fillStyle=col;cx.beginPath();cx.ellipse(x,y,rx,ry,rot,0,2*Math.PI);cx.fill();cx.restore()}
function blush(cx,x,y,rx,ry,col,al=.55){cx.save();const g=cx.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=al;cx.fillStyle=g;cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,2*Math.PI);cx.fill();cx.restore()}
// ---- material: the page's toon steps + watercolour pooling (needs aDark and uv on the geometry) ----
function wmat(tex,tint=[.8,.74,.7],o={}){const m=new T.MeshToonMaterial({color:o.color??0xffffff,map:tex||null,gradientMap:TOON,side:o.side??T.FrontSide,transparent:o.op!=null,opacity:o.op??1,depthWrite:o.op==null});watercolor(m,new T.Vector3(...tint));return m}
function setDark(geo,f){const p=geo.attributes.position,uv=geo.attributes.uv,a=new Float32Array(p.count);const v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);a[i]=Math.max(0,Math.min(1,f(v,uv?uv.getX(i):0,uv?uv.getY(i):0)))}geo.setAttribute('aDark',new T.BufferAttribute(a,1));return geo}
const darkNoise=(k=.35,s=1,f=3)=>(p)=>k*fbm2(p.x*f+p.z*f*.7+s,p.y*f+s*2,s,3);
// ---- solids ----
function resample(prof,n){const L=[0];for(let i=1;i<prof.length;i++)L.push(L[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]));const tot=L[L.length-1],out=[];
 for(let k=0;k<n;k++){const s=tot*k/(n-1);let i=1;while(i<L.length-1&&L[i]<s)i++;const t=(s-L[i-1])/((L[i]-L[i-1])||1);out.push([prof[i-1][0]+(prof[i][0]-prof[i-1][0])*t,prof[i-1][1]+(prof[i][1]-prof[i-1][1])*t])}return{pts:out,len:tot}}
// lathe round the y axis; u = 0.5 faces +z (the front); o.mod(r,a,t,y) reshapes the radius at angle a (0 = front) and profile fraction t
function lathe(prof,o={}){const n=o.n||60,seg=o.seg||72,R=resample(prof,n),P=R.pts.map(p=>new T.Vector2(Math.max(1e-4,p[0]),p[1]));
 const g=new T.LatheGeometry(P,seg,Math.PI,2*Math.PI),pos=g.attributes.position,uv=g.attributes.uv,sx=o.sx??1,sz=o.sz??1;
 for(let i=0;i<pos.count;i++){const u=uv.getX(i),t=uv.getY(i),a=(u-.5)*2*Math.PI;let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(x,z);
  if(o.mod)r=o.mod(r,a,t,y);pos.setXYZ(i,Math.sin(a)*r*sx,y,Math.cos(a)*r*sz)}
 g.computeVertexNormals();setDark(g,o.dark||((p,u,t)=>(o.pool??.55)*(sst(.12,0,t)+sst(.88,1,t))+darkNoise(.3,o.seed||1)(p)));
 g.userData.prof=R;return g}
// where a point of a lathe's surface sits in its texture: a = angle from the front, y = height (on the rising part of the profile)
function uvAt(g,a,y){const R=g.userData.prof,P=R.pts;let best=0,bd=1e9;for(let i=0;i<P.length;i++){const d=Math.abs(P[i][1]-y)-(P[i][0]*.0001);if(d<bd){bd=d;best=i}}
 return{u:.5+a/(2*Math.PI),v:best/(P.length-1),r:P[best][0],len:R.len}}
// paint features on a lathe texture: f(cx,map) where map(a,y)→[px,py] and sc(y)→[px per unit across, px per unit up]
function onLathe(g,w,h){return{map:(a,y)=>{const q=uvAt(g,a,y);return[q.u*w,(1-q.v)*h]},sc:y=>{const q=uvAt(g,0,y);return[w/(2*Math.PI*Math.max(q.r,.02)),h/q.len]}}}
// parametric surface (u,v in 0..1) → geometry with uv
function shell(fn,nu=24,nv=24,dark){const pos=[],uv=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=fn(u,v);pos.push(p[0],p[1],p[2]);uv.push(u,v)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 setDark(g,dark||((p,u,v)=>.5*sst(.85,1,v)+darkNoise(.3,3)(p)));return g}
// a petal or leaf blade: length L along +y, width W, cupped across (cup), curled along (curl), pointed (tip 0..1, 0 = round)
function blade(L,W,o={}){const tip=o.tip??.6,cup=o.cup??.25,curl=o.curl??0,tw=o.twist??0,wv=o.wave??0;
 return shell((u,v)=>{const s=(u-.5)*2,wd=W*.5*Math.pow(Math.sin(Math.PI*Math.min(1,v*(o.wide??1.0))),.75)*Math.pow(1-v,tip*.6)*(o.base!=null?(o.base+(1-o.base)*sst(0,.35,v)):1),
  wd2=o.lobes?wd*(1-o.lobes.k*Math.pow(Math.abs(Math.cos(v*Math.PI*o.lobes.n)),2)*sst(.05,.25,v)):wd,x=s*wd2,y=v*L,z=cup*(s*s)*wd2+curl*v*v*L+wv*Math.sin(v*14+s*3)*wd2*.15,ca=Math.cos(tw*v),sa=Math.sin(tw*v);return[x*ca-z*sa,y,x*sa+z*ca]},o.nu||18,o.nv||26,o.dark)}
function tubeG(pts,r,o={}){const c=new T.CatmullRomCurve3(pts.map(p=>CV(...p))),g=new T.TubeGeometry(c,o.n||Math.max(8,pts.length*8),r,o.rs||10,false);
 if(o.taper){const p=g.attributes.position,uv=g.attributes.uv,nn=o.n||Math.max(8,pts.length*8);for(let i=0;i<p.count;i++){const t=uv.getX(i),q=c.getPointAt(Math.min(1,t)),f=1-o.taper*t;const v=CV(p.getX(i),p.getY(i),p.getZ(i)).sub(q).multiplyScalar(f).add(q);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals()}
 setDark(g,(p,u,v)=>.25+darkNoise(.3,5)(p));return g}
function ball(r,o={}){const g=new T.SphereGeometry(r,o.ws||28,o.hs||20);if(o.s)g.scale(...o.s);setDark(g,o.dark||((p)=>.35*sst(.2*r,-r,p.y)+darkNoise(.25,7,6/r)(p)));return g}
function rbox(w,h,d,r=.03){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r*.6),bevelEnabled:true,bevelSize:r*.6,bevelThickness:r*.6,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*r*.6)/2);
 const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)/w+.5),(p.getY(i)/h+.5));setDark(g,(q)=>.3*sst(d*.2,d*.5,Math.abs(q.z))+darkNoise(.25,11)(q));return g}
// a five-petal (or n-petal) flower facing +z, radius R
function flowerG(R,n=5,o={}){const pos=[],uv=[],idx=[],M=n*24,rings=8;pos.push(0,0,R*.06);uv.push(.5,.5);
 for(let j=1;j<=rings;j++)for(let i=0;i<M;i++){const a=i/M*2*Math.PI,lob=Math.pow(Math.abs(Math.cos(a*n/2)),o.round??.6),rr=R*(j/rings)*(.35+.65*lob),z=R*(o.cup??.12)*Math.pow(j/rings,2);pos.push(Math.cos(a)*rr,Math.sin(a)*rr,z);uv.push(.5+.5*Math.cos(a)*j/rings,.5+.5*Math.sin(a)*j/rings)}
 for(let i=0;i<M;i++)idx.push(0,1+i,1+(i+1)%M);for(let j=1;j<rings;j++)for(let i=0;i<M;i++){const a=1+(j-1)*M+i,b=1+(j-1)*M+(i+1)%M,c=a+M,d=b+M;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 setDark(g,(p)=>{const r=Math.hypot(p.x,p.y)/R;return .55*sst(.55,1,r)+darkNoise(.2,13,8/R)(p)});return g}
// placing
function put(par,geo,mat,p=[0,0,0],r=[0,0,0],s=1){const m=new T.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...r);if(Array.isArray(s))m.scale.set(...s);else m.scale.setScalar(s);m.userData.own=true;par.add(m);return m}
function grp(par,p=[0,0,0],r=[0,0,0],s=1){const g=new T.Group();g.position.set(...p);g.rotation.set(...r);g.scale.setScalar(s);par.add(g);return g}
// simple washes
const wash=(c1,c2,o={})=>paint(o.w||256,o.h||256,{grad:[[0,c2||c1],[1,c1]],blot:o.blot??.14,alt:o.alt,altK:o.altK,seed:o.seed||Math.random()*50|0,fu:o.fu,fv:o.fv,edge:o.edge,ribs:o.ribs,veins:o.veins,draw:o.draw});

// ---------- jelly: every vertex follows a soft body that squashes, wobbles and twists, anchored to nothing ----------
const J={s:0,vs:0,tw:0,vtw:0,lx:0,vlx:0,w:0,cyc:null,lastYaw:null,yawV:0,meshes:[],H:1,y0:0,orbit:[],rig:[],on:true,amp:1,cx:0,vcx:0,cz:0,vcz:0,liftY:0};
function jellyPrep(g){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert();J.meshes=[];J.orbit=[];J.rig=[];const box=new T.Box3();
 g.traverse(o=>{if(o.userData.orbit){J.orbit.push(o);return}if(o.userData.rig){o.frustumCulled=false;o.userData.rig.st={a:0,va:0,b:0,vb:0};J.rig.push(o);return}if(!o.isMesh||o.userData.nojelly)return;let skip=false;for(let q=o.parent;q&&q!==g;q=q.parent)if(q.userData.orbit)skip=true;if(skip)return;
  const rel=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),ir=rel.clone().invert(),p=o.geometry.attributes.position,base=new Float32Array(p.count*3),v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(rel);base[3*i]=v.x;base[3*i+1]=v.y;base[3*i+2]=v.z;box.expandByPoint(v)}
  o.frustumCulled=false;J.meshes.push({o,base,e:ir.elements,p,soft:o.geometry.attributes.aSoft?o.geometry.attributes.aSoft.array:null,hang:o.geometry.attributes.aHang?o.geometry.attributes.aHang.array:null,lift:o.userData.lift||0})});
 J.y0=box.min.y;J.H=Math.max(.1,box.max.y-box.min.y);J.s=J.vs=J.tw=J.vtw=J.lx=J.vlx=0;J.w=.8;J.cyc=null}
function jellyApply(t){const s=J.on?J.s:0,tw=J.on?J.tw:0,lx=J.on?J.lx:0,w=J.on?J.w:0,y0=J.y0,H=J.H,piv=y0+H*.4,sy=1+s,sx=1/Math.sqrt(Math.max(.5,1+s));
 for(const m of J.meshes){const b=m.base,e=m.e,a=m.p.array;for(let i=0;i<b.length;i+=3){let x=b[i],y=b[i+1],z=b[i+2];const h=Math.min(1,Math.max(0,(y-y0)/H)),mid=Math.sin(Math.PI*h);
  const kx=1+(sx-1)*(.55+.9*mid),rp=1+w*.05*Math.sin(h*9.5-t*14)*(.3+mid);y=piv+(y-piv)*sy;x*=kx*rp;z*=kx*rp;
  const an=tw*h*h,ca=Math.cos(an),sa=Math.sin(an),nx=x*ca+z*sa;z=-x*sa+z*ca;x=nx+lx*h*h*H;
  if(m.soft){const k=m.soft[i/3];x=b[i]+(x-b[i])*k;y=b[i+1]+(y-b[i+1])*k;z=b[i+2]+(z-b[i+2])*k}   // rigid parts (the stump's wood) keep their shape
  if(m.hang){const k=m.hang[i/3];x+=J.cx*k;z+=J.cz*k;y-=.3*Math.abs(J.cx+J.cz)*k}                         // cloth swings a little from where it hangs
  if(m.lift)y+=J.liftY*m.lift;                                                                      // a body that bobs in and out of its stump
  a[i]=e[0]*x+e[4]*y+e[8]*z+e[12];a[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];a[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}m.p.needsUpdate=true}}
// where the jelly carries one point (in the figure's frame): parts that keep their own shape ride along with it
function defP(x,y,z){const s=J.on?J.s:0,tw=J.on?J.tw:0,lx=J.on?J.lx:0,y0=J.y0,H=J.H,piv=y0+H*.4,sy=1+s,sx=1/Math.sqrt(Math.max(.5,1+s));
 const h=Math.min(1,Math.max(0,(y-y0)/H)),mid=Math.sin(Math.PI*h),kx=1+(sx-1)*(.55+.9*mid);y=piv+(y-piv)*sy;x*=kx;z*=kx;
 const an=tw*h*h,ca=Math.cos(an),sa=Math.sin(an),nx=x*ca+z*sa;z=-x*sa+z*ca;x=nx+lx*h*h*H;return[x,y,z,an]}
const _q=new T.Quaternion(),_q2=new T.Quaternion(),_v=new T.Vector3(),_ax=new T.Vector3(),_Y=new T.Vector3(0,1,0);
function rigApply(t,dt,acc){for(const o of J.rig){const u=o.userData.rig,a=u.anchor;let[x,y,z,an]=defP(a[0],a[1],a[2]);y+=J.liftY*(u.lift||0);
  _q.setFromAxisAngle(_Y,an);
  if(u.kind==='float'){y+=(u.fa||.012)*Math.sin(t*1.25+u.ph*2.3)}   // drifting gently on its own
  if(u.kind==='jiggle'){const j=u.jig||.01;x+=j*(Math.sin(t*19+u.ph)*.6+Math.sin(t*31+u.ph*2)*.4);y+=j*.6*Math.sin(t*23+u.ph*3)}   // a nervous little tremble
  if(u.kind==='sway'){const st=u.st,on=J.on?1:0,ph=u.ph||0,sf=u.stiff||1,am=u.amp??1;
   // leaves: a springy flop about their own stalk, driven by the squash, the float and the turn, so they swing after the body moves
   const tA=am*(on*(-3.2*J.s+.55*acc)+.05*Math.sin(t*1.3+ph)),tB=am*(on*(-7*J.lx+2.2*J.tw)+.04*Math.sin(t*.9+ph*1.7)+(u.wind||0)*Math.sin(t*1.7+ph));
   st.va+=(70*sf*(tA-st.a)-3.2*Math.sqrt(sf)*st.va)*dt;st.a+=st.va*dt;st.vb+=(55*sf*(tB-st.b)-3*Math.sqrt(sf)*st.vb)*dt;st.b+=st.vb*dt;
   st.a=Math.max(-.6,Math.min(.6,st.a));st.b=Math.max(-.5,Math.min(.5,st.b));
   _ax.set(...u.side);_q2.setFromAxisAngle(_ax,st.a);_q.multiply(_q2);_q2.setFromAxisAngle(_Y,st.b);_q.premultiply(_q2)}
  o.quaternion.copy(_q);_v.set(a[0],a[1],a[2]).applyQuaternion(_q);o.position.set(x-_v.x,y-_v.y,z-_v.z)}}
function poke(k=1){k*=J.amp;J.vs-=2.6*k;J.w+=1.1*k;J.vtw+=(Math.random()-.5)*3*k;J.vlx+=(Math.random()-.5)*.8*k}
const __charTick=(t,dt)=>{if(!group)return;if(J.editing){group.rotation.y=VIEW.yaw;group.rotation.x=group.userData.tilt??-.04;group.position.y=.02;return}   // edit mode: everything holds still
const yaw=VIEW.yaw;if(J.lastYaw==null)J.lastYaw=yaw;const yv=(yaw-J.lastYaw)/Math.max(dt,1e-3);J.lastYaw=yaw;const ya=(yv-J.yawV)/Math.max(dt,1e-3);J.yawV=yv;
 group.rotation.y=yaw;group.rotation.x=group.userData.tilt??-.04;const om=2*Math.PI/2.6,A=.06,ph=t*om;group.position.y=.02+A*Math.sin(ph);
 const acc=-A*om*om*Math.sin(ph),amp=J.amp;
 J.vs+=(130*(-acc*.035*amp-J.s)-3.8*J.vs)*dt;J.s+=J.vs*dt;                                         // squash and stretch, ringing like jelly
 const cyc=Math.floor((ph-Math.PI*1.5)/(2*Math.PI));if(J.cyc!==null&&cyc!==J.cyc){J.vs-=1.1*amp;J.w+=.45*amp}J.cyc=cyc;   // a soft boing at the bottom of each float
 J.vtw+=(-100*J.tw-3.5*J.vtw-ya*.005)*dt;J.tw+=J.vtw*dt;                                          // the top lags when turned
 J.vlx+=(-95*J.lx-5*J.vlx+.25*Math.sin(t*.9)*amp)*dt;J.lx+=J.vlx*dt;                            // and sways a little
 J.vcx+=(32*((-1.6*J.lx-.012*yv)-J.cx)-2.6*J.vcx)*dt;J.cx+=J.vcx*dt;J.vcz+=(28*((.012*Math.sin(t*1.1)+.004*acc)-J.cz)-2.4*J.vcz)*dt;J.cz+=J.vcz*dt;   // the cloth's own slow swing
 J.liftY=.55*J.s*J.H*.2+(J.floatA??.018)*Math.sin(t*(J.floatF??1.7));
 J.s=Math.max(-.35,Math.min(.35,J.s));J.w*=Math.exp(-1.6*dt);jellyApply(t);rigApply(t,dt,acc);
 J.orbit.forEach((o,i)=>{const u=o.userData.orbit;o.position.set(u.x+Math.sin(t*u.f+u.p)*u.ax,u.y+Math.sin(t*u.f*1.3+u.p)*u.ay,u.z);o.rotation.z=u.rz+.3*Math.sin(t*u.f+u.p)*(u.bill?.4:1);if(u.bill)o.rotation.y=-VIEW.yaw})}

// radius of a lathe at height y (rising part of its profile)
function radAt(g,y){const P=g.userData.prof.pts;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const t=(y-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t}}return P[Math.floor(P.length/2)][0]}

const BUILD={};
// ---------- the figures carved from their three drawn views, with the drawings projected back onto them ----------
const DRAWN_INFO={lotus:'Lotus · lotus-leaf hat, petal ears, a seed pod held to the chest, a mint sash with a bamboo charm, petal feet',
 stump:'Stump · a soft round creature peeking out of a hard tree stump, berry twig, basket and satchel',
 marigold:'Marigold · a soft body with folded arms and little feet, four swinging leaves, a garland of drawn marigolds, a cream drape',
 gourd:'Gourd · a ribbed gourd with a flower cap, leaf wings, a cape, a flask and a book'};
const TL=new T.TextureLoader(MGR);
const TEXC={};function texL(f){if(!TEXC[f]){const t=TL.load((window.JTEX&&JTEX[f])||BASE+f);t.__f=f;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4;TEXC[f]=t}return TEXC[f]}
function projMat(k,M,pre,side){const tex=v=>texL(`${pre||k+'_tex'}_${v}.jpg`);
 return new T.ShaderMaterial({side:side||T.FrontSide,uniforms:{hl:{value:0},tF:{value:tex('front')},tS:{value:tex('side')},tB:{value:tex('back')},
   pF:{value:new T.Vector4(...M.pF)},pS:{value:new T.Vector4(...M.pS)},pB:{value:new T.Vector4(...M.pB)},uL:{value:new T.Vector3(.35,.7,.62).normalize()}},
  vertexShader:`attribute vec3 aRest;attribute vec4 aVis;varying vec3 vR;varying vec3 vN;varying vec4 vV;varying vec3 vWN;varying vec3 vView;
void main(){vR=aRest;vN=normal;vV=aVis;vec4 mv=modelViewMatrix*vec4(position,1.);vView=-mv.xyz;vWN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float hl;uniform sampler2D tF,tS,tB;uniform vec4 pF,pS,pB;uniform vec3 uL;varying vec3 vR;varying vec3 vN;varying vec4 vV;varying vec3 vWN;varying vec3 vView;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(vN);
 vec2 uF=vec2(vR.x*pF.x+pF.y,vR.y*pF.z+pF.w),uS=vec2(vR.z*pS.x+pS.y,vR.y*pS.z+pS.w),uB=vec2(-vR.x*pB.x+pB.y,vR.y*pB.z+pB.w);
 float fF=max(n.z,0.),fL=max(-n.x,0.),fB=max(-n.z,0.),fR=max(n.x,0.);
 const float K=22.;float m=max(max(fF,fB),max(fL,fR));   // the drawing that faces this bit of surface most squarely wins, with only a narrow blend
 float wF=(vV.x+.02)*exp(K*(fF-m)),wL=(vV.y+.02)*.8*exp(K*(fL-m)),wB=(vV.z+.02)*exp(K*(fB-m)),wR=(vV.w+.02)*.55*exp(K*(fR-m));float s=wF+wL+wB+wR;
 vec3 c=(texture2D(tF,uF).rgb*wF+texture2D(tS,uS).rgb*(wL+wR)+texture2D(tB,uB).rgb*wB)/s;
 vec3 N=normalize(vWN);float lam=max(dot(N,uL),0.),rim=pow(1.-abs(dot(N,normalize(vView))),2.2);
 float wn=.6*wv(gl_FragCoord.xy*.035)+.4*wv(gl_FragCoord.xy*.11);
 c*=(.88+.14*lam)*(1.-.22*rim*(.7+.6*wn));                    // a little light, and pigment pooling towards the edges
 c=mix(c,vec3(1.,.6,.22),hl*.4);gl_FragColor=vec4(c,1.);}`})}
// parts painted from one picture by their own uv (the drawn leaf, the drawn flowers)
function uvMat(f,double,op){return new T.ShaderMaterial({side:double?T.DoubleSide:T.FrontSide,transparent:op!=null&&op<1,depthWrite:!(op!=null&&op<1),polygonOffset:op!=null&&op<0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{hl:{value:0},map:{value:texL(f)},op:{value:op??1},uL:{value:new T.Vector3(.35,.7,.62).normalize()}},
 vertexShader:`varying vec2 vUv;varying vec3 vWN;varying vec3 vView;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vView=-mv.xyz;vWN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform float hl;uniform sampler2D map;uniform vec3 uL;uniform float op;varying vec2 vUv;varying vec3 vWN;varying vec3 vView;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
void main(){vec4 tx=texture2D(map,vUv);vec3 c=tx.rgb;vec3 N=normalize(vWN);if(!gl_FrontFacing)N=-N;float lam=abs(dot(N,uL)),rim=pow(1.-abs(dot(N,normalize(vView))),2.2);
 float wn=.6*wv(gl_FragCoord.xy*.035)+.4*wv(gl_FragCoord.xy*.11);c*=(.9+.12*lam)*(1.-.18*rim*(.7+.6*wn))*(gl_FrontFacing?1.:.93);c=mix(c,vec3(1.,.6,.22),hl*.4);gl_FragColor=vec4(c,op<0.?tx.a:(op<1.?op*(.55+.9*rim):1.));if(op<0.&&tx.a<.01)discard;}`})}
const dec=(b,C)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new C(u.buffer)};
// a part's saved placement: moved by t, turned by r (degrees) and resized by s, both about the pivot p
function editMatrix(e,c0){const pv=e.p?new T.Vector3(...e.p):c0,R=new T.Matrix4().makeRotationFromEuler(new T.Euler(...(e.r||[0,0,0]).map(x=>x*Math.PI/180))),
  Sm=new T.Matrix4().makeScale(e.s||1,e.s||1,e.s||1);
 return new T.Matrix4().makeTranslation(...(e.t||[0,0,0])).multiply(new T.Matrix4().makeTranslation(pv.x,pv.y,pv.z)).multiply(R).multiply(Sm).multiply(new T.Matrix4().makeTranslation(-pv.x,-pv.y,-pv.z))}
function buildParts(k,M){const g=new T.Group();g.userData.k=k;
 M.parts.forEach((p,i)=>{const geo=new T.BufferGeometry(),pos=dec(p.pos,Float32Array);geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(dec(p.nrm,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(p.idx,Uint32Array),1));
  let mat;if(p.mat==='proj'){geo.setAttribute('aRest',new T.BufferAttribute(p.rest?dec(p.rest,Float32Array):pos.slice(),3));geo.setAttribute('aVis',new T.BufferAttribute(new Float32Array(4*p.n).fill(1),4));mat=projMat(k,M,p.tex,p.double?T.DoubleSide:0)}
  else{geo.setAttribute('uv',new T.BufferAttribute(dec(p.uv,Float32Array),2));mat=uvMat(p.tex,true,p.opacity)}

  if(p.hang)geo.setAttribute('aHang',new T.BufferAttribute(dec(p.hang,Float32Array),1));
  if(p.soft)geo.setAttribute('aSoft',new T.BufferAttribute(dec(p.soft,Float32Array),1));
  // where this part sits before any edit: its centre (the pivot for turning and resizing)
  const c0=new T.Vector3();{const ar=pos;for(let q=0;q<ar.length;q+=3){c0.x+=ar[q];c0.y+=ar[q+1];c0.z+=ar[q+2]}c0.multiplyScalar(3/ar.length)}
  let anchor=p.anchor,side=p.side;const ed=((window.__EDITS||{})[k]||{})[p.name];
  if(ed){const Mx=editMatrix(ed,c0);geo.applyMatrix4(Mx);if(geo.attributes.aRest){const r=geo.attributes.aRest,v=new T.Vector3();for(let q=0;q<r.count;q++){v.fromBufferAttribute(r,q).applyMatrix4(Mx);r.setXYZ(q,v.x,v.y,v.z)}}
   if(anchor)anchor=new T.Vector3(...anchor).applyMatrix4(Mx).toArray();
   if(side)side=new T.Vector3(...side).applyQuaternion(new T.Quaternion().setFromRotationMatrix(Mx)).normalize().toArray()}
  const m=new T.Mesh(geo,mat);m.name=p.name;m.userData.c0=c0;if(p.opacity!=null&&p.opacity<1)m.renderOrder=2;
  if(p.role==='follow'||p.role==='sway'||p.role==='jiggle'||p.role==='float')m.userData.rig={kind:p.role,anchor,side,ph:i*1.37,stiff:p.stiff,amp:p.amp,jig:p.jig,wind:p.wind,lift:p.lift||0,fa:p.fa};
  if(p.role==='rigid')m.userData.nojelly=true;
  if(p.role==='orbit'){const a=anchor,ar=geo.attributes.position.array;for(let q=0;q<ar.length;q+=3){ar[q]-=a[0];ar[q+1]-=a[1];ar[q+2]-=a[2]}
   m.position.set(...a);m.userData.orbit={x:a[0],y:a[1],z:a[2],f:1.1+.37*i%1.3,p:i*1.9,ax:.02,ay:.035,rz:0,bill:true}}
  if(p.lift)m.userData.lift=p.lift;
  g.add(m)});
  g.userData.info=DRAWN_INFO[k];g.userData.amp=M.amp??1;g.userData.floatA=M.floatA;g.userData.floatF=M.floatF;return g}
for(const k of['lotus','stump','marigold','gourd'])BUILD[k]=()=>{const M=window.MESH&&MESH[k];if(!M)throw new Error('no mesh for '+k);if(M.parts)return buildParts(k,M);
 if(!M.geo){const geo=new T.BufferGeometry(),pos=dec(M.pos,Float32Array);
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('aRest',new T.BufferAttribute(pos.slice(),3));
  geo.setAttribute('normal',new T.BufferAttribute(dec(M.nrm,Float32Array),3));geo.setAttribute('aVis',new T.BufferAttribute(dec(M.vis,Float32Array),4));
  geo.setAttribute('aSoft',new T.BufferAttribute(dec(M.soft,Float32Array),1));geo.setIndex(new T.BufferAttribute(dec(M.idx,Uint32Array),1));M.geo=geo}
 const g=new T.Group(),geo=M.geo.clone();geo.attributes.position.array.set(M.geo.attributes.aRest.array);
 const mat=projMat(k,M),mesh=new T.Mesh(geo,mat);g.add(mesh);
 // detached bits of the front drawing: flat cut-outs floating beside the figure, always turned to the viewer
 const cmat=new T.ShaderMaterial({uniforms:mat.uniforms,vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,side:T.DoubleSide});
 (M.cut||[]).forEach((C,i)=>{const p=dec(C.pos,Float32Array),rel=p.slice(),n=C.n;for(let j=0;j<n;j++){rel[3*j]-=C.c[0];rel[3*j+1]-=C.c[1];rel[3*j+2]-=C.c[2]}
  const cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(rel,3));cg.setAttribute('aRest',new T.BufferAttribute(p,3));
  const nr=new Float32Array(3*n),vi=new Float32Array(4*n);for(let j=0;j<n;j++){nr[3*j+2]=1;vi[4*j]=1}
  cg.setAttribute('normal',new T.BufferAttribute(nr,3));cg.setAttribute('aVis',new T.BufferAttribute(vi,4));cg.setIndex(new T.BufferAttribute(dec(C.idx,Uint32Array),1));
  const cm=new T.Mesh(cg,cmat);cm.position.set(...C.c);cm.userData.orbit={x:C.c[0],y:C.c[1],z:C.c[2],f:1.1+.37*i,p:i*1.9,ax:.025,ay:.04,rz:0,bill:true};g.add(cm)});
 g.userData.info=DRAWN_INFO[k];return g};


// ---------- one judge, live: its own renderer, the ink outline, the jelly, framed to the box its drawing used to fill ----------
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true});
renderer.setClearColor(0x000000,0);
const sceneR=new T.Scene(),camR=new T.PerspectiveCamera(32,1,.1,100);camR.position.set(0,.15,6.4);camR.lookAt(0,0,0);
const VH=2*6.4*Math.tan(16*Math.PI/180);          // the height the camera sees at the figure
const rtM=new T.WebGLRenderTarget(4,4);const maskMat=new T.MeshNormalMaterial({side:T.DoubleSide});maskMat.toneMapped=false;
const inkMat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
 uniforms:{tM:{value:rtM.texture},px:{value:new T.Vector2(1/4,1/4)},uW:{value:1.4},uInk:{value:new T.Color(0x3b2a1e)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float uW;uniform vec3 uInk;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 sp=vUv/px;
  float n1=vn(sp*.011),n2=vn(sp*.06+7.),n3=vn(sp*.35+3.);
  float r=uW*(.45+1.1*n1);
  vec2 uv=vUv+(vec2(vn(sp*.025),vn(sp*.025+9.))-.5)*2.*uW*px;
  vec4 c=texture2D(tM,uv);float amin=c.a,amax=c.a,nd=0.;
  for(int i=0;i<12;i++){float a=6.2831853*float(i)/12.;vec4 q=texture2D(tM,uv+vec2(cos(a),sin(a))*r*px);amin=min(amin,q.a);amax=max(amax,q.a);if(q.a>.5&&c.a>.5)nd=max(nd,length(q.rgb-c.rgb));}
  float ink=max(amax-amin,smoothstep(.3,.6,nd)*.75);
  ink*=.7+.3*smoothstep(.25,.65,n2);ink*=.85+.15*n3;
  gl_FragColor=vec4(uInk,clamp(ink,0.,1.)*.95);}`});
const inkScene=new T.Scene(),inkCam=new T.Camera();{const q=new T.Mesh(new T.PlaneGeometry(2,2),inkMat);q.frustumCulled=false;inkScene.add(q)}
let cw=0,ch=0;
function size(){const r=canvas.getBoundingClientRect(),dpr=Math.min((matchMedia('(pointer:coarse)').matches?1.5:2),window.devicePixelRatio||1);
 // the box is drawn scaled by the page's own FLIP animation; size by layout, not by the transformed rectangle
 const w=Math.max(8,canvas.clientWidth||r.width),h=Math.max(8,canvas.clientHeight||r.height);
 if(Math.abs(w-cw)<1&&Math.abs(h-ch)<1)return;cw=w;ch=h;
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camR.aspect=w/h;camR.updateProjectionMatrix();
 rtM.setSize(Math.round(w*dpr),Math.round(h*dpr));inkMat.uniforms.px.value.set(1/(w*dpr),1/(h*dpr));
 inkMat.uniforms.uW.value=Math.max(1.0,Math.min(2.0,h/260))*dpr;fit()}
let inner=null;const PADW=1.6,PADH=1.5,PADB=.3/1.5+.015;   // the canvas is 160% × 150% of the judge's box, the box 30% up from its bottom
function fit(){if(!inner||!group)return;
 // fill the box as the drawing did: the whole figure in view, a little room left for the bounce, standing on the box's floor
 inner.scale.setScalar(1);inner.position.set(0,0,0);inner.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(inner),sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
 const VW=VH*camR.aspect,bh=VH/PADH,bw=VW/PADW,sc=Math.min(bh*.9/sz.y,bw*.94/Math.max(sz.x,sz.z));
 inner.scale.setScalar(sc);inner.position.set(-c.x*sc,-box.min.y*sc-VH/2+VH*PADB,-c.z*sc)}   // feet on the box's floor; the canvas reaches past the box so nothing is cut
function render(){sceneR.overrideMaterial=maskMat;renderer.setRenderTarget(rtM);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sceneR,camR);
 sceneR.overrideMaterial=null;renderer.setRenderTarget(null);renderer.clear();renderer.render(sceneR,camR);
 renderer.autoClear=false;renderer.render(inkScene,inkCam);renderer.autoClear=true}
const g=BUILD[KEY]();jellyPrep(g);J.amp=g.userData.amp??1;J.floatA=g.userData.floatA;J.floatF=g.userData.floatF;
inner=g;group=new T.Group();group.add(g);group.userData.tilt=.13;sceneR.add(group);
size();fit();poke(.6);
const FACE={lotus:'lotus_p_body_front.jpg',stump:'stump_p_head_front.jpg',marigold:'marigold_p_body_front.jpg',gourd:'gourd_face.png'}[KEY],MOUTH=[];
if(FACE){const talk=FACE.replace(/(\.\w+)$/,'_talk$1');let tt=null;
 g.traverse(o=>{const m=o.material;if(!m||!m.uniforms)return;for(const n in m.uniforms){const u=m.uniforms[n];if(u&&u.value&&u.value.__f===FACE){tt=tt||texL(talk);MOUTH.push({u,a:u.value,b:tt})}}})}
let hov=0,hovT=0;
let tAcc=0,phase=Math.random()*10,on=false,swayA=null;
VIEW.base=0;
return{
 frame(dt){size();tAcc+=dt;
  // standing still, it turns a little from side to side so it reads as a figure; the chosen one turns further
  VIEW.t+=dt;VIEW.yaw=VIEW.base+(swayA??(on?.55:.32))*Math.sin((VIEW.t+phase)*(on?.45:.35));
  if(hov){hovT+=dt;if(hovT>.75){hovT=0;poke(.75)}}   // hovered: it keeps bouncing, higher
  __charTick(tAcc,Math.min(dt,1/20));render()},
 ready:Promise.race([READY,new Promise(r=>setTimeout(()=>r(!texFail),15000))]),
 poke(k){poke(k)},
 mouth(open){MOUTH.forEach(m=>m.u.value=open?m.b:m.a)},
 hover(v){if(v&&!hov)poke(1.1);hov=v?1:0},
 active(v){on=!!v},
 face(base,sway){VIEW.base=base;swayA=sway},
 dispose(){sceneR.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});rtM.dispose();renderer.dispose();try{renderer.forceContextLoss()}catch(e){}}};

}


// ---------- the plant in the book: its 3D model turning slowly in a soft glow; drag to turn it yourself ----------
// The model is the garden's own (window.__LIBPROTO[key], also for plants the visitors made). The parts are tinted
// by how much the chosen judge leaned on them, as the drawing used to be: red pushes towards, blue away, grey ignored.
let book=null;
function makeBook(holder){const cv=document.createElement('canvas');cv.className='jd-3d';holder.appendChild(cv);holder.classList.add('jm3d');
 const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});R.setClearColor(0,0);
 const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.01,100);S.add(new T.AmbientLight(0xffffff,.85));S.add(new T.HemisphereLight(0xfff6e6,0xb8a888,.7));const L=new T.DirectionalLight(0xffffff,.8);L.position.set(1.5,3,5);S.add(L);   // bright and even, like the drawing
 const rt=new T.WebGLRenderTarget(4,4),mask=new T.MeshNormalMaterial({side:T.DoubleSide});
 const ink=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tM:{value:rt.texture},px:{value:new T.Vector2(1/4,1/4)},uW:{value:1.4}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float uW;varying vec2 vUv;
  void main(){vec4 c=texture2D(tM,vUv);float amin=c.a,amax=c.a,nd=0.;
   for(int i=0;i<12;i++){float a=6.2831853*float(i)/12.;vec4 q=texture2D(tM,vUv+vec2(cos(a),sin(a))*uW*px);amin=min(amin,q.a);amax=max(amax,q.a);if(q.a>.5&&c.a>.5)nd=max(nd,length(q.rgb-c.rgb));}
   gl_FragColor=vec4(vec3(.36,.27,.19),clamp(max(amax-amin,smoothstep(.45,.8,nd)*.35),0.,1.)*.6);}`});
 const IS=new T.Scene(),IC=new T.Camera();{const q=new T.Mesh(new T.PlaneGeometry(2,2),ink);q.frustumCulled=false;IS.add(q)}
 const piv=new T.Group();S.add(piv);let model=null,curK=null,yaw=.6,vel=0,drag=null,w=0,h=0;
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw};cv.setPointerCapture(e.pointerId);e.stopPropagation()});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const ny=drag.y+(e.clientX-drag.x)*.012;vel=(ny-yaw)*30;yaw=ny});
 const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 // Watercolour: every mesh gets one small shader. It reads the model's own colour (texture × colour × vertex colour),
 // lifts it towards the paper, lights it softly, adds pigment grain and a darker wet edge. The judge's reading is
 // tinted per pixel: below the ground is root, green is leaf, other bright colour is fruit or flower; dark brown stems stay as drawn.
 const TU={tR:{value:new T.Vector4(0,0,0,0)},tL:{value:new T.Vector4(0,0,0,0)},tF:{value:new T.Vector4(0,0,0,0)},tM:{value:new T.Vector3()}};
 // The leaves of a plant are drawn as one instanced batch. three.js hands the per-leaf
 // transform in as instanceMatrix and this shader has to apply it; without it every leaf
 // of the batch lands on the origin, and the plant shows one big leaf through its middle.
 const WV=`uniform mat4 toP;varying vec2 vUv;varying vec3 vN,vV;varying float vY;
  #ifdef USE_COLOR
  varying vec3 vC;
  #endif
  void main(){vUv=uv;
  vec3 pos=position,nrm=normal;
  #ifdef USE_INSTANCING
  pos=(instanceMatrix*vec4(position,1.)).xyz;nrm=mat3(instanceMatrix)*normal;
  #endif
  vY=(toP*vec4(pos,1.)).y;vN=normalize(normalMatrix*nrm);vec4 mv=modelViewMatrix*vec4(pos,1.);vV=-mv.xyz;
  #ifdef USE_COLOR
  vC=color;
  #endif
  gl_Position=projectionMatrix*mv;}`;
 const WF=`uniform sampler2D map;uniform float hasMap,uH;uniform vec3 col;uniform vec4 tR,tL,tF;uniform vec3 tM;varying vec2 vUv;varying vec3 vN,vV;varying float vY;
  #ifdef USE_COLOR
  varying vec3 vC;
  #endif
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  vec3 hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));
   float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-5)),d/(q.x+1e-5),q.x);}
  float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
  vec3 tint(vec3 c,vec4 t,float m,float w){if(w<.001||t.a<.001)return c;vec3 k=t.rgb+(lum(c)-lum(t.rgb));k=clamp(k,0.,1.);vec3 o=mix(c,k,t.a);o=mix(o,o*t.rgb,m);return mix(c,o,w);}
  void main(){vec4 tx=hasMap>.5?texture2D(map,vUv):vec4(1.);if(tx.a<.35)discard;vec3 c=tx.rgb*col;
   #ifdef USE_COLOR
   c*=pow(vC,vec3(1./2.2));
   #endif
   vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(vV);
   vec3 q=hsv(c);
   float root=1.-smoothstep(-.012*uH,.018*uH,vY);
   float green=smoothstep(.15,.2,q.x)*(1.-smoothstep(.45,.52,q.x))*smoothstep(.12,.22,q.y);
   float brown=smoothstep(.0,.03,q.x)*(1.-smoothstep(.12,.16,q.x))*(1.-smoothstep(.42,.55,q.z));
   float bright=smoothstep(.18,.3,q.y)*smoothstep(.22,.35,q.z)*(1.-green)*(1.-brown);
   float leaf=(1.-root)*green,fruit=(1.-root)*bright;
   vec3 paper=vec3(.975,.95,.89);
   c=mix(c,paper,.34);                                   // lighter, like a wash
   float d=dot(n,normalize(vec3(.35,.6,.75)));c*=.86+.2*(d*.5+.5);
   vec2 fc=gl_FragCoord.xy;
   float g=vn(fc*.45)*.6+vn(fc*.13)*.4;c*=.94+.1*g;      // pigment grain
   float bl=vn(fc*.018+vY*2.);c=mix(c,paper,.12*bl);    // uneven wash
   float fr=1.-abs(dot(n,v));c=mix(c,c*c*1.05,.38*smoothstep(.5,.95,fr));   // wet edge
   c=tint(c,tR,tM.x,root);c=tint(c,tL,tM.y,leaf);c=tint(c,tF,tM.z,fruit);
   gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
 function wash(o,toP,H){const m=o.material,mp=m.map||null,lc=m.color?m.color.clone():new T.Color(1,1,1),sc=new T.Color(Math.pow(lc.r,1/2.2),Math.pow(lc.g,1/2.2),Math.pow(lc.b,1/2.2));
  const w=new T.ShaderMaterial({uniforms:{map:{value:mp},hasMap:{value:mp&&o.geometry.attributes.uv?1:0},col:{value:sc},uH:{value:H},toP:{value:toP},tR:TU.tR,tL:TU.tL,tF:TU.tF,tM:TU.tM},
   vertexShader:WV,fragmentShader:WF,side:T.DoubleSide,vertexColors:!!(m.vertexColors&&o.geometry.attributes.color)});w.__own=1;return w}
 function setModel(k){if(k===curK)return!!model;curK=k;if(model){piv.remove(model);model.traverse(o=>{if(o.isMesh&&o.material&&o.material.__own)o.material.dispose()})}model=null;
  const P=(window.__LIBPROTO||{})[k];if(!P)return false;model=P.clone(true);
  model.position.set(0,0,0);model.rotation.set(0,0,0);model.updateMatrixWorld(true);   // a plant grown in the garden stands somewhere in it, turned and swaying: bring it home, upright, before framing it
  const inv=new T.Matrix4().copy(model.matrixWorld).invert(),meshes=[];let H=.05;
  model.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const toP=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bx=o.geometry.boundingBox.clone().applyMatrix4(toP);H=Math.max(H,bx.max.y);meshes.push([o,toP,bx])});
  // a plant grown here carries one big copy of its leaf standing through the ground, hidden in the garden by the earth: leave it out
  const grown=/^(mine|well|cloud)_/.test(k)||((window.JURY||{})[k]||{}).book==='garden';   // cloud_: a plant another visitor grew, read back from the shared garden
  // an instanced batch is every leaf of the plant, and its geometry box is one leaf sitting on
  // the origin, so it always looks like it stands through the ground: leave the batch alone
  for(const[o,toP,bx]of meshes){if(grown&&!o.isInstancedMesh&&o.material.side===T.DoubleSide&&bx.min.y<-.1*H&&bx.max.y>.1*H){o.parent.remove(o);continue}o.material=wash(o,toP,H)}
  const bb=new T.Box3().setFromObject(model),sz=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3()),sc=2.35/Math.max(sz.y,sz.x*1.1,sz.z*1.1);
  model.position.set(-c.x,-c.y,-c.z);const wrap=new T.Group();wrap.add(model);wrap.scale.setScalar(sc);piv.add(wrap);model=wrap;zoom=1;place();return true}
 // the same colours as the drawn pages: red pushes towards, blue away, grey ignored
 function tint(z){const peak=z?Math.max(.3,Math.abs(z.root),Math.abs(z.leaf),Math.abs(z.fruit)):1;
  [['root','tR','x'],['leaf','tL','y'],['fruit','tF','z']].forEach(([q,u,ax])=>{const t=TU[u].value;if(!z){t.set(0,0,0,0);TU.tM.value[ax]=0;return}
   const v=z[q]||0,s=Math.abs(v)/peak,col=new T.Color(s<.07?0x8E8574:v>0?0x9B3426:0x3E5672);
   t.set(col.r,col.g,col.b,s<.07?.8:.55+.4*s);TU.tM.value[ax]=s<.07?0:.3*s})}
 let zoom=1;function place(){C.position.set(0,.15/zoom,5.2/zoom);C.lookAt(0,0,0)}
 cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoom=Math.min(3.2,Math.max(.55,zoom*Math.exp(-e.deltaY*.0015)));place()},{passive:false});
 cv.addEventListener('dblclick',e=>{zoom=1;place();e.stopPropagation()});
 function size(){const r=cv.getBoundingClientRect(),dpr=Math.min((matchMedia('(pointer:coarse)').matches?1.5:2),devicePixelRatio||1),W=Math.max(8,r.width),H=Math.max(8,r.height);if(Math.abs(W-w)<1&&Math.abs(H-h)<1)return;w=W;h=H;
  R.setPixelRatio(dpr);R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();rt.setSize(Math.round(W*dpr),Math.round(H*dpr));ink.uniforms.px.value.set(1/(W*dpr),1/(H*dpr));ink.uniforms.uW.value=1.3*dpr}
 return{dispose(){R.dispose();try{R.forceContextLoss()}catch(e){}cv.remove();holder.classList.remove('jm3d')},show(k,z){const ok=setModel(k);tint(z);cv.style.display=ok?'':'none';holder.classList.toggle('jm3d',ok);return ok},
  frame(dt){if(!model||cv.style.display==='none')return;size();if(!drag){vel*=Math.pow(.05,dt);yaw+=dt*.35+vel*dt}piv.rotation.y=yaw;
   S.overrideMaterial=mask;R.setRenderTarget(rt);R.clear();R.render(S,C);S.overrideMaterial=null;R.setRenderTarget(null);R.clear();R.render(S,C);R.autoClear=false;R.render(IS,IC);R.autoClear=true}}}
window.__bookPlant=(k,z,holder)=>{if(!(window.__LIBPROTO||{})[k])return false;
 try{if(GJ.release)GJ.release()}catch(e){}   // free the sky's four first, so this one is not refused
try{if(!book)book=makeBook(holder);return book.show(k,z)}catch(e){console.warn('book plant 3D:',e);return false}};

// ---------- the four judges walking with you in the garden ----------
// They float up and to the sides of the view, small, each with a soft glow. While you walk they hop along, turned the way
// you go; when you stop they turn to face you and sway. Rest the pointer on a plant and each holds up its own little score card.
const GJ={el:null,list:[],key:null,started:false};
const GPOS={India:[.16,.21],Europe:[.37,.16],China:[.63,.16],NorthAmerica:[.84,.21]};
const BUBBLES=[
 {d:'M 115.8,25.4 C 121.5,33.7 115.9,45.2 110.8,54.7 C 105.8,64.3 99.2,75.3 87.9,78.5 C 76.7,81.7 65.1,74.5 48.4,72.5 C 31.7,70.4 0.6,73.9 -4.6,67.1 C -9.8,60.3 11.9,44.5 19.6,34.7 C 27.3,24.8 27.4,17.0 38.1,12.2 C 48.8,7.5 65.1,5.9 79.1,8.3 C 93.1,10.6 110.1,17.0 115.8,25.4 Z',cx:-16.9,cy:70.7,r:5.0},
 {d:'M 7.2,80.3 C -0.9,75.0 14.3,55.4 16.6,43.6 C 18.9,31.8 11.7,21.7 20.0,14.8 C 28.3,7.8 48.6,4.0 62.7,5.0 C 76.8,5.9 87.6,12.8 98.4,19.9 C 109.3,27.0 122.9,35.5 123.1,44.5 C 123.2,53.5 110.3,64.7 99.2,69.9 C 88.1,75.0 78.0,71.3 61.5,73.2 C 44.9,75.1 15.2,85.6 7.2,80.3 Z',cx:-3.7,cy:86.4,r:5.3},
 {d:'M 61.1,8.2 C 75.5,8.0 92.4,9.8 101.7,16.1 C 111.0,22.5 112.5,33.4 113.0,43.4 C 113.5,53.4 113.5,66.0 104.5,71.9 C 95.5,77.7 80.3,74.1 62.8,76.0 C 45.3,77.9 16.6,88.0 7.4,82.3 C -1.7,76.6 9.5,56.2 12.1,44.6 C 14.6,32.9 12.9,24.1 21.7,17.6 C 30.5,11.0 46.7,8.5 61.1,8.2 Z',cx:-3.2,cy:88.6,r:5.9},
 {d:'M 25.6,10.7 C 35.0,5.1 55.8,6.4 69.7,8.7 C 83.7,11.0 93.9,15.9 103.1,23.3 C 112.3,30.8 122.6,40.9 121.0,50.0 C 119.4,59.0 106.0,69.3 94.2,73.5 C 82.5,77.7 73.1,72.7 55.6,73.3 C 38.1,73.9 3.8,82.8 -3.0,76.7 C -9.9,70.6 12.2,51.4 17.4,39.5 C 22.5,27.6 16.2,16.2 25.6,10.7 Z',cx:-14.7,cy:81.6,r:5.1}
];
// A phone holds only a handful of WebGL canvases at once, and when one more is asked for the
// browser takes back the oldest — which here is the garden itself, so the walk collapses and the
// visit starts over. On a touch screen the book's page therefore keeps its drawn judges, and the
// four in the sky hand their canvases back before the book opens one of its own.
const LOW = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;

function gardenJudges(){if(GJ.started)return;GJ.started=true;
 const el=GJ.el=document.createElement('div');el.id='gjudges';document.body.appendChild(el);
 const M=window.JURY_META;
 Object.keys(FIG).forEach((r,i)=>{const k=FIG[r],box=document.createElement('div');box.className='gj';box.dataset.r=r;box.style.left=GPOS[r][0]*100+'%';box.style.top=GPOS[r][1]*100+'%';
  // what the judge says about the plant you are standing by: one word, in a bubble
  // Each judge gets a bubble of its own: one closed curve through eight points at uneven radii,
  // with one lobe drawn out towards the speaker below and a small bubble adrift past its tip.
  const B=BUBBLES[i%BUBBLES.length];
  box.innerHTML='<div class="gjbub">'
   +'<svg class="gjskin" viewBox="-26 0 153 98" preserveAspectRatio="none" aria-hidden="true">'
   +  '<path d="'+B.d+'" fill="url(#gjglass)" stroke="#3B2A1E" stroke-opacity=".78" stroke-width="1.7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
   +  '<circle cx="'+B.cx+'" cy="'+B.cy+'" r="'+B.r+'" fill="url(#gjglass)" stroke="#3B2A1E" stroke-opacity=".7" stroke-width="1.5" vector-effect="non-scaling-stroke"/>'
   +'</svg><em class="gjsay"></em></div>';
  box.title=(M&&M.regions.find(x=>x.id===r)||{label:r}).label;
  el.appendChild(box);const j={r,k,v:null,box,ph:i*1.7,hop:0,lag:0,jt:0};GJ.list.push(j);
  box.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();j.jt=.0001;if(j.v)j.v.poke(1.4)})});
 // Each figure is its own WebGL canvas, and a page may keep only about sixteen; the camera's hand and body models take
 // some too. So the figures exist only while they are on screen, and give their canvases back a few seconds after.
 // On a touch screen the four in the sky are the stills of the same models: four fewer WebGL canvases, which is what a
 // phone runs out of first (the page is killed outright when it does). They still hop, lag and squash with the walk.
 const still=j=>{const im=new Image();im.className='j3d';im.alt='';im.decoding='async';im.src=BASE+'still_'+j.r+'.webp';j.box.appendChild(im);
  let sq=0;j.v={face(){},mouth(){},poke(a){sq=Math.max(sq,a||0)},frame(dt){sq*=Math.exp(-dt*7);im.style.scale=(1+.05*sq)+' '+(1-.05*sq)},dispose(){im.remove()}};
  im.onload=()=>j.box.classList.add('has3d')};
 const mk=j=>{if(j.v||j.mk)return;if(LOW){still(j);return}j.mk=1;loadMesh(j.k).then(()=>{j.mk=0;if(!GJ.want||j.v)return;const cv=document.createElement('canvas');cv.className='j3d';j.box.appendChild(cv);
   try{j.v=makeJudge(cv,j.k);j.v.ready.then(ok=>{if(ok&&j.v)j.box.classList.add('has3d')})}catch(e){console.warn('garden judge',j.k,e);cv.remove();j.v=null}}).catch(()=>{j.mk=0})};
 GJ.release=()=>{GJ.want=false;GJ.list.forEach(kill)};   // called before the book takes a canvas
 const kill=j=>{if(!j.v)return;try{j.v.dispose()}catch(e){}j.v=null;j.box.classList.remove('has3d');const cv=j.box.querySelector('.j3d');if(cv)cv.remove()};
 let last=0,pPos=null,pYaw=null,spd=0,turn=0,hidT=0;
 (function loop(now){requestAnimationFrame(loop);const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
  const A=window.__gardenAPI,b=document.body,dp=deepEl(),show=A&&b.classList.contains('walking')&&!b.classList.contains('planting')&&!(dp&&dp.classList.contains('on'));
  el.classList.toggle('on',!!show);
  if(show){hidT=0;if(!GJ.want){GJ.want=true;GJ.list.forEach(mk)}}else if(GJ.want){if(!hidT)hidT=now;if(now-hidT>2500){GJ.want=false;GJ.list.forEach(kill)}}   // by the clock, not by frames: a slow page must let go just as soon
  if(!show||!A.cam)return;
  const c=A.cam,p=c.position,yaw=Math.atan2(-c.matrixWorld.elements[8],-c.matrixWorld.elements[10]);
  if(pPos){const v=Math.hypot(p.x-pPos.x,p.z-pPos.z)/dt;spd+=(v-spd)*Math.min(1,dt*6);let dy=yaw-pYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));turn+=(dy/dt-turn)*Math.min(1,dt*5)}
  pPos=p.clone();pYaw=yaw;const moving=Math.min(1,spd/1.2);
  GJ.list.forEach(j=>{if(!j.v)return;j.hop+=dt*(5.5+2*moving)*(moving>.08?1:0);const h=moving>.08?Math.abs(Math.sin(j.hop+j.ph)):0;
   if(moving>.08&&Math.sin(j.hop+j.ph)*Math.sin(j.hop+j.ph-dt*7)<0)j.v.poke(.35);           // a little squash at each landing
   j.lag+=((-turn*.06)-j.lag)*Math.min(1,dt*3);
   let jy=0,sq=1;if(j.jt>0){j.jt+=dt;const t=j.jt;jy=-Math.abs(Math.sin(t*Math.PI/.42))*48*Math.exp(-t*3.2);sq=1+.07*Math.sin(t*Math.PI/.21)*Math.exp(-t*4);if(t>1.8)j.jt=0}   // clicked: a springy jump
   j.box.style.transform=`translate(${(j.lag*100).toFixed(2)}%,${(-h*22*moving+jy).toFixed(2)}%) scale(${(2-sq).toFixed(3)},${sq.toFixed(3)})`;
   const to=moving>.15?Math.PI*.82*(GPOS[j.r][0]<.5?1:-1):0;j.fb=(j.fb||0)+(to-(j.fb||0))*Math.min(1,dt*3.5);
   j.v.face(j.fb,moving>.15?.06:.26);   // walking: turned the way you go; still: facing you, swaying
   try{j.v.frame(dt)}catch(e){}})})(performance.now());
 addEventListener('garden:hover',e=>{const k=e.detail&&e.detail.key,D=window.JURY;GJ.key=k;el.classList.toggle('cards',!!(k&&D&&D[k]));
  if(!(k&&D&&D[k]))return;const d=D[k],frac=o=>Math.max(.02,Math.min(1,(Math.log10(o)+1)/2));
  const WORD={edible:'Edible',medicinal:'Medical',toxic:'Toxic'};
  GJ.list.forEach(j=>{const rr=d.r[j.r];if(!rr)return;
   // the reading this judge leans on hardest, which is what it would say out loud
   const top=Object.keys(WORD).sort((a,b)=>(rr[b]?rr[b].odds:0)-(rr[a]?rr[a].odds:0))[0];
   const el=j.box.querySelector('.gjsay');if(!el)return;
   // how it ends says how sure the judge is. odds is this reading against how often plants
   // of that use turn up in the judge's own region, so 1 is "no different from usual here":
   //   under 1.5 the lean is too slight to call, over 3 it is emphatic.
   const o=rr[top].odds, end=o<1.5?'?':o<3?'.':'!';
   el.textContent=WORD[top]+end;
   el.dataset.sure=o<1.5?'low':o<3?'mid':'high';
   el.style.setProperty('--w',frac(rr[top].odds).toFixed(2));
   const b=j.box.querySelector('.gjbub');if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}});
  GJ.list.forEach(j=>j.v&&j.v.poke(.6))})}
// ---------- loading, mounting, and one loop for the four ----------
const loading={};
function script(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('could not load '+src));document.head.appendChild(s)})}
function loadMesh(k){if(window.MESH&&MESH[k])return Promise.resolve();
 // the textures come packed in a script too, so the figures load even when the page is opened straight from disk
 return loading[k]||(loading[k]=Promise.all([script(BASE+k+'_tex.js'),script(BASE+k+'_mesh.js')])
  .then(()=>{if(!(window.MESH&&MESH[k]))throw new Error('no mesh '+k)}).catch(e=>{delete loading[k];throw e}))}
const views=new Map();   // button -> view
let started=false,raf=0,last=0;
function deepEl(){return document.querySelector('#jurylayer .jdeep')}
function mountAll(){const btns=document.querySelectorAll('#jurylayer .jdeep .jchar');
 // On a touch screen the book shows each 3D figure as a still picture of itself, rendered from the same model
 // (jury/judges3d/still_*.webp), so the phone sees the same four judges as the desktop without one more WebGL canvas.
 if(LOW){btns.forEach(b=>{if(b.__j3d)return;b.__j3d='still';const r=b.dataset.r;if(!FIG[r]){b.classList.add('no3d');return}
  const im=new Image();im.className='jstill';im.alt='';im.decoding='async';im.src=BASE+'still_'+r+'.webp';
  im.onload=()=>b.classList.add('still');im.onerror=()=>{im.remove();b.classList.add('no3d')};b.appendChild(im)});return}
 btns.forEach(b=>{if(b.__j3d)return;const k=FIG[b.dataset.r];if(!k)return;b.__j3d='loading';
  loadMesh(k).then(()=>{const cv=document.createElement('canvas');cv.className='j3d';b.appendChild(cv);
   try{const v=makeJudge(cv,k);views.set(b,v);b.__j3d=v;v.active(b.classList.contains('on'));
    // the drawing stays until every texture is in; if one cannot load, the drawing stays for good
    v.ready.then(ok=>{if(ok)b.classList.add('has3d');else{views.delete(b);cv.remove();v.dispose();b.__j3d='failed';b.classList.add('no3d');console.warn('judge 3D: textures missing for',k)}});
    b.addEventListener('click',()=>v.poke(b.classList.contains('on')?.7:1))}
   catch(e){console.warn('judge 3D:',k,e);cv.remove();b.__j3d='failed';b.classList.add('no3d')}})
  .catch(e=>{console.warn('judge 3D:',e.message);b.__j3d=null;b.classList.add('no3d')})})}
function hovOn(r,on){const d=deepEl();if(!d)return;const b=d.querySelector(`.jchar[data-r="${r}"]`),n=d.querySelector(`.jnote[data-r="${r}"]`),bub=d.querySelector('.jbub');
 [b,n].forEach(e=>e&&e.classList.toggle('hov',on));if(bub)bub.classList.toggle('hov',on&&!!b&&b.classList.contains('on'));
 const v=b&&views.get(b);if(v)v.hover(on)}
function hookHover(){const d=deepEl();if(!d||d.__hov)return;d.__hov=1;
 const who=e=>{const el=e.target.closest&&e.target.closest('.jchar,.jnote,.jbub');if(!el)return null;if(el.classList.contains('jbub')){const on=d.querySelector('.jchar.on');return on&&on.dataset.r}return el.dataset.r};
 let cur=null;d.addEventListener('pointerover',e=>{const r=who(e);if(r===cur)return;if(cur)hovOn(cur,false);cur=r;if(r)hovOn(r,true)});
 d.addEventListener('pointerleave',()=>{if(cur)hovOn(cur,false);cur=null})}
// talking: jury.js sends one event per syllable it types; the judge hops and opens its mouth
let mouthT=0;
addEventListener('judge:syl',e=>{const d=deepEl();if(!d)return;const b=d.querySelector(`.jchar[data-r="${e.detail}"]`),v=b&&views.get(b);if(!v)return;
 v.poke(.55);v.mouth(true);clearTimeout(mouthT);mouthT=setTimeout(()=>v.mouth(false),140)});
addEventListener('judge:quiet',()=>{clearTimeout(mouthT);views.forEach(v=>v.mouth(false))});
function loop(now){raf=0;const d=deepEl();if(!d||!d.classList.contains('on')){last=0;return}
 const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
 views.forEach((v,b)=>{v.active(b.classList.contains('on'));try{v.frame(dt)}catch(e){console.warn(e)}});
 if(book)try{book.frame(dt)}catch(e){console.warn(e)}
 raf=requestAnimationFrame(loop)}
let relT=0;
function release(){views.forEach((v,b)=>{try{v.dispose()}catch(e){}b.classList.remove('has3d');b.__j3d=null;const cv=b.querySelector('canvas.j3d');if(cv)cv.remove()});views.clear();started=false;
 if(book){try{book.dispose()}catch(e){}book=null}}
function wake(){const d=deepEl();if(!d)return;clearTimeout(relT);if(!d.classList.contains('on')){relT=setTimeout(()=>{if(!d.classList.contains('on'))release()},3000);return}if(d.classList.contains('on')){hookHover();if(!started){started=true;mountAll()}if(!raf)raf=requestAnimationFrame(loop)}}
function hook(){const d=deepEl();if(!d)return false;
 new MutationObserver(wake).observe(d,{attributes:true,attributeFilter:['class']});wake();
 return true}
if(!hook()){const mo=new MutationObserver(()=>{if(hook())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true})}
(function waitGarden(){if(window.__gardenAPI&&document.getElementById('world'))setTimeout(gardenJudges,1200);else setTimeout(waitGarden,400)})();
// styles: the canvas sits exactly over the drawing's box, which stays in place (hidden) to hold the layout
const st=document.createElement('style');st.textContent=
 '.jchar canvas.j3d{position:absolute;left:-30%;top:-20%;width:160%;height:150%;pointer-events:none;visibility:hidden;transition:scale .35s cubic-bezier(.3,1.6,.5,1);transform-origin:50% 75%;'
 +'filter:drop-shadow(calc(var(--u)*3) calc(var(--u)*4) 0 rgba(91,63,40,.16))}'
 +'.jchar img{visibility:hidden}.jchar.no3d img{visibility:visible}.jchar.has3d canvas.j3d{animation:jfade .35s ease-out}@keyframes jfade{from{opacity:0}to{opacity:1}}'
 +'.jchar.has3d canvas.j3d{visibility:visible}'
 +'.jchar img.jstill{position:absolute;left:-30%;top:-20%;width:160%;height:150%;max-width:none;pointer-events:none;visibility:hidden;transform-origin:50% 75%;transition:scale .35s;'
 +'filter:drop-shadow(calc(var(--u)*3) calc(var(--u)*4) 0 rgba(91,63,40,.16))}.jchar.still img.jstill{visibility:visible;animation:jfade .35s ease-out}'
 // hovered: a little larger, a warm glow behind; the same glow on its note and its words
 +'.jchar{isolation:isolate}.jchar::before{content:"";position:absolute;left:-18%;top:-14%;width:136%;height:128%;border-radius:50%;pointer-events:none;z-index:-1;opacity:0;transition:opacity .35s;'
 +'background:radial-gradient(closest-side,rgba(255,238,196,.95),rgba(255,232,180,.45) 55%,rgba(255,232,180,0))}'
 +'.jchar.hov::before{opacity:1}.jchar.hov canvas.j3d,.jchar.hov img{scale:1.07}.jchar img{transition:scale .35s}'
 +'.jnote,.jbub{transition:scale .35s,filter .35s,opacity .34s}.jnote.hov,.jbub.hov{scale:1.04;filter:drop-shadow(0 0 calc(var(--u)*16) rgba(255,224,150,.95))}'
 +'.jmodel canvas.jd-3d{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none;cursor:grab;pointer-events:auto;touch-action:none}.jmodel canvas.jd-3d:active{cursor:grabbing}'
 +'.jmodel.jm3d::before{content:"";position:absolute;left:8%;top:6%;width:84%;height:88%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(255,240,200,.85),rgba(255,236,190,.35) 60%,rgba(255,236,190,0));animation:jglow 4s ease-in-out infinite}'
 +'@keyframes jglow{50%{opacity:.7;transform:scale(1.04)}}'
 +'#gjudges{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .9s}#gjudges.on{opacity:1}'
 +'#gjudges .gj{position:absolute;width:13vh;height:16vh;margin-left:-6.5vh;pointer-events:auto;cursor:pointer;transform-origin:50% 100%}'
 +'#gjudges .gj::before{content:"";position:absolute;left:-45%;top:-35%;width:190%;height:170%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,246,220,.75),rgba(255,240,205,.3) 55%,rgba(255,240,205,0));animation:jglow 3.6s ease-in-out infinite}'
 +'#gjudges .j3d{position:absolute;left:-30%;top:-20%;width:160%;height:150%;visibility:hidden;transform-origin:50% 80%}#gjudges .gj.has3d .j3d{visibility:visible}'
 // the bubble: glass with a hand-drawn edge that never quite settles
 // the bubble keeps its drawn proportions: a fixed box, the words set where the body is widest
 +'#gjudges .gjbub{position:absolute;left:66%;bottom:calc(100% - .6vh);width:15vh;height:9.6vh;'
 +  'transform:translate(0,.9vh) scale(.88);opacity:0;pointer-events:none;transform-origin:14% 82%;'
 +  'transition:opacity .45s ease,transform .62s cubic-bezier(.22,1.35,.36,1)}'
 +'#gjudges .gjsay[data-sure=low]{opacity:.72}#gjudges .gjsay[data-sure=high]{font-size:2.05vh}'
 +'#gjudges .gjsay{position:absolute;left:57.5%;top:44.9%;transform:translate(-50%,-50%);'
 +  'white-space:nowrap;font:400 1.8vh/1.15 var(--ui);font-style:normal;color:#3B2A1E;letter-spacing:.01em}'
 +'#gjudges.cards .gjbub{opacity:1;transform:translate(0,0) scale(1)}'
 +'#gjudges.cards .gjbub.pop{animation:gjrise .62s cubic-bezier(.22,1.35,.36,1) both,gjbob 5.2s ease-in-out .62s infinite}'
 +'@keyframes gjrise{from{opacity:0;transform:translate(0,1.3vh) scale(.8)}to{opacity:1;transform:translate(0,0) scale(1)}}'
 +'@keyframes gjbob{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-.45vh)}}'
 // the skin is one drawn path: puffed lobes all round and a tail that runs off the lower left
 +'#gjudges .gjskin{position:absolute;inset:0;z-index:-1;overflow:visible;filter:url(#inkwobble)}'
 +'';
document.head.appendChild(st);
window.__judges3d={views,mountAll,FIG,makeJudge,loadMesh};
})();
