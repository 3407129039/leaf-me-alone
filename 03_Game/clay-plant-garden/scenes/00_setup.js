"use strict";
// 00_setup.js — Setup shared by every scene: the page, the drawing canvases, the 3D renderer, contour helpers, tools and trait readings.
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

const $=id=>document.getElementById(id),T=window.THREE;
const stage=$('stage'),ov=$('ov'),sh=$('shadow'),glc=$('gl');let W,H,dpr,g,gs;
const renderer=new T.WebGLRenderer({canvas:glc,alpha:true,antialias:true});
renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
function size(){const r=stage.getBoundingClientRect();dpr=matchMedia('(pointer:coarse)').matches?Math.min(1.5,devicePixelRatio||1):(devicePixelRatio||1);   /* a phone's memory first */W=r.width;H=r.height;
 for(const c of[ov,sh]){c.width=W*dpr;c.height=H*dpr}g=ov.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);gs=sh.getContext('2d');gs.setTransform(dpr,0,0,dpr,0,0);
 renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
 if(camS){camS.right=W;camS.bottom=-H;camS.updateProjectionMatrix()}if(camR){camR.aspect=W/H;camR.updateProjectionMatrix()}if(typeof sizeInk==='function'&&window.__inkReady)sizeInk()}
let camS=null,camR=null;size();
// ---------- contour ----------
const N=160;let P=[],locked=false,mirror=true,dirty=true,kind='leaf',mode='sculpt';
function initLeaf(){P=[];const cx=W/2,cy=H/2,a=H*.36,b=W*.13;for(let i=0;i<N;i++){const t=i/N*2*Math.PI,s=Math.sin(t),c=Math.cos(t),w=b*Math.abs(s)**.9*(1-.35*c);P.push([cx+Math.sign(s)*w,cy-a*c])}dirty=true}
initLeaf();const store={leaf:null,fruit:null};
function resample(){let L=[0];for(let i=1;i<=N;i++){const a=P[i-1],b=P[i%N];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const Tt=L[N],out=[];let j=0;for(let k=0;k<N;k++){const d=k*Tt/N;while(j<N-1&&L[j+1]<d)j++;const a=P[j],b=P[(j+1)%N],f=(d-L[j])/((L[j+1]-L[j])||1);out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}P=out}
function symmetrize(side){const cx=W/2,h=N/2;for(let i=1;i<h;i++){const j=N-i,a=P[i],b=P[j];
 let xr=side=='R'?a[0]:side=='L'?2*cx-b[0]:(a[0]+(2*cx-b[0]))/2;const y=side=='R'?a[1]:side=='L'?b[1]:(a[1]+b[1])/2;xr=Math.max(cx+.5,xr);P[i]=[xr,y];P[j]=[2*cx-xr,y]}P[0][0]=cx;P[h][0]=cx}
// ---------- tools ----------
const grabs={},heat={};const GAIN=.85;
function nearest(x,y){let bi=-1,bd=1e9;P.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;bi=i}});return[bi,bd]}
function pull(i,dx,dy){const s=4.5,m=Math.ceil(3*s);for(let k=-m;k<=m;k++){const j=(i+k+N)%N,w=Math.exp(-(k*k)/(2*s*s));P[j][0]+=dx*w;P[j][1]+=dy*w}}
function cGrab(id,x,y){if(locked)return;const[i,d]=nearest(x,y);if(d<Math.min(W,H)*.09){grabs[id]={i,last:[x,y]};heat[id]={x:P[i][0],y:P[i][1],a:0,on:true};sfx.grab()}}
function cMove(id,x,y){const gr=grabs[id];if(!gr)return;sfx.drag(Math.hypot(x-gr.last[0],y-gr.last[1]));pull(gr.i,(x-gr.last[0])*GAIN,(y-gr.last[1])*GAIN);gr.last=[x,y];resample();symmetrize(x>=W/2?'R':'L');gr.i=nearest(x,y)[0];heat[id].x=P[gr.i][0];heat[id].y=P[gr.i][1];dirty=true}
function drop(id){const g=grabs[id];if(g)sfx.release();if(g&&g.t==='bend'&&RB[g.b]){resampleBr(RB[g.b]);syncKids(g.b);dirty=true}delete grabs[id];if(heat[id])heat[id].on=false;if(kind==='root'&&!Object.keys(grabs).length)prune()}
function cSmooth(x,y,r){const R=r*r,Q=P.map(p=>p.slice());let any=false;for(let i=0;i<N;i++){const d=(P[i][0]-x)**2+(P[i][1]-y)**2;if(d>R)continue;any=true;const a=P[(i-1+N)%N],b=P[(i+1)%N],w=.3*(1-d/R);Q[i][0]+=w*((a[0]+b[0])/2-P[i][0]);Q[i][1]+=w*((a[1]+b[1])/2-P[i][1])}if(any){P=Q;symmetrize(x>=W/2?'R':'L');dirty=true;sfx.brush()}}
let stretch=null;
function cTwoHand(a,b){const d=Math.hypot(a[0]-b[0],a[1]-b[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);if(!stretch){stretch={d};return}
 const f=Math.max(.98,Math.min(1.02,d/stretch.d));stretch.d=d;const c=centroid(),ux=Math.cos(ang),uy=Math.sin(ang);
 P=P.map(([x,y])=>{const al=(x-c[0])*ux+(y-c[1])*uy;return[x+(f-1)*al*ux,y+(f-1)*al*uy]});symmetrize();dirty=true}
// ---------- traits ----------
function centroid(){let x=0,y=0;P.forEach(p=>{x+=p[0];y+=p[1]});return[x/N,y/N]}
const area=Q=>{let a=0;for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
const perim=Q=>{let s=0;for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length];s+=Math.hypot(q[0]-p[0],q[1]-p[1])}return s};
function hull(Q){const s=Q.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of s){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of s.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
function traits(){const c=centroid();let sxx=0,syy=0,sxy=0;P.forEach(([x,y])=>{const a=x-c[0],b=y-c[1];sxx+=a*a;syy+=b*b;sxy+=a*b});
 const tr=sxx+syy,det=sxx*syy-sxy*sxy,q=Math.sqrt(Math.max(0,tr*tr/4-det)),l1=tr/2+q,l2=tr/2-q,A=area(P),Pe=perim(P),h=hull(P);let L=0,R=0;P.forEach(([x])=>{x<W/2?L+=W/2-x:R+=x-W/2});
 return{slender:Math.sqrt(l1/Math.max(l2,1e-6)),round:4*Math.PI*A/(Pe*Pe),lobe:1-A/area(h),rough:Pe/perim(h)-1,asym:Math.abs(L-R)/(L+R)}}
let lastKind=null,preT=0;
function leafRead(){const r=readShape();return{rules:RULES,rule:r.rule,rows:[['Length ÷ width',r.aspect.toFixed(1),(r.aspect-1)/5],['Deep lobes',r.lobes,r.lobes],['Dents on an edge',r.dents,r.dents/2],['Base notch',r.notch>=.02?'yes':'no',r.notch/.02]]}}
function readCurrent(){return kind==='leaf'?leafRead():kind==='fruit'?fruitRead():rootRead()}
function showTraits(){const s=readCurrent();if(lastRule&&lastKind===kind&&lastRule!==s.rule)sfx.rule(s.rules.indexOf(s.rule));if(s.rule!==lastRule||lastKind!==kind){clearTimeout(preT);const k=s.rule.k,kk=kind;preT=setTimeout(()=>{texSet(k);if(kk==='fruit')texSet('root_woody')},1500)}lastRule=s.rule;lastKind=kind;
 }
