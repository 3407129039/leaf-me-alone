"use strict";
// 93_credits.js — who made this, for what, and out of whose data. One button, one panel, nothing else.
(() => {
// the two makers stand side by side, same size, same line: neither one above the other
const MAKERS = ['Qianyu Tang', 'Alice Hu'];
const C = [
  ['', 'SCI 6492 Quantitative Aesthetics · Harvard GSD · Fall 2026'],
  ['Leaf space', 'One-hundred plant species leaves — Cope et al., Royal Botanic Gardens, Kew\nLeaf — Silva and Mar\u00e7al, University of Porto\nPlants For A Future'],
  ['Root space', 'GRooT\nPlants For A Future'],
  ['Fruit space', 'AusTraits\nPlants For A Future'],
  ['The four readers', 'HERB 2.0\nIMPPAT\nDuke ETHNOBOT\nPlants For A Future\nWCVP\nTRY\nTrefle'],
  ['Drawings', 'The Voynich manuscript\n\u6551\u8352\u672c\u8349 (Jiuhuang Bencao)'],
  ['Type', 'Jeju Hallasan · Island Moments']
];

const st = document.createElement('style');
st.textContent = `
#credBtn{position:fixed;left:calc(var(--u)*44 + env(safe-area-inset-left));top:calc(var(--u)*44 + env(safe-area-inset-top));z-index:70;
 width:calc(var(--u)*48);height:calc(var(--u)*48);border-radius:50%;cursor:pointer;
 border:1px solid var(--glassline);background:var(--glass);color:var(--ink);
 backdrop-filter:blur(calc(var(--u)*8)) saturate(1.1);-webkit-backdrop-filter:blur(calc(var(--u)*8)) saturate(1.1);
 display:grid;place-items:center;font:400 calc(var(--u)*20)/1 var(--ui);padding:0;
 box-shadow:0 calc(var(--u)*5) calc(var(--u)*12) rgba(43,43,51,.14);transition:transform .18s ease,background .18s ease}
#credBtn:hover{transform:translateY(calc(var(--u)*-2))}
@media (pointer:coarse){#credBtn{width:calc(var(--u)*86);height:calc(var(--u)*86);font-size:calc(var(--u)*34)}}
#cred{position:fixed;inset:0;z-index:120;display:none;place-items:center;padding:4vh 4vw;
 background:rgba(59,42,30,.34);backdrop-filter:blur(.8vh);-webkit-backdrop-filter:blur(.8vh)}
#cred.on{display:grid;animation:credin .3s ease both}
@keyframes credin{from{opacity:0}to{opacity:1}}
#cred .sheet{width:min(110vh,92vw);max-height:92vh;overflow:auto;padding:4vh 4.6vh 3.4vh;box-sizing:border-box;
 background:var(--paper2);border:1px solid var(--glassline);border-radius:var(--r);
 box-shadow:0 2vh 5vh rgba(43,43,51,.26)}
#cred h2{margin:0 0 .3em;font:400 4.2vh/1 var(--ui);color:var(--ink)}
#cred .course{margin:0;font:400 1.8vh/1.5 var(--body);color:var(--slate)}
#cred .made{margin:2.2vh 0 2.6vh;padding:1.8vh 0 1.6vh;border-top:1px solid var(--glassline);border-bottom:1px solid var(--glassline);text-align:center}
#cred .made b{display:block;font:400 1.9vh/1.4 var(--ui);letter-spacing:.06em;color:var(--slate);margin-bottom:.7em}
#cred .pair{display:grid;grid-template-columns:1fr 1fr;align-items:baseline}
#cred .pair span{font:400 3vh/1.2 var(--ui);color:var(--ink);white-space:nowrap}
#cred .rows{display:grid;grid-template-columns:1fr 1fr;gap:2.2vh 4vh}
#cred .row{display:flex;flex-direction:column;gap:.35em}
#cred .row b{font:400 1.9vh/1.4 var(--ui);letter-spacing:.06em;color:var(--slate);font-weight:400}
#cred .row span{white-space:pre-line;font:400 1.85vh/1.5 var(--body);color:var(--ink)}
#cred .warn{margin:2.8vh 0 0;padding:1.1em 1.3em;border-left:3px solid var(--rose);background:rgba(155,52,38,.06);
 font:400 1.8vh/1.6 var(--body);color:var(--ink)}
#cred .warn b{color:var(--rose)}
#cred .shut{margin-top:2.4vh;border:1px solid var(--glassline);background:transparent;border-radius:var(--r);
 padding:.6em 1.6em;cursor:pointer;font:400 2vh/1 var(--ui);color:var(--ink)}
#cred .shut:hover{background:var(--sky)}
/* a phone held sideways is short: the same sheet in larger type, scrolled */
@media (pointer:coarse){#cred .sheet{width:min(150vh,94vw);padding:5vh 5.5vh}#cred h2{font-size:7vh}#cred .course,#cred .row span,#cred .warn{font-size:3.3vh}#cred .made b,#cred .row b{font-size:3.2vh}#cred .pair span{font-size:5.2vh}#cred .shut{font-size:3.6vh}}
@media (max-width:620px){#cred .rows{grid-template-columns:1fr}#cred .pair span{font-size:2.4vh}}
`;
document.head.appendChild(st);

const btn = document.createElement('button');
btn.id = 'credBtn'; btn.type = 'button';
btn.setAttribute('aria-label', 'Who made this');
btn.textContent = 'i';
document.body.appendChild(btn);

const box = document.createElement('div');
box.id = 'cred'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
box.innerHTML = '<div class="sheet"><h2>Leaf Me Alone</h2>'
  + `<p class="course">${esc(C[0][1])}</p>`
  + '<div class="made"><b>Made by</b><div class="pair">' + MAKERS.map(n => `<span>${esc(n)}</span>`).join('') + '</div></div>'
  + '<div class="rows">' + C.slice(1).map(([k, v]) => `<div class="row"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('') + '</div>'
  + '<p class="warn"><b>Never eat or use a plant because of it.</b> Every reading here comes from a statistical '
  + 'model fitted to trait databases, with weak to moderate evidence (leave-genus-out cross-validated AUC 0.62 to '
  + '0.77). A score says how often local plants of that shape carry that use \u2014 not what any real plant does.</p>'
  + '<button class="shut" type="button">Close</button></div>';
document.body.appendChild(box);

const open = () => { box.classList.add('on'); box.querySelector('.sheet').scrollTop = 0; box.querySelector('.shut').focus({ preventScroll: true }); };
const shut = () => box.classList.remove('on');
btn.addEventListener('click', e => { e.stopPropagation(); open(); });
box.addEventListener('click', e => { if (e.target === box) shut(); });
box.querySelector('.shut').addEventListener('click', shut);
addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) { e.stopPropagation(); shut(); } }, true);
// it is a note about the making, not part of the walk: keep it out of the way while a plant is being carried
setInterval(() => { btn.style.display = (document.body.classList.contains('planting') || document.querySelector('#jurylayer .jdeep.on, #jurylayer .jnear.on')) ? 'none' : ''; }, 300);
})();
