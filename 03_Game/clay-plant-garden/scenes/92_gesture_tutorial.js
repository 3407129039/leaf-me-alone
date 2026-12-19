"use strict";
// 92_gesture_tutorial.js — before each new hand gesture, a short picture of it.
// Only with the camera on. Each card shows once in a visit, as its step begins, and goes by itself after a few
// seconds or at a tap. While a card is up the camera's gestures are held (06_camera_reflection.js reads __tutOn),
// so a thumbs up made while reading cannot fire the clay by accident.
(() => {
const INK = '#F6EFE0', GOLD = '#E8B04B';
const st = document.createElement('style');
st.textContent = `
#tut{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:rgba(36,27,19,.68);
 backdrop-filter:blur(.5vh);-webkit-backdrop-filter:blur(.5vh);opacity:0;transition:opacity .45s ease;pointer-events:none}
#tut.on{opacity:1;pointer-events:auto}
#tut .tbox{display:flex;flex-direction:column;align-items:center}
#tut h3{margin:0 0 4.5vh;font:400 6.2vh/1 var(--ui);color:${INK};letter-spacing:.02em;text-align:center}
#tut .trow{display:flex;gap:7vh;justify-content:center;align-items:flex-start}
#tut .tp{display:flex;flex-direction:column;align-items:center;gap:2vh;width:28vh}
#tut .tp svg{width:26vh;height:26vh;overflow:visible}
#tut .tp span{font:400 3vh/1.3 var(--ui);color:${INK};text-align:center;white-space:pre-line}
#tut .tbar{margin-top:5vh;width:22vh;height:.5vh;border-radius:.5vh;background:rgba(246,239,224,.22);overflow:hidden}
#tut .tbar i{display:block;height:100%;width:100%;background:${GOLD};transform-origin:left;animation:tutbar var(--d,5s) linear forwards}
#tut .tskip{margin-top:1.6vh;font:400 2vh/1 var(--ui);color:rgba(246,239,224,.55)}
@keyframes tutbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes tutdraw{0%{stroke-dashoffset:1;opacity:1}62%{stroke-dashoffset:0;opacity:1}88%{stroke-dashoffset:0;opacity:0}100%{stroke-dashoffset:1;opacity:0}}
@keyframes tutpulse{0%,100%{opacity:.15;transform:scale(.8)}50%{opacity:.9;transform:scale(1.15)}}
@keyframes tutbob{0%,100%{transform:translateY(0)}45%{transform:translateY(-7px)}}
@keyframes tutspark{0%,35%{opacity:0}55%{opacity:1}100%{opacity:0}}
@keyframes tutfinger{0%,8%{transform:scaleY(.36)}14%,100%{transform:scaleY(1)}}
#tut .trail{fill:none;stroke:${GOLD};stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
#tut .pulse{transform-box:fill-box;transform-origin:center;animation:tutpulse 1.4s ease-in-out infinite}
#tut .bob{animation:tutbob 1.4s ease-in-out infinite}
#tut .spark{animation:tutspark 1.4s ease-out infinite}
#tut .fing{transform-box:fill-box;transform-origin:50% 100%;animation:tutfinger 3.2s ease-out infinite}
@media (orientation:portrait){#tut .trow{flex-direction:column;gap:3vh}#tut .tp svg{width:18vh;height:18vh}}
`;
document.head.appendChild(st);

// ---- the hands: the page's own gesture icons (IC, from 04_flow_and_text.js), drawn large in paper white
const hand = (icon, ax, ay, s = 3.4) =>
  `<g transform="scale(${s}) translate(${-ax} ${-ay})" fill="none" stroke="${INK}" stroke-width="${(5.2 / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${(typeof IC !== 'undefined' && IC[icon]) || ''}</g>`;
// a hand that follows a path while the gold trail draws behind it
function follow(d, icon, ax, ay, dur = 1.9, extra = '') {
  return `<path class="trail" pathLength="1" d="${d}" style="animation:tutdraw ${dur}s ease-in-out infinite"/>${extra}
  <g><animateMotion dur="${dur}s" repeatCount="indefinite" path="${d}" keyTimes="0;0.62;1" keyPoints="0;1;1" calcMode="linear"/>${hand(icon, ax, ay)}</g>`;
}
const leafBlob = '<path d="M22 70c8-16 26-22 40-14-6 14-24 22-40 14z" fill="rgba(169,189,136,.35)" stroke="rgba(246,239,224,.5)" stroke-width="1.5"/>';
const sprout = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#A9BD88" stroke-width="3" stroke-linecap="round"><path d="M0 0v-14"/><path d="M0-9c-6-1-9-5-9-9 5 0 9 3 9 8M0-11c5-1 8-5 8-8-5 0-8 3-8 7"/></g>`;

const PANELS = {
  pull: ['Pinch & pull', leafBlob + follow('M58 62 C70 52 80 40 98 24', 'pinch', 8.2, 8.8)],
  smooth: ['Open palm: smooth', '<path d="M18 92h84" stroke="rgba(246,239,224,.25)" stroke-width="2"/>' +
    follow('M24 80 q12 -14 24 0 t24 0 t24 0', 'palm', 12, 12, 2.2)],
  thumb: ['Thumbs up: next', `<g transform="translate(60 64)"><g class="bob">${hand('thumb', 12, 12, 3.6)}</g></g>` +
    `<g class="spark" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"><path d="M60 14v-8M84 22l6-6M36 22l-6-6M94 44h8M26 44h-8"/></g>`],
  hue: ['Across: colour\nUp & down: depth',
    '<defs><linearGradient id="tuth"><stop offset="0" stop-color="#c0503c"/><stop offset=".25" stop-color="#d9a441"/><stop offset=".5" stop-color="#7fa05a"/><stop offset=".75" stop-color="#4f7aa8"/><stop offset="1" stop-color="#9a5a9a"/></linearGradient>' +
    '<linearGradient id="tutv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d9b9"/><stop offset="1" stop-color="#5b3f28"/></linearGradient></defs>' +
    '<rect x="16" y="104" width="84" height="8" rx="4" fill="url(#tuth)"/><rect x="108" y="16" width="8" height="84" rx="4" fill="url(#tutv)"/>' +
    `<g><animateMotion dur="3.6s" repeatCount="indefinite" path="M58 58 L28 58 L88 58 L58 58 L58 26 L58 90 L58 58"/>${hand('palm', 12, 12)}</g>`],
  sprout: ['Pinch, pull fast:\na new root', follow('M54 34 L76 98', 'pinch', 8.2, 8.8, 1.2,
    '<path d="M38 30h40" stroke="rgba(169,189,136,.7)" stroke-width="5" stroke-linecap="round"/>')],
  bend: ['Pinch, hold, then drag:\nthicken or bend',
    `<circle cx="56" cy="44" r="15" fill="none" stroke="${GOLD}" stroke-width="4" pathLength="1" stroke-dasharray="1" style="animation:tutdraw 2.6s ease-in-out infinite"/>` +
    `<path class="trail" pathLength="1" d="M56 44 C66 60 78 74 82 100" style="animation:tutdraw 2.6s ease-in-out infinite;animation-delay:.9s"/>` +
    `<g><animateMotion dur="2.6s" repeatCount="indefinite" path="M56 44 C66 60 78 74 82 100" keyTimes="0;0.38;0.9;1" keyPoints="0;0;1;1" calcMode="linear"/>${hand('pinch', 8.2, 8.8)}</g>`],
  count: ['Hold up 1 to 4 fingers', (() => {
    const f = (x, i) => `<rect class="fing" x="${x}" y="22" width="12" height="44" rx="6" style="animation-delay:${i * .55}s" fill="rgba(246,239,224,.12)" stroke="${INK}" stroke-width="3.4"/>`;
    return f(34, 0) + f(48, 1) + f(62, 2) + f(76, 3) +
      `<path d="M30 60c0-4 3-6 6-6h48c4 0 6 3 6 6v16c0 18-12 30-30 30s-30-12-30-30z" fill="rgba(36,27,19,.92)" stroke="${INK}" stroke-width="3.4"/>` +
      `<path d="M30 70c-8-6-14-4-15 0-1 5 6 10 15 16" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  })()],
  arrange: ['Pinch & drag', `<g stroke="rgba(246,239,224,.45)" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M18 60h84M24 54l-6 6 6 6M96 54l6 6-6 6M60 18v84M54 24l6-6 6 6M54 96l6 6 6-6"/></g>` +
    `<text x="104" y="52" fill="rgba(246,239,224,.6)" font-size="9" text-anchor="end" font-family="JejuHallasan,sans-serif">leaves</text>` +
    `<text x="66" y="16" fill="rgba(246,239,224,.6)" font-size="9" font-family="JejuHallasan,sans-serif">fruit</text>` +
    `<g><animateMotion dur="3.6s" repeatCount="indefinite" path="M60 60 L90 60 L30 60 L60 60 L60 30 L60 90 L60 60"/>${hand('pinch', 8.2, 8.8)}</g>`],
  take: ['Pinch to take it', sprout(60, 40) + `<circle class="pulse" cx="60" cy="34" r="16" fill="none" stroke="${GOLD}" stroke-width="3"/>` +
    `<g><animateMotion dur="2s" repeatCount="indefinite" path="M74 104 L60 36" keyTimes="0;0.55;1" keyPoints="0;1;1" calcMode="linear"/>${hand('pinch', 8.2, 8.8)}</g>`],
  hole: ['Keep pinching\nover the hole', '<ellipse cx="60" cy="98" rx="26" ry="8" fill="rgba(91,63,40,.9)" stroke="rgba(246,239,224,.5)" stroke-width="1.5"/>' +
    `<ellipse class="pulse" cx="60" cy="98" rx="34" ry="11" fill="none" stroke="${GOLD}" stroke-width="3"/>` +
    `<g class="bob">${sprout(60, 72)}<g transform="translate(60 52)">${hand('pinch', 8.2, 8.8)}</g></g>`],
  lift: ['Pinch & lift:\nthe stem follows', sprout(60, 104) + follow('M60 92 C52 76 68 60 60 26', 'pinch', 8.2, 8.8, 2.2)]
};
const CARDS = {
  shape: ['Shape the clay', ['pull', 'smooth', 'thumb']],
  colour: ['Give it a colour', ['hue', 'thumb']],
  root: ['Grow a root', ['sprout', 'bend']],
  choose: ['Choose a form', ['count']],
  assemble: ['Arrange it', ['arrange', 'thumb']],
  take: ['Take your plant', ['take', 'hole']],
  grow: ['Grow its stem', ['lift']]
};

const box = document.createElement('div');
box.id = 'tut'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
document.body.appendChild(box);
const seen = new Set();
let shutT = 0;
function shut() {
  if (!box.classList.contains('on')) return;
  box.classList.remove('on'); clearTimeout(shutT);
  setTimeout(() => { window.__tutOn = false; }, 250);
}
box.addEventListener('pointerup', e => { e.stopPropagation(); shut(); });
box.addEventListener('pointerdown', e => e.stopPropagation());
function show(key, hold) {
  const c = CARDS[key]; if (!c) return;
  const dur = hold || (3.6 + c[1].length * 1.2);
  box.innerHTML = `<div class="tbox"><h3>${c[0]}</h3><div class="trow">` +
    c[1].map(p => `<div class="tp"><svg viewBox="0 0 120 120" aria-hidden="true">${PANELS[p][1]}</svg><span>${PANELS[p][0]}</span></div>`).join('') +
    `</div><div class="tbar" style="--d:${dur}s"><i></i></div><div class="tskip">tap to start</div></div>`;
  box.setAttribute('aria-label', c[0] + ': ' + c[1].map(p => PANELS[p][0].replace('\n', ' ')).join(', '));
  window.__tutOn = true;
  requestAnimationFrame(() => box.classList.add('on'));
  clearTimeout(shutT); shutT = setTimeout(shut, dur * 1000);
}

// which card the moment calls for: the camera's gestures only
function keyNow() {
  try {
    if (!camOn) return '';
    if (typeof planting !== 'undefined' && planting) return planting === 'pl_wait' ? 'take' : planting === 'pl_draw' ? 'grow' : '';
    if (state !== 'top') return '';
    if (mode === 'sculpt') return kind === 'root' ? 'root' : 'shape';
    if (mode === 'color') return 'colour';
    if (mode === 'choose') return 'choose';
    if (mode === 'assemble') return 'assemble';
  } catch (_) {}
  return '';
}
let last = '', since = 0;
setInterval(() => {
  const k = keyNow(), now = performance.now();
  if (k !== last) { last = k; since = now; }
  if (!k && box.classList.contains('on')) shut();           // the step moved on, or the camera went off
  // a short wait, so a card never lands in the middle of the chapter title or the camera waking up
  if (k && !seen.has(k) && now - since > 700 && !box.classList.contains('on')) { seen.add(k); show(k); }
}, 150);
window.__tut = { show, shut, get seen() { return [...seen]; } };
})();
