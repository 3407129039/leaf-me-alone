/* Four regional judges on the garden plants, plus the nearest-plant model.
   Data: jury/scores.js (window.JURY, window.JURY_META). Style: jury/jury.css. */
(function(){
const M=window.JURY_META,D=window.JURY;if(!M||!D)return;
const REG=M.regions,DIMS=M.dims,$=s=>document.querySelector(s);
let key=null,dim='edible',sel=REG[0].id,tagOn=false;

const L=document.createElement('div');L.id='jurylayer';document.body.appendChild(L);
const unit=()=>{L.style.setProperty('--u',(Math.min(innerWidth,innerHeight*1.40625)/1440)+'px')};
unit();addEventListener('resize',unit);
const imgOf=k=>(D[k].book==='jiuhuang'?'jiuhuang3d/':'voynich3d/')+k+'.png';
const frac=o=>Math.max(.02,Math.min(1,(Math.log10(o)+1)/2));
const hue=o=>o>=1.6?'#9B3426':o>=1.1?'#C08A2E':o>=.75?'#A9BD88':'#8FA3B5';
const times=o=>(o>=10?Math.round(o):o>=1?o.toFixed(1):o.toFixed(2)).replace(/\.0$/,'')+'×';
const SPREAD=t=>t<.6?['they mostly agree','#708E62']:t<1.3?['they pull apart','#C08A2E']:['they flatly disagree','#9B3426'];
const PIN='<svg viewBox="0 0 24 24" fill="none" stroke="#3B2A1E" stroke-width="2.1" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 21 21"/><path d="M10.5 7.6v5.8M7.6 10.5h5.8"/></svg>';

// JejuHallasan carries no Han characters, so a Chinese name would come out blank. Say it in
// roman letters and let the characters follow in brackets, smaller and in the page's own face.
const ESC=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function han(txt){
 if(txt==null)return '';
 const R=window.JURY_ROMAN||{},P=window.JURY_ROMAN_PLAIN||[];
 return ESC(txt).replace(/[\u3400-\u9fff]+/g,m=>{
  const r=R[m];
  if(!r)return '<span class="han">'+m+'</span>';
  return P.indexOf(m)>=0?r:r+' <span class="han">('+m+')</span>'});
}

/* ---------------- the click tag ---------------- */
const tag=document.createElement('div');tag.className='jtag';L.appendChild(tag);
tag.innerHTML='<h4><span class="jt-name"></span><em class="jt-book"></em></h4>'
 +'<div class="jtabs">'+DIMS.map(d=>`<button data-d="${d.id}">${d.label}</button>`).join('')+'</div>'
 +'<div class="jt-rows"></div><div class="jscale"><span>unlikely</span><span>as usual here</span><span>likely</span></div>'
 +'<div class="jfoot"><span class="jspread"></span>'
 +`<button class="jico" title="Nearest real plant — the fifth model">${PIN}</button>`
 +'<button class="jenter">Enter</button></div>';
const tName=tag.querySelector('.jt-name'),tBook=tag.querySelector('.jt-book'),tRows=tag.querySelector('.jt-rows'),tSpread=tag.querySelector('.jspread');
tag.querySelectorAll('.jtabs button').forEach(b=>b.onclick=e=>{e.stopPropagation();dim=b.dataset.d;fillTag();if(deep.classList.contains('on'))fillDeep()});
tag.querySelector('.jenter').onclick=e=>{e.stopPropagation();openDeep()};
tag.querySelector('.jico').onclick=e=>{e.stopPropagation();openNear()};
tag.addEventListener('pointerdown',e=>e.stopPropagation());

function fillTag(){const d=D[key];if(!d)return;
 tName.innerHTML=han(d.label||d.name);tBook.innerHTML=han(d.book==='jiuhuang'?'救荒本草':d.book==='garden'?'grown here':'Voynich');
 tag.querySelectorAll('.jtabs button').forEach(b=>b.classList.toggle('on',b.dataset.d===dim));
 tRows.innerHTML=REG.map(r=>{const e=d.r[r.id][dim];
  return `<div class="jrow"><b>${r.label}</b><span class="jbar"><i style="width:${(frac(e.odds)*100).toFixed(1)}%;background:${hue(e.odds)}"></i><u></u></span><s>${times(e.odds)}</s></div>`}).join('');
 const [txt,col]=SPREAD(d.spread[dim]);
 tSpread.innerHTML=`<span style="color:${col}">${txt}</span>${REG.find(r=>r.id===d.extremes[dim][0]).label} \u2191 \u00b7 ${REG.find(r=>r.id===d.extremes[dim][1]).label} \u2193`;
}
function openTag(x,y){if(!key)return;
 const u=parseFloat(getComputedStyle(L).getPropertyValue('--u'))||innerWidth/1440;
 let sx=x+14*u,sy=y+10*u;
 sx=Math.max(8*u,Math.min(sx,innerWidth-356*u));sy=Math.max(8*u,Math.min(sy,innerHeight-310*u));
 tag.style.left=sx+'px';tag.style.top=sy+'px';fillTag();tag.classList.add('on');tagOn=true}
function closeTag(){tag.classList.remove('on');tagOn=false;tag.classList.remove('mini')}

/* ---------------- the detail page ---------------- */
const deep=document.createElement('div');deep.className='jdeep';L.appendChild(deep);
const ORDER=['India','Europe','China','NorthAmerica'];
const ROT={India:-2,Europe:2,China:3,NorthAmerica:-2.5};
/* Each sprite drawing has its own proportions, so places given as widths would
   make the four judges different heights. These are each PNG's height over its
   width, and every place below is set by HEIGHT, so the four stand equally tall. */
const ASP={China:560/391,India:560/519,NorthAmerica:556/560,Europe:560/501};
const KH=1484/1180;                        /* the field's height over its width */
const wOf=(r,h)=>h*KH/ASP[r];              /* a height in %, as a width in %     */
const nH=w=>w*(822/1212)/KH;               /* a note's height from its width     */
const SZ={India:.84,Europe:1.13,China:1.13,NorthAmerica:.86};   /* each judge's height against the others, as in the drawings */
const BUBA={tl:440/620,tr:476/620,bl:464/620,br:464/620};   /* each bubble's own shape */

/* Nobody chosen: four equal pairs, each label beside its own judge.
   One chosen: that judge large with its label and what it says, the other three
   stepped back and their labels gone, so no label can be read off the wrong judge. */
function plan(sel){
 const s={},n={};let bub=null;
 if(!sel){
  /* the four pinned down the page, judge and label side by side on one line,
     the side alternating so it reads as a cascade and not a table */
  const hS=23,wN=44,ROW=[13,38.5,63.5,88];
  const PLACE=[{side:'L',nx:36},{side:'R',nx:22},{side:'L',nx:34},{side:'R',nx:14}];
  ORDER.forEach((r,i)=>{const hh=hS*SZ[r],w=wOf(r,hh),cy=ROW[i],q=PLACE[i];
   s[r]=[q.side==='L'?3+(30-w)/2:96-w,cy+hS/2-hh,w];
   n[r]=[q.nx,cy-nH(wN)/2,wN]});
  return{s,n,bub};
 }
 const hs=40*SZ[sel],w=wOf(sel,hs);
 s[sel]=[2,62-hs,w];
 n[sel]=[54,54,36];
 bub=[Math.max(50,Math.min(56,2+w+3)),24,40,'bl'];
 const SLOT=[2,34,66];
 ORDER.filter(r=>r!==sel).forEach((r,i)=>{const hh=15*SZ[r],ww=wOf(r,hh);s[r]=[SLOT[i]+(32-ww)/2,95-hh,ww]});
 return{s,n,bub};
}

deep.innerHTML='<div class="jtable"></div><div class="jwash"></div>'   // the table the book lies on, and the wash that keeps the page readable: two layers of their own
 +'<button class="jclose">Back</button>'
 +'<div class="jstage"><div class="jcanvas">'
 +  '<div class="jchars"></div><div class="jnotes"></div>'
 +  '<div class="jbub"><span></span></div></div>'
 +  `<div class="jfoot2"><button class="jnearbtn">${PIN}<em>Nearest real plant</em></button></div>`
 + '</div>'
 +'<div class="jbook">'
 +  '<div class="jd-head"><h2 class="jd-name"></h2><p class="jd-sub"></p></div>'
 +  '<div class="jmodel"><canvas class="jd-flat"></canvas></div>'
 +  '<div class="jtabs2"></div>'
 +  '<div class="jzones"></div>'
 +  '<div class="jkey"><span><i style="background:#9B3426"></i>pushes towards it</span>'
 +   '<span><i style="background:#3E5672"></i>pushes away</span>'
 +   '<span><i style="background:#928874"></i>this judge ignores it</span></div>'
 +  '<p class="jspreadtxt"></p>'
 + '</div>';
const dStage=deep.querySelector('.jcanvas'),dChars=deep.querySelector('.jchars'),dNotes=deep.querySelector('.jnotes'),
      dBub=deep.querySelector('.jbub'),dBubT=dBub.firstElementChild,dName=deep.querySelector('.jd-name'),
      dSub=deep.querySelector('.jd-sub'),dTabs=deep.querySelector('.jtabs2'),dZones=deep.querySelector('.jzones'),
      dCanvas=deep.querySelector('.jd-flat'),dSpreadTxt=deep.querySelector('.jspreadtxt');
deep.querySelector('.jclose').onclick=()=>closeDeep();
deep.querySelector('.jnearbtn').onclick=openNear;
dTabs.innerHTML=DIMS.map(d=>`<button class="jtab" data-d="${d.id}"><span>${d.label}</span></button>`).join('');
dTabs.querySelectorAll('.jtab').forEach(b=>b.onclick=()=>{if(dim===b.dataset.d)return;dim=b.dataset.d;fillTag();fillDeep()});

dChars.innerHTML=ORDER.map(id=>{const r=REG.find(x=>x.id===id);
 return `<button class="jchar" data-r="${id}"><img src="${r.sprite}" alt="${r.label} judge"></button>`}).join('');
dNotes.innerHTML=ORDER.map(id=>{const r=REG.find(x=>x.id===id);
 return `<div class="jnote" data-r="${id}"><div class="jnin">`
  +`<b>${r.label}</b>`+DIMS.map(x=>`<span class="jbrow" data-d="${x.id}"><span class="jbar2"><i></i></span><em>${x.label}</em></span>`).join('')
  +'</div></div>'}).join('');
dChars.querySelectorAll('.jchar').forEach(c=>c.onclick=()=>{if(sel===c.dataset.r)return;sel=c.dataset.r;fillDeep()});
dNotes.querySelectorAll('.jnote').forEach(c=>c.onclick=()=>{if(sel===c.dataset.r)return;sel=c.dataset.r;fillDeep()});
dStage.addEventListener('click',e=>{if(e.target.closest('.jchar,.jnote,.jfoot2'))return;
 if(sel){sel=null;fillDeep()}});

function openDeep(){if(!key)return;closeTag();dispatchEvent(new CustomEvent('garden:hover',{detail:{key:null}}));
 sel=null;deep.classList.add('on');fillDeep()}
function closeDeep(){deep.classList.remove('on');clearInterval(typeT);dispatchEvent(new Event('judge:quiet'))}

function fillDeep(){const d=D[key];if(!d)return;
 dName.innerHTML=han(d.label||d.name);
 dSub.textContent=(d.book==='jiuhuang'?'救荒本草 · from the woodcut':d.book==='garden'?'Grown in this garden · '+(d.who||'made by a visitor'):'Voynich manuscript · from the drawing');
 dTabs.querySelectorAll('.jtab').forEach(b=>b.classList.toggle('on',b.dataset.d===dim));
 dNotes.querySelectorAll('.jnote').forEach(nd=>{const rr=d.r[nd.dataset.r];
  nd.classList.toggle('on',nd.dataset.r===sel);
  nd.classList.toggle('off',!!sel&&nd.dataset.r!==sel);
  nd.querySelectorAll('.jbrow').forEach(row=>{const x=row.dataset.d;row.classList.toggle('on',x===dim);
   row.querySelector('i').style.width=(frac(rr[x].odds)*100).toFixed(1)+'%'})});
 // every piece has a fixed place in each of the four arrangements; FLIP slides them there
 const movers=[...dChars.children,...dNotes.children];
 const before=new Map(movers.map(e=>[e,e.getBoundingClientRect()]));
 const P=plan(sel);deep.classList.toggle('nosel',!sel);
 dChars.querySelectorAll('.jchar').forEach(c=>{const p=P.s[c.dataset.r];
  c.classList.toggle('on',c.dataset.r===sel);
  c.style.left=p[0]+'%';c.style.top=p[1]+'%';c.style.width=p[2]+'%';
  c.style.zIndex=c.dataset.r===sel?5:2});
 dNotes.querySelectorAll('.jnote').forEach(n=>{const p=P.n[n.dataset.r];if(!p)return;
  n.style.left=p[0]+'%';n.style.top=p[1]+'%';n.style.width=p[2]+'%'});
 /* FLIP, played by the animation API so the element always lands on its real
    place: a CSS transition can be left part-way and strand a sprite */
 movers.forEach(e=>{
  const rot=e.classList.contains('jnote')?` rotate(${ROT[e.dataset.r]||0}deg)`:'';
  const f=before.get(e),t=e.getBoundingClientRect();
  if(!f.width||!t.width)return;
  const dx=f.left-t.left,dy=f.top-t.top,s=f.width/t.width;
  if(Math.abs(dx)<.5&&Math.abs(dy)<.5&&Math.abs(s-1)<.005)return;
  e.animate([{transform:`translate(${dx}px,${dy}px) scale(${s})`+rot},
             {transform:(rot||'none').trim()}],
            {duration:780,easing:'cubic-bezier(.33,.9,.25,1)'})});
 if(P.bub){const[bx,by,bw,tail]=P.bub;
  dBub.style.left=bx+'%';dBub.style.top=by+'%';dBub.style.width=bw+'%';
  dBub.dataset.t=tail;dBub.style.aspectRatio='620 / '+Math.round(620*BUBA[tail]);
  dBub.style.backgroundImage=`url(jury/paper/bubble_${tail}.png)`;
  say(d.r[sel][dim].say,sel);
  dBub.classList.add('on');}
 else{dBub.classList.remove('on');lastSay='';clearInterval(typeT);dispatchEvent(new Event('judge:quiet'));try{VOX.pause()}catch(e){}}
 const t=d.spread[dim],[stxt]=SPREAD(t);
 dSpreadTxt.innerHTML=`On <em>${DIMS.find(x=>x.id===dim).label}</em> ${stxt} · `
  +`${REG.find(r=>r.id===d.extremes[dim][0]).label} nearest, ${REG.find(r=>r.id===d.extremes[dim][1]).label} furthest`;
 const ZN={root:'Root',leaf:'Leaf',fruit:'Fruit / flower'},z=sel?d.r[sel][dim].z:null;
 dZones.innerHTML=z?['root','leaf','fruit'].map(q=>{const v=z[q],s=Math.abs(v)<.07?'nil':v>0?'pos':'neg';
  return `<span class="jz ${s}">${ZN[q]}<b>${Math.abs(v)<.07?'not used':(v>0?'+':'−')+Math.abs(v).toFixed(2)}</b></span>`}).join('')
  :'<span class="jz nil jzask">Pick a judge to see which parts it read</span>';
 showPlant(key,z);}

/* ---------- the judge speaks: its own recording, and the line typed out ---------- */
const VOX=new Audio();VOX.preload='auto';
let typeT=0;
let lastSay='';
function say(txt,rg){
 if(rg+'\u0000'+txt===lastSay)return;          /* a repaint, not a new line */
 lastSay=rg+'\u0000'+txt;
 clearInterval(typeT);
 dBub.classList.remove('pop');void dBub.offsetWidth;dBub.classList.add('pop');
 const lines=(window.JURY_LINES||{})[rg]||[],i=lines.indexOf(txt);
 let secs=0;
 if(i>=0&&soundOn()){
  try{VOX.pause();VOX.currentTime=0;VOX.src=window.__VOXSRC=`jury/voice/${rg}/${i}.mp3`;VOX.volume=1;
   const d=((window.JURY_DUR||{})[rg]||[])[i];secs=d||0;
   MUS.volume=.12;                                   // the garden quietens while a judge talks
   VOX.play().catch(()=>{});
   VOX.onended=()=>{MUS.volume=.34}}catch(e){}
 }
 // letter by letter, paced to the recording when there is one
 const step=Math.max(26,Math.min(70,(secs?secs*1000:txt.length*38)/Math.max(1,txt.length)));
 dBubT.textContent='';let n=0;const V=/[aeiouyAEIOUY]/;
 const syl=()=>dispatchEvent(new CustomEvent('judge:syl',{detail:rg}));
 typeT=setInterval(()=>{n++;dBubT.textContent=txt.slice(0,n);
  if(V.test(txt[n-1]||'')&&!V.test(txt[n-2]||''))syl();     // a new vowel: a new syllable
  if(n>=txt.length){clearInterval(typeT);setTimeout(()=>dispatchEvent(new Event('judge:quiet')),200)}},step);
}

function showPlant(k,z){if(window.__bookPlant&&window.__bookPlant(k,z,dCanvas.parentNode)){dCanvas.style.visibility='hidden';return}dCanvas.style.visibility='';paint(k,z)}

/* ---- organ attribution: the 3D plant, tinted by how much each part moved this judge ----
   Part masks are baked under jury/parts/<key>/, so the page needs no pixel reads and
   works when index.html is opened straight from disk. */
const imgs={},tmp=document.createElement('canvas');
const viewOf=k=>`jury/parts/${k}/base.png`;
function img(src,done){let im=imgs[src];
 if(im){if(im.complete&&im.naturalWidth)done(im);else im.addEventListener('load',()=>done(im),{once:true});return}
 im=imgs[src]=new Image();im.addEventListener('load',()=>done(im),{once:true});
 im.addEventListener('error',()=>{im.failed=true},{once:true});im.src=src}
function paint(k,z){
 const src=viewOf(k);
 if(!z){img(src,base=>{dCanvas.width=base.naturalWidth;dCanvas.height=base.naturalHeight;
  const cx=dCanvas.getContext('2d');cx.clearRect(0,0,dCanvas.width,dCanvas.height);
  cx.drawImage(base,0,0);dCanvas.classList.remove('fade')});return}
 const TINT=v=>{const peak=Math.max(.3,Math.abs(z.root),Math.abs(z.leaf),Math.abs(z.fruit)),s=Math.abs(v)/peak;
  if(s<.07)return['#8E8574',.85,0];
  return[v>0?'#9B3426':'#3E5672',.5+.45*s,.38*s]};
 img(src,base=>{
  const w=base.naturalWidth,h=base.naturalHeight;
  dCanvas.width=w;dCanvas.height=h;tmp.width=w;tmp.height=h;
  const cx=dCanvas.getContext('2d'),tx=tmp.getContext('2d');
  cx.clearRect(0,0,w,h);cx.drawImage(base,0,0);
  let left=3;
  ['root','leaf','fruit'].forEach(q=>{
   img(`jury/parts/${k}/${q}.png`,m=>{
    const[col,al,mul]=TINT(z[q]);
    tx.globalCompositeOperation='source-over';tx.globalAlpha=1;tx.clearRect(0,0,w,h);
    tx.drawImage(m,0,0,w,h);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,w,h);
    cx.globalCompositeOperation='color';cx.globalAlpha=al;cx.drawImage(tmp,0,0);
    if(mul>.02){cx.globalCompositeOperation='multiply';cx.globalAlpha=mul;cx.drawImage(tmp,0,0)}
    cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
    if(!--left)dCanvas.classList.remove('fade');
   })})
 })}

/* ---------------- the fifth model ---------------- */
const near=document.createElement('div');near.className='jnear';L.appendChild(near);
near.innerHTML='<button class="jclose">Back</button><h2>The fifth model · nearest real plant</h2>'
 +'<p>A different question from the four judges. This one drops the drawn plant into the same four-trait space the real flora lives in — root and stance, leaf, fruit size, fruit colour — and reads off the closest real species on record, whichever region it comes from. What that species is used for is a guess at the drawing, not a verdict on it.</p>'
 +'<div class="jnhead"></div><div class="jnlist"></div>';
near.querySelector('.jclose').onclick=()=>near.classList.remove('on');
const USE={med:'medicinal',tox:'toxic',edi:'eaten'};
function openNear(){if(!key)return;const d=D[key];const tr=d.traits||{};
 const mine=['root read as '+((tr.habit||'/').split('/')[1]||'none drawn'),(tr.leaf||'unclear')+' leaf',
  tr.fruit_size?tr.fruit_size+' '+(tr.fruit_col||'')+' fruit':'no fruit drawn'].join(' \u00b7 ');
 const t=d.tally||{},n=(d.nearest||[]).length||1;
 near.querySelector('.jnhead').innerHTML=`<div class="jmine"><b>${d.label||d.name} reads as</b>${mine}</div>`
  +`<div class="jtally">Of the ${n} nearest real species, <b>${t.med||0}</b> are used as medicine, `
  +`<b>${t.edi||0}</b> are eaten, <b>${t.tox||0}</b> are recorded as poisonous somewhere.</div>`;
 near.querySelector('.jnlist').innerHTML=(d.nearest||[]).map(n=>{
  const rows=Object.entries(n.uses||{}).map(([r,v])=>{const lab=(REG.find(x=>x.id===r)||{label:r}).label;
   return `<li><b>${lab}</b><span>${v.map(u=>USE[u]||u).join(', ')||'recorded, no use'}</span></li>`}).join('')
   ||'<li><b>no region</b><span>nothing on record</span></li>';
  const tt=[n.traits&&n.traits.habit?(n.traits.habit.split('/')[1]+' root'):null,
   n.traits&&n.traits.leaf?n.traits.leaf+' leaf':null,
   n.traits&&n.traits.fruit_size?n.traits.fruit_size+' '+(n.traits.fruit_col||'')+' fruit':null].filter(Boolean).join(' \u00b7 ');
  return `<div class="jn"><h3>${n.species}</h3><em>${n.family||''}</em><div class="jtr">${tt}</div><ul>${rows}</ul>`
   +`<div class="jdist">distance ${n.dist}</div></div>`}).join('');
 spaceMatch(d);near.classList.add('on')}
/* ---- the fifth model in the trait spaces: the drawing's root and fruit placed among real plants measured in the
   root space and the fruit space, and the nearest one that we have a photograph of shown as it really grows ---- */
const SPN={flen:'fruit length',fwid:'fruit width',fvol:'fruit volume',felong:'fruit elongation',height:'plant height',diam:'root diameter',rmf:'root mass share',rdmc:'root dryness',spread:'lateral spread',myco:'fungal partners'};
function spaceTarget(part,d){const tr=d.traits||{},re=d.root_evidence||{};
 if(part==='fruit'){const L={xs:2,s:3,m:4.3,l:5.3,xl:6.2}[tr.fruit_size];if(L==null)return null;
  return{flen:L,fwid:L-.2,fvol:3*L-.9,felong:tr.fruit_col==='dry'?.6:0,height:.6}}
 const kind=((tr.habit||'/woody').split('/')[1])||'woody',w=re.widest||.1,seg=re.segments||2;
 const t=kind==='tuber'?{rmf:.6,rdmc:.12,spread:-1,height:0,myco:40}:kind==='fibrous'?{rmf:.3,rdmc:.25,spread:3,myco:60,height:.4}:{rmf:.42,rdmc:.3,spread:1.5,height:1.3,myco:50};
 t.rmf=Math.min(.85,t.rmf+(w>.25?.15:0));t.rdmc-=w>.25?.06:0;t.diam=-1.6+w*4;t.spread+=(seg-2)*.8;return t}
function spaceNearest(part,d){const S=window.JURY_SPACES&&JURY_SPACES[part];if(!S)return null;const t=spaceTarget(part,d);if(!t)return{none:true};
 let best=null;S.list.forEach(p=>{let sum=0,n=0;const on=[];S.keys.forEach((k,j)=>{if(t[k]==null||p.v[j]==null)return;const z=(t[k]-p.v[j])/S.sd[j];sum+=z*z;n++;on.push(k)});
  if(!n)return;const dist=Math.sqrt(sum/n)+.6/n;if(!best||dist<best.dist)best={p,dist,on}});return best}
const spaceBox=document.createElement('div');spaceBox.className='jspace';near.appendChild(spaceBox);
function spaceMatch(d){const card=(part,title)=>{const m=spaceNearest(part,d);
  if(!m)return'';if(m.none)return`<div class="jsc"><h4>${title}</h4><p class="jsnone">No ${part} drawn — nothing to place in the ${part} space.</p></div>`;
  const p=m.p;return`<div class="jsc"><h4>${title}</h4><img src="${p.img}" alt="${p.common}" loading="lazy"><b>${p.common}</b><em>${p.sci}${p.how==='genus'?' (placed by its genus, '+p.space_name+')':''} · ${p.family}</em>`
   +`<span class="jsuse">${p.group==='eaten'?'eaten':p.group==='medicine'?'used as medicine':'poisonous'}</span>`
   +`<span class="json">nearest in the ${part} space on ${m.on.map(k=>SPN[k]||k).join(', ')} · distance ${m.dist.toFixed(2)}</span><small>photo: ${p.credit}</small></div>`};
 spaceBox.innerHTML='<h3>In the trait spaces</h3>'+card('root','Root · root space')+card('fruit','Fruit · fruit space');
 const mr=spaceNearest('root',d),mf=spaceNearest('fruit',d);SV.want={root:mr&&mr.p?mr.p.sci:null,fruit:mf&&mf.p?mf.p.sci:null,leaf:null};
 [...spaceBox.querySelectorAll('.jsc')].forEach((c,i)=>{c.onclick=()=>svShow(i?'fruit':'root')});
 svShow(SV.want.fruit?'fruit':'root')}
/* the three spaces themselves, on their black ground, filling the left of the page: switch between them;
   the cloud flies to the real plant matched above */
const SV={want:{},fr:{},cur:null};
const svBox=document.createElement('div');svBox.className='jsview';near.appendChild(svBox);
svBox.innerHTML='<div class="jsvtabs">'+[['leaf','Leaf space'],['fruit','Fruit space'],['root','Root space']].map(([k,t])=>`<button data-p="${k}">${t}</button>`).join('')+'</div>';
svBox.querySelectorAll('.jsvtabs button').forEach(b=>b.onclick=()=>svShow(b.dataset.p));
function svShow(part){SV.cur=part;svBox.querySelectorAll('.jsvtabs button').forEach(b=>b.classList.toggle('on',b.dataset.p===part));
 let f=SV.fr[part];if(!f){f=SV.fr[part]=document.createElement('iframe');f.src=`jury/space/${part}.html`;f.title=part+' space';f.setAttribute('loading','eager');svBox.appendChild(f);
  f.addEventListener('load',()=>{f.__ready=true;svFly(part)})}
 Object.entries(SV.fr).forEach(([k,x])=>x.classList.toggle('on',k===part));if(f.__ready)svFly(part)}
function svFly(part){const f=SV.fr[part],w=SV.want[part];if(f&&f.__ready&&w&&f.__sent!==w){f.__sent=w;try{f.contentWindow.postMessage({find:w},'*')}catch(e){}}}

/* ---------------- hooks into the page ---------------- */
const anyOpen=()=>deep.classList.contains('on')||near.classList.contains('on');
addEventListener('keydown',e=>{
 if(e.key==='Escape'){                      // only swallow Escape when something of ours is open
  if(near.classList.contains('on')){near.classList.remove('on');e.stopPropagation()}
  else if(deep.classList.contains('on')){closeDeep();e.stopPropagation()}
  else if(tagOn){closeTag();e.stopPropagation()}
  return}
 if(anyOpen()&&/^[wasd]$|^arrow/i.test(e.key)){e.stopPropagation();e.preventDefault();return}
 if(tagOn&&/^[wasd]$/i.test(e.key))closeTag();
},true);

const world=document.getElementById('world'),stage=document.getElementById('stage'),ov=document.getElementById('ov');
const ray=new THREE.Raycaster(),pt=new THREE.Vector2(),v3=new THREE.Vector3();
const inGarden=e=>{const A=window.__gardenAPI;return A&&A.cam&&A.SP&&world&&e.target===world?A:null};
// a drawn plant is thin, so an exact ray often slips between its leaves:
// take the ray's hit if there is one, otherwise the nearest plant to the pointer on screen
function pick(x,y){const A=window.__gardenAPI;if(!A||!A.cam||!A.SP||!world)return null;
 const r=world.getBoundingClientRect();
 pt.x=((x-r.left)/r.width)*2-1;pt.y=-((y-r.top)/r.height)*2+1;
 ray.setFromCamera(pt,A.cam);
 try{for(const h of ray.intersectObjects(A.SP.children,true)){let o=h.object;
  while(o){if(o.userData&&o.userData.plantKey&&D[o.userData.plantKey]){pick.obj=o;return o.userData.plantKey}o=o.parent}}}catch(err){}
 // then: inside a plant's outline box on screen (the nearest such plant). A visitor's plant is thin and new, so it is
 // tried this way before the old rule of 'nearest plant foot', which could hand the click to a library plant behind it
 {let hit=null,hf=1e9;const C=new THREE.Vector3();
  for(const o of A.SP.children){const k=o.userData&&o.userData.plantKey;if(!k||!D[k])continue;
   v3.setFromMatrixPosition(o.matrixWorld);const far=v3.distanceTo(A.cam.position);if(far>26)continue;
   const bb=o.userData.__bb||(o.userData.__bb=new THREE.Box3().setFromObject(o));if(bb.isEmpty())continue;
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,behind=false;
   for(let i=0;i<8;i++){C.set(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z).project(A.cam);if(C.z>1){behind=true;break}
    const sx=r.left+(C.x*.5+.5)*r.width,sy=r.top+(-C.y*.5+.5)*r.height;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
   if(behind)continue;const pad=6;
   if(x>=x0-pad&&x<=x1+pad&&y>=y0-pad&&y<=y1+pad){const f=far-(/^(mine|well)_/.test(k)?1.5:0);if(f<hf){hf=f;hit=o}}}
  if(hit){pick.obj=hit;return hit.userData.plantKey}}
 let best=null,bd=1e9;const lim=Math.min(r.width,r.height)*.075;
 for(const o of A.SP.children){const k=o.userData&&o.userData.plantKey;if(!k||!D[k])continue;
  v3.setFromMatrixPosition(o.matrixWorld);
  const far=v3.distanceTo(A.cam.position);if(far>26)continue;
  v3.y+=.45;v3.project(A.cam);
  if(v3.z>1)continue;
  const sx=r.left+(v3.x*.5+.5)*r.width,sy=r.top+(-v3.y*.5+.5)*r.height;
  const d=Math.hypot(sx-x,sy-y)*(1+far/90);
  if(d<bd&&d<lim){bd=d;best=k;pick.obj=o}}
 return best}
window.__juryPick=pick;

let down=null,last=0;
addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]},true);
addEventListener('pointerup',e=>{if(!down)return;
 const m=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;
 if(m>6||anyOpen())return;
 if(inGarden(e)){const k=pick(e.clientX,e.clientY);
  if(k){
   // a thumb cannot hover, so the first tap brings up the plant's tag and the second opens the book
   if(e.pointerType==='touch'&&!(tagOn&&key===k)){key=k;tag.classList.add('mini');openTag(e.clientX,e.clientY);
    const A=window.__gardenAPI;if(A&&A.hoverPlant)A.hoverPlant(pick.obj);
    dispatchEvent(new CustomEvent('garden:hover',{detail:{key:k}}));return}
   key=k;hoverOff(true);openDeep()}
  else hoverOff(true);return}
 if(!window.__gardenAPI&&(e.target===ov||e.target===stage)){
  if(tagOn)closeTag();else openTag(e.clientX,e.clientY)}},true);
let hovK=null,hovO=null,hovT=0,offT=0;
function hoverOn(k,o,x,y){clearTimeout(offT);if(hovO!==o){hovO=o;hovK=k;const A=window.__gardenAPI;if(A&&A.hoverPlant)A.hoverPlant(o);
  clearTimeout(hovT);hovT=setTimeout(()=>{key=k;tag.classList.add('mini');openTag(x,y);dispatchEvent(new CustomEvent('garden:hover',{detail:{key:k}}))},260)}}
function hoverOff(now){clearTimeout(hovT);clearTimeout(offT);const go=()=>{if(!hovO&&!tagOn)return;hovO=null;hovK=null;const A=window.__gardenAPI;if(A&&A.hoverPlant)A.hoverPlant(null);
  closeTag();dispatchEvent(new CustomEvent('garden:hover',{detail:{key:null}}))};if(now)go();else offT=setTimeout(go,650)}
tag.addEventListener('pointerenter',()=>clearTimeout(offT));tag.addEventListener('pointerleave',()=>hoverOff());
addEventListener('pointermove',e=>{const t=performance.now();
 if(down||anyOpen()||t-last<90||!inGarden(e)||document.body.classList.contains('planting'))return;last=t;   // no plant tags while carrying a plant
 const k=pick(e.clientX,e.clientY);world.style.cursor=k?'pointer':'';
 if(k)hoverOn(k,pick.obj,e.clientX,e.clientY);else if(hovO)hoverOff()},true);
addEventListener('blur',()=>closeTag());

/* ---------------- background music ---------------- */
const MUS=new Audio('jury/audio/garden.mp3');MUS.loop=true;MUS.volume=.34;MUS.preload='auto';
const soundBtn=document.getElementById('soundBtn');
const soundOn=()=>!soundBtn||soundBtn.classList.contains('on');
let musTried=false;
const tryMus=()=>{if(musTried||!soundOn())return;musTried=true;
 MUS.play().catch(()=>{musTried=false})};
addEventListener('pointerdown',tryMus,true);addEventListener('keydown',tryMus,true);
if(soundBtn)soundBtn.addEventListener('click',()=>setTimeout(()=>{
 if(soundOn()){musTried=false;tryMus()}else MUS.pause()},0));
if(!world){if(stage)stage.classList.add('jpick');if(ov)ov.classList.add('jpick')}

window.__jury={onshow(k){if(!D[k]||k===key)return;key=k;if(tagOn)fillTag();
  if(deep.classList.contains('on'))fillDeep();if(near.classList.contains('on'))openNear()},
 open:openTag,deep:openDeep,nearest:openNear,get key(){return key},
 refresh(){if(deep.classList.contains('on'))fillDeep()},
 add(k,entry){D[k]=entry}};      // a plant made in the garden joins the judging
if(window.__vcur&&D[window.__vcur()])key=window.__vcur();
})();
