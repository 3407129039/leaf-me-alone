"use strict";
// 07_garden_world.js — Scene · Garden: the world itself (sky, ground, grass, clouds, hedges, trees, stones, fiddleheads, the well and the plants at its foot).
// Part of clay_plant_garden.html, split scene by scene. The files load in order (00 → 11) and share one scope:
// a name made at the top of one file can be used in the files after it.

// ---------- v01: the garden world. Voynich palette, cel-shaded watercolour, thin iron-gall lines. Walk with WASD; at the well the camera looks down and the page turns 2D ----------
let walking=true,planting='';
const PSAY=k=>{const c=camOn,lit='A light rises from the well,\nand your plant rises with it.';return({pl_desc:lit,pl_wait:c?'Your plant rises in the light.\nPinch to take it in your hand.':'Your plant rises in the light.\nClick to take it in your hand.',
 pl_walk:'Carry it gently.\nThere is bare earth waiting.',pl_aim:c?'Carry it over the hole in the earth,\nand keep pinching there to set it in.':'Carry it over the hole in the earth,\nthen press and hold there to plant it.',pl_sink:'Into the earth.',pl_root:'It takes root first.',
 pl_draw:c?'Pinch above the sprout and lift your hand:\nthe stem follows.':'Drag upward from the sprout:\nthe stem follows your line.',pl_bloom:'Leaves along the stem, then fruit.',
 pl_end:c?'It has taken root in the garden.\nThumbs up to walk on.':'It has taken root in the garden.\nClick to walk on.',pl_back:'It has taken root in the garden.'})[k]||''};
const PHINTS={cam:{pl_wait:[['pinch','Pinch to take']],pl_walk:[['pinch','Keep it in hand']],pl_aim:[['pinch','Hold over the hole']],pl_draw:[['pinch','Pinch & lift']],pl_end:[['keep','Thumbs up']]},
 mouse:{pl_wait:[['drag','Click to take']],pl_walk:[['drag','Move to carry']],pl_aim:[['drag','Hold over the hole']],pl_draw:[['pinch','Drag upward']],pl_end:[['keep','Click to go on']]}};
// (was the start of the garden-world function: its body now runs at the top level of these scripts)
const cv=$('world');/* the world canvas is always there */
// aerial perspective for the lit (three.js) materials: the same curve as fogK below, with the colour drained before it fades into the haze
T.ShaderChunk.fog_fragment=T.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );','fogFactor*=0.85;float airL=dot(gl_FragColor.rgb,vec3(.299,.587,.114));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(airL),fogFactor*.6);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min((matchMedia('(pointer:coarse)').matches?1.5:2),devicePixelRatio||1));   /* phones: 1.5, to stay inside their memory */
const S=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,500);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const col=h=>new T.Color(h),VG=(x,y,z)=>new T.Vector3(x,y,z);
const HOR=col(0xE4D0AE),PAPER=col(0xEFE6D2);
const U={uTime:{value:0},uL:{value:VG(-.42,.85,.32).normalize()},uInk:{value:col(0x3b2a1e)},uRes:{value:new T.Vector2(1,1)},uFogC:{value:HOR.clone()},uPaper:{value:0},uWell:{value:VG(0,0,0)},uPaperC:{value:PAPER.clone()}};
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();const pr=R.getPixelRatio();U.uRes.value.set(innerWidth*pr,innerHeight*pr)}
resize();addEventListener('resize',resize);
const NOISE=`float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*wn(p);p*=2.03;a*=.5;}return s;}
float fogK(vec3 w){return 0.85*smoothstep(3.0,60.0,length(w-cameraPosition));}
// aerial perspective: greyer, then lost in the haze of the horizon
vec3 air(vec3 c,vec3 fc,float f){c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),f*.6);return mix(c,fc,f);}
vec3 paperK(vec3 c,vec3 w){return mix(c,uPaperC,uPaper*smoothstep(2.35,3.1,length(w.xz-uWell.xz)));}
// dry ink pressed onto paper: short dashes that thin out where the wash is light
vec3 dryPrint(vec3 c,float k,float dens,float seed){if(k<=0.)return c;vec2 g=gl_FragCoord.xy/2.6,id=floor(g),f=fract(g)-.5;float a=wh(id+seed)*6.283,r=wh(id*1.7+seed+3.1);
 vec2 d=vec2(cos(a),sin(a));float dash=step(abs(dot(f,vec2(-d.y,d.x))),.22)*step(abs(dot(f,d)),.5);float keep=dash*step(r,dens);
 vec3 wash=mix(c,uPaperC,.42);return mix(c,mix(wash,c*.86,keep),k);}`;
const HEAD='uniform vec3 uInk,uL,uFogC,uWell,uPaperC;uniform float uPaper,uTime;';
const MAT4=`mat4 M=modelMatrix;\n#ifdef USE_INSTANCING\nM=modelMatrix*instanceMatrix;\n#endif\n`;
const BLANK=new T.DataTexture(new Uint8Array([200,200,200,255]),1,1,T.RGBAFormat);BLANK.needsUpdate=true;
// ----- cel-shaded watercolour solid, with a teammate texture laid on triplanar and an optional dry-print stipple -----
const solidVS=`varying vec3 vN,vW;void main(){${MAT4}vN=normalize(mat3(M)*normal);vec4 w=M*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const solidFS=`${HEAD}uniform vec3 uA,uB;uniform float uSeed,uBloom,uHas,uTS,uTMix,uStip,uMarks,uFlat;uniform sampler2D uMap;varying vec3 vN,vW;${NOISE}
void main(){vec3 N=normalize(vN);float l=dot(N,uL)*.5+.5;vec3 mid=mix(uB,uA,.55),c=l>.68?uA:l>.44?mid:uB;
 if(uFlat>.5){c=paperK(mid,vW);gl_FragColor=vec4(air(c,uFogC,fogK(vW)),1.);return;}
 if(uHas>.5){vec3 an=abs(N);an/=an.x+an.y+an.z;vec3 tx=texture2D(uMap,vW.zy*uTS+uSeed).rgb*an.x+texture2D(uMap,vW.xz*uTS+uSeed).rgb*an.y+texture2D(uMap,vW.xy*uTS+uSeed).rgb*an.z;
  float lum=dot(tx,vec3(.299,.587,.114));c=mix(c*(.62+.6*lum),c*tx*1.75,uTMix);}
 vec2 tp=vW.xz*1.4+vec2(vW.y*.9,-vW.y*.6)+uSeed;c*=.92+.14*fbm(tp);
 c=mix(c,min(c*1.1+.05,vec3(1.)),smoothstep(.6,.82,fbm(tp*2.1+3.))*uBloom);
 c=dryPrint(c,uStip,.5+.45*fbm(vW.xz*1.7+vW.y*2.)-(l>.68?.18:0.),uSeed);
 if(uMarks>0.){vec3 an=abs(N);vec2 pc=an.y>an.x&&an.y>an.z?vW.xz:(an.x>an.z?vW.zy:vW.xy);vec2 gg=pc/.17,id=floor(gg),f=fract(gg)-.5;float r=wh(id+uSeed);
  if(r<uMarks){float a=wh(id*1.3+2.)*6.2831;vec2 dd=vec2(cos(a),sin(a));float al=dot(f,dd),ac=dot(f,vec2(-dd.y,dd.x))-al*al*1.6+.05;
   float m=r<uMarks*.35?smoothstep(.085,.05,length(f)):step(abs(al),.24)*smoothstep(.055,.02,abs(ac));c=mix(c,uInk,m*(l>.44?.7:.85));}}
 c*=.95+.09*wn(gl_FragCoord.xy*.45);c=paperK(c,vW);gl_FragColor=vec4(air(c,uFogC,fogK(vW)),1.);}`;
const hullVS=`uniform vec2 uRes;uniform float uPx;varying vec3 vW;void main(){${MAT4}vec4 w=M*vec4(position,1.);vW=w.xyz;vec3 n=normalize(mat3(M)*normal);
 vec4 c=projectionMatrix*viewMatrix*w,cn=projectionMatrix*viewMatrix*vec4(w.xyz+n*.1,1.);vec2 d=cn.xy/cn.w-c.xy/c.w;d=length(d)>1e-6?normalize(d):vec2(0.);
 c.xy+=d*uPx*2./uRes*c.w;gl_Position=c;}`;
const hullFS=`${HEAD}varying vec3 vW;${NOISE}void main(){vec3 c=paperK(uInk,vW);gl_FragColor=vec4(air(c,uFogC,fogK(vW)*.85),1.);}`;
const texWant=[];   // [material, texture key, colour mix]
function solid(geo,a,b,o={}){const mu={...U,uA:{value:col(a)},uB:{value:col(b)},uSeed:{value:Math.random()*40},uBloom:{value:o.bloom??.4},uHas:{value:0},uTS:{value:o.ts??.6},uTMix:{value:o.tmix??0},uStip:{value:o.stip??0},uMarks:{value:o.marks??0},uFlat:{value:o.flat?1:0},uMap:{value:BLANK}};
 const m=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:solidVS,fragmentShader:solidFS,uniforms:mu}));if(o.tex)texWant.push([m.material,o.tex]);
 const h=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:hullVS,fragmentShader:hullFS,side:T.BackSide,uniforms:{...U,uPx:{value:o.px??1}}}));
 const g=new T.Group();g.add(m,h);return g}
// ----- leaf cards: outline cut in the shader, painted with a teammate leaf texture -----
const leafVS=`uniform float uPhase,uLift,uCurl,uFold;varying vec2 vUv;varying vec3 vW;uniform float uTime;
void main(){${MAT4}vUv=uv;vec3 p=position;float y=p.y,x=p.x;p.z=uCurl*y*y+uFold*x*x+uLift*y*sin(uTime*1.7+uPhase);vec4 w=M*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const leafFS=`${HEAD}uniform float uType,uSeed,uInkW,uHas,uStip,uDirect;uniform vec3 uA,uB;uniform sampler2D uMap;varying vec2 vUv;varying vec3 vW;${NOISE}
float halfW(float y){y=clamp(y,0.,1.);
 if(uType<.5)return pow(sin(3.14159*min(1.,y*1.08)),.5)*(1.08-.72*y)*(.94+.06*sin(y*31.));          // heart, softly scalloped
 if(uType<1.5)return pow(sin(3.14159*y),1.1)*(.85+.15*abs(sin(y*19.)));                          // narrow, toothed
 return pow(sin(3.14159*y),.6)*(1.-.25*y)*(.8+.2*abs(sin(y*12.)));}                              // lobed, after the manuscript
void main(){vec2 q=vec2(vUv.x*2.-1.,vUv.y);float w=halfW(q.y),d=w-abs(q.x);if(uType<.5)d=min(d,max(q.y-.05,abs(q.x)-.16*(1.-q.y/.05)));
 if(uType>2.5){vec2 p=vec2(q.x,(q.y-.46)*2.);float an=atan(p.x,p.y),R;
  if(uType<3.5){R=.42+.5*pow(abs(cos(an*2.5)),2.6)*(1.-.55*smoothstep(1.9,3.1,abs(an)))+.035*sin(an*26.);w=.6;}   // palmate, pointed lobes, toothed
  else{R=.9+.05*sin(an*9.)-.5*smoothstep(.35,0.,abs(abs(an)-3.1416));w=.6;}                                     // round, notched at the stalk
  d=(R-length(p))*.5;}
 d+=(wn(q*vec2(8.,13.)+uSeed)-.5)*.045;if(d<0.)discard;
 vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;float l=dot(N,uL)*.5+.5;
 float iw=uInkW*(.75+.5*wn(q*vec2(5.,19.)+uSeed));
 if(d<iw){vec3 c=paperK(uInk*(.85+.35*wn(q*30.+uSeed)),vW);gl_FragColor=vec4(air(c,uFogC,fogK(vW)*.85),1.);return;}
 vec3 c=mix(uB,uA,smoothstep(0.,.45,d*2.));
 if(uHas>.5){vec3 tx=texture2D(uMap,vec2(vUv.x,vUv.y*.96+.02)).rgb;float lum=dot(tx,vec3(.299,.587,.114));c=uDirect>.5?tx*1.06:mix(c*(.55+.7*lum),c*tx*1.8,.45);}
 else{float rib=smoothstep(uInkW*.7,0.,abs(q.x))*step(q.y,.9)*step(.03,q.y);c=mix(c,uInk,rib*.8);}
 c*=1.-.16*exp(-(d-iw)*14.);c*=l>.62?1.:l>.4?.88:.77;
 c=dryPrint(c,uStip,.55+.4*fbm(q*4.+uSeed),uSeed);
 c*=.95+.09*wn(gl_FragCoord.xy*.45);c=paperK(c,vW);gl_FragColor=vec4(air(c,uFogC,fogK(vW)),1.);}`;
// Voynich palette: verdigris greens, a cold blue, yellow ochre, red lead, all a little faded
const PAL={vgreen:[0x7fa06c,0x4c7350],vdeep:[0x6a8e62,0x3e6247],vpale:[0xa9bd88,0x748f5c],vblue:[0x7d93a8,0x4d6479],ochre:[0xcfa865,0x9c7034],red:[0xb5644a,0x84372a]};
const card=new T.PlaneGeometry(2,1,6,16);card.translate(0,.5,0);
const TY={heart:0,narrow:1,lobed:2,palmate:3,round:4},sway=[];
function leaf3(pos,dir,nrm,len,wid,type,pal,o={}){const [a,b]=PAL[pal];
 const mat=new T.ShaderMaterial({vertexShader:leafVS,fragmentShader:leafFS,side:T.DoubleSide,extensions:{derivatives:true},
  uniforms:{...U,uType:{value:TY[type]},uA:{value:col(a)},uB:{value:col(b)},uSeed:{value:Math.random()*50},uInkW:{value:(o.ink??.0045)/(wid/2)},uHas:{value:0},uMap:{value:BLANK},uStip:{value:o.stip??0},uDirect:{value:o.direct??0},
   uPhase:{value:Math.random()*6.28},uLift:{value:o.lift??len*.04},uCurl:{value:o.curl??-len*.25},uFold:{value:o.fold??wid*.12}}});
 if(o.tex)texWant.push([mat,o.tex]);
 const m=new T.Mesh(card,mat);m.scale.set(wid/2,len,1);const y=dir.clone().normalize(),z=nrm.clone().sub(y.clone().multiplyScalar(nrm.dot(y))).normalize(),x=new T.Vector3().crossVectors(y,z);
 const g=new T.Group();g.position.copy(pos);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));g.add(m);(o.parent||S).add(g);
 sway.push({g,q0:g.quaternion.clone(),amp:o.amp??.06,ph:Math.random()*6.28});return g}
function tubeG(pts,r,a,b,px=1){const c=new T.CatmullRomCurve3(pts),g=solid(new T.TubeGeometry(c,Math.max(12,pts.length*8),r,6,false),a,b,{px,bloom:.2});S.add(g);return c}
// ----- sky: warm vellum -----
{const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uH:{value:HOR},uT:{value:col(0xF1E8D6)},uP:U.uPaper,uPC:U.uPaperC},
 vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 uH,uT,uPC;uniform float uP;varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 c=mix(uH,uT,smoothstep(0.,.45,vD.y));c=mix(c,vec3(.9,.78,.66),smoothstep(.12,0.,abs(vD.y-.05))*.3);c*=.97+.05*h(gl_FragCoord.xy);gl_FragColor=vec4(mix(c,uPC,uP),1.);}`});
 const sky=new T.Mesh(new T.SphereGeometry(300,32,16),m);sky.renderOrder=-1;S.add(sky)}
// ----- ground: a pale verdigris-and-ochre wash -----
{const g=new T.CircleGeometry(160,96);g.rotateX(-Math.PI/2);
 const m=new T.ShaderMaterial({uniforms:{...U},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HEAD}varying vec3 vW;${NOISE}void main(){vec2 p=vW.xz;vec3 c=vec3(.75,.78,.6);
  c=mix(c,vec3(.64,.7,.52),smoothstep(.5,.75,fbm(p*.18))*.8);c=mix(c,vec3(.84,.8,.62),smoothstep(.6,.8,fbm(p*.35+7.))*.7);
  c*=.94+.1*fbm(p*2.3);float r=length(p-uWell.xz);c*=1.-.2*smoothstep(2.4,1.6,r);
  c*=.95+.09*wn(gl_FragCoord.xy*.45);c=paperK(c,vW);gl_FragColor=vec4(air(c,uFogC,max(fogK(vW),smoothstep(45.,150.,length(vW-cameraPosition)))),1.);}`});
 S.add(new T.Mesh(g,m))}
const blobT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(80,60,40,.38)');g.addColorStop(1,'rgba(80,60,40,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
function blob(x,z,sx,sz=sx){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);m.scale.set(sx,sz,1);S.add(m);return m}
// ----- grass marks in iron-gall ink -----
{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.strokeStyle='#4a3f28';x.lineCap='round';x.lineWidth=2.2;
 [[22,0],[34,8],[46,-2],[78,4],[90,-4],[102,6]].forEach(([px,t])=>{x.beginPath();x.moveTo(px,60);x.quadraticCurveTo(px+t*.3,44,px+t,30+Math.abs(t));x.stroke()});
 const tex=new T.CanvasTexture(c),geo=new T.PlaneGeometry(.3,.15);geo.translate(0,.075,0);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uMap:{value:tex}},
  vertexShader:`varying vec2 vUv;varying vec3 vW;void main(){vec3 p0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float s=length(instanceMatrix[0].xyz);
   vec3 r=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));vec3 w=p0+r*position.x*s+vec3(0.,1.,0.)*position.y*s;vUv=uv;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`${HEAD}uniform sampler2D uMap;varying vec2 vUv;varying vec3 vW;${NOISE}void main(){float a=texture2D(uMap,vUv).a;if(a<.35)discard;
   float f=fogK(vW);a*=(1.-f)*(1.-uPaper*smoothstep(2.35,3.0,length(vW.xz-uWell.xz)));gl_FragColor=vec4(.29,.25,.16,a*.6);}`});
 const n=1300,im=new T.InstancedMesh(geo,mat,n),M=new T.Matrix4();
 for(let i=0;i<n;i++){const r=2.1+Math.pow(Math.random(),1.4)*40,a=Math.random()*6.283;M.makeScale(.7+Math.random()*.7,1,1);M.setPosition(Math.cos(a)*r,0,Math.sin(a)*r);im.setMatrixAt(i,M)}
 im.frustumCulled=false;S.add(im)}
// ----- clouds: vellum cut-outs with a brown ink rim -----
{function cloudTex(seed){const c=document.createElement('canvas');c.width=640;c.height=300;const x=c.getContext('2d'),B=[],R=k=>hash(seed*7.3+k);
 let px=70;while(px<560){const r=26+R(px)*40;B.push([px,250-r*.8,r]);px+=r*(.8+R(px+1)*.4)}                           // bottom row
 const top=[];for(let i=0;i<3+Math.floor(R(9)*3);i++){const q=B[1+Math.floor(R(i+20)*(B.length-2))];top.push([q[0]+(R(i+30)-.5)*40,q[1]-q[2]*(.55+R(i+40)*.4),q[2]*(.75+R(i+50)*.5)])}
 const all=B.concat(top),L=B[0][0]-B[0][2]*.5,Rr=B.at(-1)[0]+B.at(-1)[2]*.5;
 const sil=g=>{x.beginPath();all.forEach(([a,b,r])=>{x.moveTo(a+r+g,b);x.arc(a,b,r+g,0,7)});x.rect(L-g,222-g,Rr-L+2*g,28+2*g);x.fill()};
 x.fillStyle='#3b2a1e';sil(2.2);x.fillStyle='#f6efe2';sil(0);
 x.save();x.globalCompositeOperation='source-atop';const gr=x.createLinearGradient(0,90,0,250);gr.addColorStop(0,'rgba(255,252,244,0)');gr.addColorStop(1,'rgba(214,196,178,.55)');x.fillStyle=gr;x.fillRect(0,0,640,300);x.restore();
 x.strokeStyle='rgba(59,42,30,.75)';x.lineWidth=1.8;x.lineCap='round';
 top.forEach(([a,b,r],i)=>{if(R(i+70)<.45)return;const s0=Math.PI*(.62+R(i+80)*.25),s1=s0+Math.PI*(.25+R(i+90)*.3);x.beginPath();x.arc(a,b+r*.08,r*.92,s0,s1);x.stroke()});   // broken lines inside the billows
 x.fillStyle='#3b2a1e';x.fillRect(L,249,Rr-L,2.2);
 if(R(99)>.4){const wy=232-R(98)*40,wx=Rr-30;x.beginPath();x.moveTo(wx,wy);x.quadraticCurveTo(wx+50,wy-12,wx+110,wy-2);x.quadraticCurveTo(wx+55,wy+9,wx,wy+6);x.closePath();x.fillStyle='#e9e0d2';x.fill();x.lineWidth=1.6;x.strokeStyle='#3b2a1e';x.stroke()}   // a wisp trailing off
 return new T.CanvasTexture(c)}
 for(let i=0;i<9;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:cloudTex(i+1),depthWrite:false,fog:false}));const a=i/9*6.283+hash(i*3)*.4,r=175,w=46+hash(i*7)*40;sp.scale.set(w,w*.47,1);sp.position.set(Math.cos(a)*r,20+hash(i*5)*24,Math.sin(a)*r);S.add(sp)}}
// ----- far hedges and trees: verdigris and blue, printed with dry ink -----
// ----- far hedges, bushes and trees, after the reference garden: scalloped mounds, star-leaf crowns, inked like the well and the plants -----
const BL=[['vgreen','palmate'],['vblue','serrate'],['vdeep','broad'],['vpale','slender']];
const inkSolids=[];const sph=new T.SphereGeometry(1,14,10);
// a mound made of many overlapping lobes: the crease between two lobes is where the pen will draw
function mound(lobes,size,seed,flat=true){const g=new T.SphereGeometry(1,64,32),p=g.attributes.position,C=[];
 for(let i=0;i<lobes;i++){const az=hash(seed+i*1.7)*6.283,el=Math.asin(Math.min(1,hash(seed+i*3.1)*1.05-.08));C.push([VG(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),size*(.55+.9*hash(seed+i*5.3))])}
 const d=new T.Vector3();for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();let b=0;
  for(const [c,s] of C){const ang=Math.acos(Math.max(-1,Math.min(1,d.dot(c))));if(ang<s){const k=1-ang/s;b=Math.max(b,Math.sqrt(k)*s*.78)}}
  const v=d.clone().multiplyScalar(1+b);if(v.y<0)v.y*=flat?.12:.72;p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g}
const MOUNDS=[...Array(7)].map((_,k)=>mound(44+k*7,.36-.025*k,k*13.7+1));
const CROWNS=[...Array(4)].map((_,k)=>mound(56,.36,k*29.1+5,false));
// flat ink mask: one id colour per lobe, so only the outer contour of each lobe is drawn, never the bumps inside it
const SIL=[[0,0],[1,0],[0,1],[1,1]],silVS=`varying float vD;void main(){vec4 mv=viewMatrix*modelMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`;
let GID=0;   // one id per bush or tree (red), one per lobe inside it (green)
function silMat(i){return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uId:{value:new T.Vector2((GID*3+2)/255,((i&7)*30+10)/255)}},vertexShader:silVS,
 fragmentShader:`uniform vec2 uId;varying float vD;void main(){gl_FragColor=vec4(uId,vD/(vD+20.),.8);}`})}
function inked(m,id=0){m.children.forEach(c=>{if(c.material.side===T.BackSide)c.visible=false;else{c.layers.enable(1);c.userData.sil=silMat(id);inkSolids.push(c)}});return m}
function bush(x,z,s,k){GID++;const g=new T.Group(),n=1+Math.floor(hash(k*7.7)*2.2);
 for(let i=0;i<n;i++){const [p,t]=BL[(k+i)%BL.length],[a,b]=PAL[p],m=inked(solid(MOUNDS[(k*3+i)%MOUNDS.length],a,b,{flat:1}),k+i);
  const sc=s*(.75+.4*hash(k+i*3.3));m.scale.set(sc*(1.2+.3*hash(k*2+i)),sc*.78,sc);m.position.set((i-(n-1)/2)*s*1.1+(hash(k*9+i)-.5)*s*.5,0,(hash(k*4+i)-.5)*s*.8);m.rotation.y=hash(k*6+i)*6.283;g.add(m)}
 g.position.set(x,0,z);g.rotation.y=Math.atan2(x,z);S.add(g);blob(x,z,s*3.4,s*2.6);return g}
for(let i=0;i<44;i++){const a=i/44*6.283+hash(i*2.2)*.08,r=24+hash(i*5.1)*16;bush(Math.cos(a)*r,Math.sin(a)*r,2+hash(i*8.8)*2.6,i)}
for(let i=0;i<9;i++){const a=hash(i*3.3+40)*6.283,r=11+hash(i*7.1+40)*16;bush(Math.cos(a)*r,Math.sin(a)*r,.6+hash(i+40)*.8,i+50)}
// star leaves for the crowns, instanced: six narrow leaves around every point
const starMats={};function starMat(pal){if(starMats[pal])return starMats[pal];const [a,b]=PAL[pal];
 return starMats[pal]=new T.ShaderMaterial({vertexShader:leafVS,fragmentShader:leafFS,side:T.DoubleSide,extensions:{derivatives:true},
  uniforms:{...U,uType:{value:1},uA:{value:col(a)},uB:{value:col(b)},uSeed:{value:Math.random()*50},uInkW:{value:.09},uHas:{value:0},uMap:{value:BLANK},uStip:{value:.15},uDirect:{value:0},
   uPhase:{value:0},uLift:{value:.01},uCurl:{value:-.06},uFold:{value:.02}}})}
function tree(x,z,h,kind,seed){GID++;const g=new T.Group();g.position.set(x,0,z);S.add(g);
 // trunk: tapered, a little bent, flaring into the ground
 const tg=new T.CylinderGeometry(.13,.28,h,14,16);tg.translate(0,h/2,0);const tp=tg.attributes.position,lean=(hash(seed)-.5)*.9,lz=(hash(seed+1)-.5)*.5;
 for(let i=0;i<tp.count;i++){const y=tp.getY(i),t=y/h,f=1+Math.max(0,.14-t)*5;tp.setXYZ(i,tp.getX(i)*f+lean*t*t,y,tp.getZ(i)*f+lz*t*t)}tg.computeVertexNormals();
 g.add(inked(solid(tg,0x8f8aa0,0x5f5a72,{flat:1}),7));
 const top=VG(lean,h,lz),pts=[];const nc=kind==='star'?6:7;
 for(let i=0;i<nc;i++){const a=i/nc*6.283+hash(seed+i)*.8,r=i?1.1+hash(seed+i*2)*.7:0,s=(kind==='star'?1.5:1.75)*(.75+.4*hash(seed+i*3));
  const [p,t]=BL[(seed+i)%BL.length],[ca,cb]=PAL[kind==='star'?(i%2?'vdeep':'vblue'):p];
  const m=inked(solid(CROWNS[(seed+i)%CROWNS.length],ca,cb,{flat:1}),i);
  const c=top.clone().add(VG(Math.cos(a)*r,(i?-.5:.6)+hash(seed+i*4)*.8,Math.sin(a)*r));m.scale.set(s*1.05,s*.9,s);m.position.copy(c);m.rotation.y=hash(seed+i*9)*6;g.add(m);pts.push([c,s])}
 if(kind==='star'){const mats=['vdeep','vblue','vgreen'],per=[];mats.forEach(()=>per.push([]));
  pts.forEach(([c,s],ci)=>{for(let j=0;j<12;j++){const az=hash(seed*3+ci*17+j)*6.283,el=-.15+hash(seed*5+ci*11+j)*1.5,n=VG(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),
    p=c.clone().add(n.clone().multiply(VG(s*1.12,s*.82,s)).multiplyScalar(1.22));const[t1,t2]=perp(n);const L=.55+.25*hash(ci+j);
    for(let k=0;k<6;k++){const a=k/6*6.283+j,Y=t1.clone().multiplyScalar(Math.cos(a)).addScaledVector(t2,Math.sin(a)).addScaledVector(n,.25).normalize(),Z=n.clone().addScaledVector(Y,-n.dot(Y)).normalize(),X=new T.Vector3().crossVectors(Y,Z);
     per[(ci+j)%3].push(new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new T.Matrix4().makeBasis(X,Y,Z)).multiply(new T.Matrix4().makeScale(L*.2,L,1)))}}});
  per.forEach((list,k)=>{const im=new T.InstancedMesh(card,starMat(mats[k]),list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;g.add(im)})}
 blob(x,z,h*.9,h*.75)}
[[-16,-22,5.5,'star'],[19,-18,6.5,'round'],[24,9,5,'star'],[-23,12,6,'round'],[-6,-31,7,'star'],[12,-26,4.5,'round'],[-27,-8,5,'star']].forEach(([x,z,h,k],i)=>tree(x,z,h,k,i*11+3));
// ----- standing stones: red lead and ochre -----
const rocks=[];
function rock(x,z,w,h,k){const g=new T.SphereGeometry(1,9,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=VG(p.getX(i),p.getY(i),p.getZ(i)),s=1+.16*Math.sin(v.x*3.1+x)*Math.cos(v.z*2.7+z)+.08*Math.sin(v.y*5.);v.multiplyScalar(s);v.y=Math.max(v.y,-.35);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
 const [a,b]=PAL[k?'ochre':'red'],m=solid(g,a,b,{px:1.1,bloom:.35,tex:'fruit_smooth',ts:.5,tmix:0,stip:.25});m.scale.set(w,h,w*.75);m.position.set(x,h*.32,z);m.rotation.y=Math.random()*3;S.add(m);blob(x+.2,z+.2,w*3,w*2.4);rocks.push([x,z,w*1.05])}
[[7,-9,.9,1.8,0],[-9,-6,1.3,2.6,1],[12,5,.6,1.1,0],[-6,10,.8,1.4,1],[3,15,1.1,2.1,0],[-15,-1,.7,1.2,1],[16,-3,1.2,2.4,0]].forEach(a=>rock(...a));
// ----- fiddleheads -----
function fiddle(x,z,h,s=1){const pts=[VG(x,0,z),VG(x+.02*s,h*.5,z),VG(x+.06*s,h*.85,z)];for(let i=0;i<=22;i++){const t=i/22,a=t*5.6,r=.13*s*(1-t*.8)*h;pts.push(VG(x+.06*s+Math.sin(a)*r*s,h*.85+.13*h*(1-Math.cos(a))*(1-t*.6),z))}tubeG(pts,.012*h,0x7fa06c,0x4c7350,1)}
[[2.9,2.1,.7],[-2.6,2.7,.55,-1],[6,4,.9],[-4,-5,.8,-1],[9,-2,.6],[-8,3,.75]].forEach(([x,z,h,s])=>fiddle(x,z,h,s));
const moteTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,250,236,1)');g.addColorStop(.45,'rgba(255,248,232,.75)');g.addColorStop(1,'rgba(255,248,232,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();
function moteSet(n,size,rmin,rmax,hmax){const pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=rmin+Math.pow(Math.random(),.8)*(rmax-rmin);pos.set([Math.cos(a)*r,.1+Math.random()*hmax,Math.sin(a)*r],i*3)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const p=new T.Points(geo,new T.PointsMaterial({size,map:moteTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(p);p.userData.h=hmax;return p}
const MOTES=[moteSet(130,.022,2,26,6),moteSet(80,.055,1.8,18,4.5),moteSet(40,.12,1.8,10,3.2),moteSet(16,.26,1.8,5,2.4)];
// ----- the well -----
const WR=1.25,WO=1.62,WH=.86;U.uWell.value.set(0,WH,0);
function ringStone(a0,a1,r0,r1,h,y){const s=new T.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:h-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:3,curveSegments:8});geo.rotateX(-Math.PI/2);geo.translate(0,y+.03,0);return geo}
const well=new T.Group();S.add(well);
for(let k=0;k<2;k++){const n=14,span=6.283/n,off=k*span/2;for(let i=0;i<n;i++){const a0=i*span+off+.012,a1=(i+1)*span+off-.012,ro=WO-k*.05+(Math.random()-.5)*.04;
 const jit=(h,j)=>col(h).offsetHSL(0,0,j).getHex(),j=(Math.random()-.5)*.07;well.add(solid(ringStone(a0,a1,WR,ro,.43,k*.43),jit(k?0xddd1bb:0xd0c3aa,j),jit(k?0xa8957a:0x98846a,j),{px:1.2,bloom:.35,tex:'fruit_smooth',ts:1.1,tmix:0,stip:.32}))}}
const uFwd={value:new T.Vector2(0,-1)};
{const m=new T.ShaderMaterial({uniforms:{...U,uFwd},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HEAD}uniform vec2 uFwd;varying vec3 vW;${NOISE}
 float ring(vec2 p,vec2 c,float R,float w){return smoothstep(w,0.,abs(length(p-c)-R));}
 void main(){vec2 p=vW.xz-uWell.xz;float r=length(p)/1.25,a=atan(p.y,p.x),t=uTime;
  vec3 c=mix(vec3(.80,.86,.85),vec3(.62,.72,.73),smoothstep(.45,1.,r));                           // pale water, darker under the wall
  c*=1.-.22*smoothstep(.55,1.,r)*(.5+.5*dot(normalize(p+1e-4),vec2(-.7,.35)));
  c+=.05*(fbm(p*3.2+vec2(t*.15,-t*.11))-.5);
  // your reflection: head and shoulders seen from above, blurred and trembling with the ripples
  vec2 f=normalize(uFwd),sd=vec2(-f.y,f.x),q=vec2(dot(p,sd),dot(p,f));q+=.012*vec2(sin(r*38.-t*2.2),cos(r*31.-t*1.7));
  float head=length((q-vec2(0.,-.05))/vec2(1.,1.15))-.21,body=length((q-vec2(0.,-.62))/vec2(1.,.55))-.56;
  float k=.12,sdf=min(head,body)-k*max(0.,1.-abs(head-body)/k)*.25;
  float fig=(1.-smoothstep(-.06,.2,sdf))*(.8+.08*sin(t*.7));c=mix(c,c*vec3(.42,.47,.54),fig*.8);
  // ripples: broken white arcs, like a brush laid on water
  float rr=0.,d=length(p);
  for(int i=0;i<4;i++){float fi=float(i),cyc=t/7.5+fi*.25,age=fract(cyc),id=floor(cyc),R=.06+age*1.12;
   float k=2.+mod(fi+id,3.),u=fract(a/6.2831853*k+fi*.37+id*.61),L=.58+.12*wh(vec2(id,fi)),seg=step(u,L)*sin(3.14159*clamp(u/L,0.,1.));
   float w=(.003+.017*seg)*(1.-.5*age);
   rr+=smoothstep(w,w*.25,abs(d-R))*seg*smoothstep(0.,.08,age)*(1.-smoothstep(.6,1.,age));}
  c=mix(c,vec3(.97,.96,.92),clamp(rr,0.,1.)*.85);
  c*=.95+.09*wn(gl_FragCoord.xy*.45);gl_FragColor=vec4(air(c,uFogC,fogK(vW)),1.);}`});
 const w=new T.Mesh(new T.CircleGeometry(WR+.01,96),m);w.rotation.x=-Math.PI/2;w.position.y=.42;well.add(w)}
blob(0,0,5.4,5.4);
const inkStones=inkSolids;well.traverse(o=>{if(!o.isMesh||!o.material.isShaderMaterial)return;if(o.material.side===T.BackSide){o.visible=false;return}if(o.material.vertexShader===solidVS){inkStones.push(o);o.layers.enable(1)}});
// ivy pressed flat against the outside wall, never through it
function ivy(a0,spread,h){const pts=[];for(let i=0;i<=10;i++){const t=i/10,a=a0+Math.sin(t*4.2)*spread*.5,y=t*h;pts.push(VG(Math.cos(a)*(WO+.07),y,Math.sin(a)*(WO+.07)))}
 const c=tubeG(pts,.011,0x6a8e62,0x3e6247,.9);
 for(let i=1;i<12;i++){const t=i/12,p=c.getPointAt(t),out=VG(p.x,0,p.z).normalize(),side=VG(-out.z,0,out.x).multiplyScalar(i%2?1:-1);
  leaf3(VG(0,0,0).add(out.clone().multiplyScalar(WO+.085)).setY(p.y),side.clone().add(VG(0,.7+Math.random()*.4,0)),out,.12+Math.random()*.05,.11+Math.random()*.04,'heart',i%3?'vgreen':'vdeep',{amp:.03,curl:0,fold:0,lift:0,tex:'cordate'})}}
ivy(.5,.5,WH-.08);ivy(2.35,.4,.62);ivy(3.9,.6,WH-.1);ivy(5.3,.35,.5);
// white puffs on thin stems
function puff(x,z,h){tubeG([VG(x,0,z),VG(x+.03,h*.5,z),VG(x+.01,h,z)],.007,0x7fa06c,0x4c7350,.8);const m=solid(sph,0xf6eedb,0xd6c6a6,{px:1,bloom:.2});m.scale.setScalar(.045);m.position.set(x+.01,h+.02,z);S.add(m);sway.push({g:m,puff:true,y0:h+.02,ph:Math.random()*6})}
[[2.1,.7,.42],[2.2,.9,.36],[-.4,2.15,.5],[-2.05,-1.0,.4],[-2.15,-.8,.33],[.7,-2.15,.45]].forEach(a=>puff(...a));
// fallen leaves in the grass, painted with the teammate leaf textures
const LT=['cordate','broad','slender','palmate','serrate','parallel'];
for(let i=0;i<26;i++){const a=Math.random()*6.283,r=3.3+Math.random()*16,p=VG(Math.cos(a)*r,.015,Math.sin(a)*r),d=VG(Math.random()-.5,0,Math.random()-.5),l=.25+Math.random()*.35,ty=['heart','lobed','narrow'][i%3];
 leaf3(p,d,VG(0,1,0),l,ty==='narrow'?l*.35:l*.7,ty,['vgreen','vpale','ochre','vdeep','red'][i%5],{amp:0,curl:.04,fold:l*.05,lift:0,tex:LT[i%6],stip:i%2?.5:0})}
// ----- plants at the foot of the well, grown with the sculpting page's own pipeline -----
// Each one is a leaf outline, a fruit outline and a root drawn the way a visitor would, read by the same rules to pick its texture,
// built by buildLeaf / buildFruit / buildRoot, assembled by buildPlant, and inked by the same screen-space pass.
const AIR=new T.Fog(HOR.getHex(),3.0,60.0);S.fog=AIR;
const SP=new T.Scene();SP.fog=AIR;
SP.add(new T.HemisphereLight(0xfbf6e8,0x8a8a6a,.75));{const k=new T.DirectionalLight(0xffffff,1.0);k.position.set(-2,4,1.6);SP.add(k);const r=new T.DirectionalLight(0xf3eee0,.3);r.position.set(3,1,-3);SP.add(r)}
const rtW=new T.WebGLRenderTarget(4,4);
const inkW=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
 uniforms:{tM:{value:rtW.texture},px:{value:new T.Vector2(1/4,1/4)},uK:{value:4.6},uPR:{value:1},uInk:{value:new T.Color(0x3b2a1e)},uHaze:{value:HOR.clone()}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float uK,uPR;uniform vec3 uInk,uHaze;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 sp=vUv/px;vec4 c0=texture2D(tM,vUv);float dep=c0.a>.5?c0.b:0.;
  if(dep==0.){for(int i=0;i<8;i++){float a=6.2831853*float(i)/8.;vec4 q=texture2D(tM,vUv+vec2(cos(a),sin(a))*5.*uPR*px);if(q.a>.5)dep=max(dep,q.b);}}
  if(dep==0.){gl_FragColor=vec4(0.);return;}
  float wpx=clamp(uK/max(20.*dep/max(1.-dep,.01),.3),.7,4.)*uPR;                 // the pen width in pixels, in proportion to how near the plant is
  float n1=vn(sp*.011),n2=vn(sp*.06+7.),n3=vn(sp*.35+3.),r=wpx*(.45+1.1*n1);
  vec2 uv=vUv+(vec2(vn(sp*.025),vn(sp*.025+9.))-.5)*2.*wpx*px;
  vec4 c=texture2D(tM,uv);float cc=step(.5,c.a),amin=cc,amax=cc,nd=0.;
  for(int i=0;i<12;i++){float a=6.2831853*float(i)/12.;vec4 q=texture2D(tM,uv+vec2(cos(a),sin(a))*r*px);float qc=step(.5,q.a);amin=min(amin,qc);amax=max(amax,qc);
   if(qc>.5&&cc>.5){float d=length(q.rg-c.rg)+abs(q.b-c.b)*.5;
    if(q.a<.9&&c.a<.9)d=abs(q.r-c.r)>.004||abs(q.g-c.g)>.02?1.:0.;   // flat lobes: a line only where one lobe meets another, never inside one   // flat lobes: ink only where one lobe really stands in front of another
    nd=max(nd,d);}}
  float ink=max(amax-amin,smoothstep(.3,.6,nd)*.75);ink*=.7+.3*smoothstep(.25,.65,n2);ink*=.85+.15*n3;
  float fa=0.85*smoothstep(3.0,60.0,20.*dep/max(1.-dep,.001));   // aerial perspective: far lines grow faint and take the haze's colour
  gl_FragColor=vec4(mix(uInk,uHaze,fa*.7),clamp(ink,0.,1.)*.95*(1.-fa*.8));}`});
const occl=new T.MeshBasicMaterial({color:0x000000,transparent:false,opacity:0});
const nrmM=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying vec3 vNv;varying float vD;void main(){${MAT4}vec4 mv=viewMatrix*M*vec4(position,1.);vNv=normalize(mat3(viewMatrix)*mat3(M)*normal);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vNv;varying float vD;void main(){vec3 n=normalize(vNv);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n.xy*.5+.5,vD/(vD+20.),1.);}`});
const inkQ=new T.Scene();{const q=new T.Mesh(new T.PlaneGeometry(2,2),inkW);q.frustumCulled=false;inkQ.add(q)}
function sizeInkW(){const pr=R.getPixelRatio(),w=Math.round(innerWidth*pr),h=Math.round(innerHeight*pr);rtW.setSize(w,h);inkW.uniforms.px.value.set(1/w,1/h);inkW.uniforms.uPR.value=pr}
sizeInkW();addEventListener('resize',sizeInkW);
const noMask=[];   // things that must not take part in the mask pass (sprites, points, billboards)
S.traverse(o=>{if(o.isSprite||o.isPoints||o.isInstancedMesh)noMask.push(o)});
// outlines, after the manuscript: leaves with lobes, notches and teeth; fruits with a waist; tap and storage roots
function leafOutline(kind,rs){const cx=W/2,cy=H/2,a=H*.36,out=[];
 for(let i=0;i<N;i++){const t=i/N*2*Math.PI,s=Math.sin(t),c=Math.cos(t);let x,y;
  if(kind==='palmate'){const th=t,r=a*(.5+.5*Math.pow(Math.abs(Math.cos(2.5*th)),1.4))*(1-.25*Math.exp(-Math.pow((Math.abs(th-Math.PI))/.35,2)));x=cx+r*Math.sin(th);y=cy-r*Math.cos(th)*.95}
  else{let b=W*({broad:.17,cordate:.2,slender:.075,serrate:.12,comb:.16}[kind]||.15),w=b*Math.pow(Math.abs(s),kind==='cordate'?.6:.9)*(1-(kind==='cordate'?-.15:.35)*c);
   if(kind==='serrate')w*=1+.09*Math.abs(Math.sin(t*16+rs));
   if(kind==='comb')w*=.42+.58*Math.pow(Math.abs(Math.sin(t*6.5+rs)),.6);
   y=cy-a*c;if(kind==='cordate')y-=a*.16*Math.exp(-Math.pow((t-Math.PI)/.3,2));x=cx+Math.sign(s)*w}
  out.push([x,y])}return out}
function fruitOutline(kind){const cx=W/2,cy=H*.52,a=H*.29,b=H*(kind==='long'?.17:.24),out=[];
 for(let i=0;i<N;i++){const t=i/N*2*Math.PI,s=Math.sin(t),c=Math.cos(t);let w=b*Math.pow(Math.abs(s),.8)*(1-.07*c);
  if(kind==='gourd')w*=1-.32*Math.exp(-Math.pow((c-.25)/.22,2));if(kind==='flat')w*=1.25;out.push([cx+Math.sign(s)*w,cy-a*c*(kind==='flat'?.7:1)])}return out}
function rootBranches(kind,rs){RB=[];addBr(-1,0,Math.PI/2,H*(kind==='fibrous'?.4:.6),0);
 const n=kind==='fibrous'?8:kind==='tuber'?3:4;for(let k=0;k<n;k++){const side=k%2?1:-1;addBr(0,H*(.1+.42*k/n),Math.PI/2+side*(.6+.5*hash(k+rs)),H*(.14+.12*hash(k*3+rs)),.4)}
 if(kind==='tuber'){const b=RB[0];b.sw=b.sw.map((v,k)=>1+1.4*Math.exp(-Math.pow((k-b.sw.length*.35)/(b.sw.length*.18),2)))}}
const LEAVES=['palmate','cordate','serrate','comb','broad','slender'],FRUITS=['gourd','round','long','flat'],ROOTS=['tuber','woody','fibrous'];
const FCOL=[[.53,.22,.66],[.03,.34,.6],[.1,.4,.62],[.36,.2,.6]];      // faded blue, red lead, ochre, verdigris: hue, saturation, lightness
const WPL=[];   // the grown plants: {o, base, ph}
async function growOne(i){const rs=i*7.3,sv={P,RB,fc:fruitColor.clone(),form:plantForm,dens,fsz};
 window.__growing=(window.__growing||0)+1;   // the clay on the sculpt page must not show these borrowed outlines
 try{P=leafOutline(LEAVES[i%LEAVES.length],rs);const lr=readShape().rule,ltx=await texSet(lr.k);P=leafOutline(LEAVES[i%LEAVES.length],rs);const leaf=buildLeaf(lr,ltx);
  const [h,s,l]=FCOL[i%FCOL.length];fruitColor.setHSL(h,s,l).convertSRGBToLinear();P=fruitOutline(FRUITS[i%FRUITS.length]);const fr=fruitRead().rule,ftx=await texSet(fr.k),stx=await texSet('root_woody');
  P=fruitOutline(FRUITS[i%FRUITS.length]);fruitColor.setHSL(h,s,l).convertSRGBToLinear();const fruit=buildFruit(fr,ftx,stx);
  rootBranches(ROOTS[i%ROOTS.length],rs);const rr=rootRead().rule,rtx=await texSet(rr.k);rootBranches(ROOTS[i%ROOTS.length],rs);const root=buildRoot(rr,rtx);
  parts.leaf=leaf;parts.fruit=fruit;parts.root=root;plantForm=[1,2,4,2,1,4,2,1,4][i%9];dens=.45+.35*hash(rs);fsz=.3+.35*hash(rs+1);
  const pl=buildPlant();
  // muted, like the manuscript: soften every material a little
  pl.traverse(o=>{if(o.material&&o.material.color&&!o.material.userData.muted){o.material.color.multiply(new T.Color(.86,.87,.78));o.material.userData.muted=true}});
  pl.userData.leafProto=leaf;
  // what this plant's own build read, kept raw so the judges can score it for real
  // rather than borrow another plant's reading (96_real_scores.js turns it into traits)
  try{pl.userData.rawTraits={form:plantForm,rootK:rr.k,leafK:lr.k,fsz,hue:h,sat:s};
   let wid=0,area=0;RB.forEach(b=>{const step=b.p.length>1?brLen(b)/(b.p.length-1):0;
    b.p.forEach((q,i)=>{const r=Math.max(3,rad(b,i));if(r>wid)wid=r;area+=r*2*step})});
   pl.userData.root_evidence={segments:RB.length,widest:+(wid*2/W).toFixed(3),fill:+(area/(W*H)).toFixed(3)}}
  catch(e){}
  return pl}
 finally{window.__growing--;dirty=true;P=sv.P;RB=sv.RB;fruitColor.copy(sv.fc);plantForm=sv.form;dens=sv.dens;fsz=sv.fsz;delete parts.leaf;delete parts.fruit;delete parts.root}}
window.__wellPlantsDone=(async()=>{const n=9;for(let i=0;i<n;i++){let pl;try{pl=await growOne(i)}catch(e){console.warn('garden plant',e);continue}
 const inner=pl.children[0],k=plantForm,form=[1,2,4,2,1,4,2,1,4][i%9],sc=form===1?.42:form===2?.36:.5;
 const holder=new T.Group();holder.add(pl);pl.rotation.x=0;
 holder.userData.rawTraits=pl.userData.rawTraits;holder.userData.root_evidence=pl.userData.root_evidence;   // the judges read the holderpl.scale.setScalar(sc);pl.position.set(0,-inner.position.y*sc+.02,0);
 const bb=new T.Box3().setFromObject(holder),half=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2;
 const a=i/n*6.283+.35,r=WO+.08+half*.85;holder.position.set(Math.cos(a)*r,0,Math.sin(a)*r);holder.rotation.y=Math.random()*6.283;
 SP.add(holder);blob(holder.position.x,holder.position.z,half*1.6,half*1.6);WPL.push({o:holder,ph:Math.random()*6.28,ry:holder.rotation.y});
 if([0,2,5,7].includes(i))climb(a,r,i%2?1:-1,.7+.35*hash(i*5),pl.userData.leafProto)}})();
function climb(a0,r0,dir,span,L){const pts=[],g=new T.Group();
 for(let k=0;k<=4;k++){const t=k/4,r=r0*.92+(WO+.08-r0*.92)*t,a=a0+dir*.04*t;pts.push(VG(Math.cos(a)*r,.025,Math.sin(a)*r))}               // along the ground to the wall
 for(let k=1;k<=7;k++){const t=k/7,a=a0+dir*(.04+.2*t)+.025*Math.sin(t*8),r=WO+.075;pts.push(VG(Math.cos(a)*r,.025+t*(WH-.08),Math.sin(a)*r))}   // up the outside wall
 const a1=a0+dir*.27;pts.push(VG(Math.cos(a1)*(WO+.04),WH+.035,Math.sin(a1)*(WO+.04)));                                                  // over the lip
 const n=Math.round(span/.05);for(let k=1;k<=n;k++){const t=k/n,a=a1+dir*span*t,r=(WR+WO-.05)/2+.06*Math.sin(t*6+a0);pts.push(VG(Math.cos(a)*r,WH+.02,Math.sin(a)*r))}   // along the rim
 const cur=new T.CatmullRomCurve3(pts,false,'centripetal'),P2=cur.getPoints(160),rr=P2.map((_,k)=>.014-.008*k/P2.length),dk=P2.map(()=>0);closeEnd(P2,rr,dk);
 g.add(new T.Mesh(sweep(P2,rr,8,1/(2*Math.PI*.014),dk),stemMat));
 if(L){const src=L.children[0],geo=L.userData.low||src.geometry,b=L.userData.base,cnt=Math.round(span*18)+8;
  for(let k=0;k<cnt;k++){const t=.12+.86*k/cnt,p=cur.getPointAt(t),tg=cur.getTangentAt(t),onTop=p.y>WH-.01,out=VG(p.x,0,p.z).normalize();
   const nrm=onTop?VG(0,1,0):out,side=new T.Vector3().crossVectors(nrm,tg).normalize().multiplyScalar(k%2?1:-1),Y=side.clone().addScaledVector(tg,.5).addScaledVector(onTop?VG(0,0,0):VG(0,1,0),.4).normalize();
   let Z=nrm.clone().addScaledVector(Y,-nrm.dot(Y)).normalize();const X=new T.Vector3().crossVectors(Y,Z),size=.09+.06*hash(k*3.1+a0),s=size/L.userData.len;
   const at=p.clone().addScaledVector(nrm,.022);const M=new T.Matrix4().makeTranslation(at.x,at.y,at.z).multiply(new T.Matrix4().makeBasis(X,Y,Z)).multiply(new T.Matrix4().makeScale(s,s,s)).multiply(new T.Matrix4().makeTranslation(-b.x,-b.y,-b.z));
   const m=new T.Mesh(geo,src.material);m.matrixAutoUpdate=false;m.matrix.copy(M);g.add(m)}}
 SP.add(g)}
// teammate textures arrive through the same packs as the sculpting page
[...new Set(texWant.map(w=>w[1]))].forEach(k=>texSet(k).then(r=>{if(!r||!r.map)return;r.map.wrapS=r.map.wrapT=T.RepeatWrapping;r.map.needsUpdate=true;
 texWant.forEach(([m,kk])=>{if(kk===k){m.uniforms.uMap.value=r.map;m.uniforms.uHas.value=1}})}));
