"use strict";
// 12_garden_judges.js — The garden's side of the judges: a ring of light under the plant the pointer rests on (it sways, see
// 10_garden_render_loop.js), and scores for the plants that were not in the books: the nine at the foot of the well and
// every plant a visitor makes and plants. The four judges score them the way they score the library: the plant's
// own traits are measured and the fitted models are run (96_real_scores.js), so a new plant can be opened, read and
// argued over like any other. Only a plant with nothing measurable falls back to the old invented reading.
(()=>{
const API=window.__gardenAPI;if(!API)return;
// ---- the ring of light
const halo=new T.Mesh(new T.RingGeometry(.5,.72,64),new T.MeshBasicMaterial({map:moteTex,color:0xfff0c8,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
halo.rotation.x=-Math.PI/2;halo.position.y=.03;S.add(halo);noMask.push(halo);
let haloOn=null,haloA=0,haloR=1;
API.hoverPlant=o=>{let top=o;while(top&&top.parent&&top.parent!==SP)top=top.parent;
 if(haloOn&&haloOn!==top)haloOn.userData.hov=0;haloOn=top||null;
 if(haloOn){haloOn.userData.hov=1;const b=new T.Box3().setFromObject(haloOn);haloR=Math.max(.35,Math.min(1.6,Math.max(b.max.x-b.min.x,b.max.z-b.min.z)*.55))}};
(function tick(){requestAnimationFrame(tick);const t=performance.now()/1000;haloA+=((haloOn?1:0)-haloA)*.12;halo.visible=haloA>.01;
 if(haloOn){const p=new T.Vector3().setFromMatrixPosition(haloOn.matrixWorld);halo.position.x=p.x;halo.position.z=p.z}
 halo.scale.setScalar(haloR*(1+.07*Math.sin(t*3)));halo.material.opacity=haloA*(.55+.2*Math.sin(t*3))})();
// ---- scores for plants grown here
const META=window.JURY_META,LINES=window.JURY_LINES||{};
function rnd(seed){let s=seed>>>0||1;return()=>(s=Math.imul(s^s>>>15,2246822507)+0x6D2B79F5>>>0)/4294967296}
function gauss(r){return Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r())}
function scoreOf(k,name,who,seed,o){if(!META||!window.__jury)return;
 // a real reading where the plant's own traits can be measured: the four the fitted judges take
 const RS=window.__realScore;
 if(RS){const u=(o&&o.userData)||{},rw=u.rawTraits,
   t=rw?RS.traitsOf(rw.form,rw.rootK,rw.leafK,rw.fsz,rw.hue,rw.sat):(u.traits||RS.traitsNow());
  if(t&&(t.leaf||t.fruit_col)){const e=RS.entryFor(t,name,who,u.root_evidence);
   window.__jury.add(k,e);return}}
 // nothing measurable (a plant with no sculpted organs): an invented reading, as before
 const r=rnd(seed),D0=window.JURY,keys=Object.keys(D0).filter(x=>D0[x].book!=='garden'),like=D0[keys[Math.floor(r()*keys.length)]];
 const dims=META.dims.map(d=>d.id),regs=META.regions.map(x=>x.id),e={book:'garden',name,label:name,who,traits:like.traits,nearest:like.nearest,root_evidence:like.root_evidence,r:{},spread:{},extremes:{}};
 const base={edible:gauss(r)*.45,medicinal:gauss(r)*.45,toxic:gauss(r)*.45-.15};
 regs.forEach(g=>{e.r[g]={};dims.forEach((d,di)=>{const lo=base[d]+gauss(r)*.42,odds=Math.exp(lo),bucket=odds>=1.6?0:odds>=1.1?1:odds>=.75?2:3,L=LINES[g]||[];
   const z={root:+(gauss(r)*.4).toFixed(3),leaf:+(gauss(r)*.4).toFixed(3),fruit:+(gauss(r)*.4).toFixed(3)},top=Object.keys(z).sort((a,b)=>Math.abs(z[b])-Math.abs(z[a]))[0];
   e.r[g][d]={odds:+odds.toFixed(3),p:null,base:null,z,top,say:L[di*4+bucket]||L[0]||''}})});
 dims.forEach(d=>{const lo=regs.map(g=>Math.log(e.r[g][d].odds)),m=lo.reduce((a,b)=>a+b)/lo.length;e.spread[d]=+Math.sqrt(lo.reduce((a,b)=>a+(b-m)**2,0)/lo.length).toFixed(3)*2;
  const hi=regs[lo.indexOf(Math.max(...lo))],lw=regs[lo.indexOf(Math.min(...lo))];e.extremes[d]=[hi,lw]});
 window.__jury.add(k,e)}
function enlist(o,k,name,who,seed){o.userData.plantKey=k;(window.__LIBPROTO||(window.__LIBPROTO={}))[k]=o;scoreOf(k,name,who,seed,o)}
// the nine at the well, once they have grown
(window.__wellPlantsDone||Promise.resolve()).then(()=>{let i=0;for(const w of WPL){if(w.o.userData.plantKey)continue;i++;enlist(w.o,'well_'+i,'Well plant '+i,'grown at the well',1000+i*77)}});
// each visitor's plant, when it is in the earth
let mine=0;API.onPlanted=(o)=>{mine++;enlist(o,'mine_'+mine+'_'+Date.now().toString(36),'Your plant'+(mine>1?' '+mine:''),'made by you',(Date.now()&0xffffff)+mine)};
})();
