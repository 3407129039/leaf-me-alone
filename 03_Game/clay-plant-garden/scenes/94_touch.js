"use strict";
// 94_touch.js — the same garden, played with a thumb.
//
// A stick on the left walks and turns; the rest of the screen looks around, as a mouse drag does.
// What the mouse did by hovering and by its wheel is done here by tapping and by pinching.
// Nothing is added on a machine with a mouse: the page is left exactly as it was.
(() => {
const coarse = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
if (!coarse) return;
document.body.classList.add('touch');
window.__pad = { f: 0, turn: 0 };

// ---------- the stick ----------
const pad = document.createElement('div');
pad.id = 'pad'; pad.innerHTML = '<i></i>';
pad.setAttribute('aria-hidden', 'true');
document.body.appendChild(pad);
const knob = pad.querySelector('i');
let id = null, cx = 0, cy = 0, R = 1;

function grab(e) {
  const r = pad.getBoundingClientRect();
  cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width * .38;
  id = e.pointerId; pad.setPointerCapture(id); pad.classList.add('held');
  move(e); e.preventDefault(); e.stopPropagation();
}
function move(e) {
  if (e.pointerId !== id) return;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / R);
  dx = dx / d * k * R; dy = dy / d * k * R;
  knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
  const dead = .16, g = v => Math.abs(v) < dead ? 0 : (v - Math.sign(v) * dead) / (1 - dead);
  window.__pad.f = g(-dy / R);        // up the screen is forward
  window.__pad.turn = g(-dx / R);     // left turns left, as A does
  e.preventDefault(); e.stopPropagation();
}
function let_go(e) {
  if (e.pointerId !== id) return;
  id = null; pad.classList.remove('held');
  knob.style.transform = '';
  window.__pad.f = window.__pad.turn = 0;
}
pad.addEventListener('pointerdown', grab);
pad.addEventListener('pointermove', move);
pad.addEventListener('pointerup', let_go);
pad.addEventListener('pointercancel', let_go);

// it belongs to the walk, and to nothing else
setInterval(() => {
  const b = document.body;
  const on = b.classList.contains('walking') && !b.classList.contains('planting')
    && !document.querySelector('.jdeep.on');
  pad.classList.toggle('on', on);
  if (!on && id !== null) { id = null; knob.style.transform = ''; window.__pad.f = window.__pad.turn = 0; }
}, 200);

// ---------- the way back from the well ----------
// With a keyboard, Esc climbs out of the well. A phone has no Esc, so at the well a button in the stick's place does it.
const out = document.createElement('button');
out.id = 'wellOut'; out.type = 'button'; out.textContent = '\u2190 Garden';
out.setAttribute('aria-label', 'Back to the garden');
document.body.appendChild(out);
out.addEventListener('click', e => {
  e.stopPropagation();
  try { if (state === 'top' && !walking && !(window.__plant && window.__plant.PL)) leaveWell(); } catch (_) {}
});
setInterval(() => {
  let at = false;
  try { at = state === 'top' && !walking && !(window.__plant && window.__plant.PL) && !document.querySelector('.jdeep.on'); } catch (_) {}
  out.classList.toggle('on', at);
}, 250);

// ---------- pinch, where the wheel swelled a root ----------
// Two fingers over the sculpting canvas thicken or thin the root under them, as the wheel did.
const ov = document.getElementById('ov');
if (ov) {
  const live = new Map();
  let base = 0;
  const span = () => { const p = [...live.values()]; return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
  const mid = () => { const p = [...live.values()]; return [(p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2]; };
  ov.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    live.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (live.size === 2) base = span();
  }, true);
  ov.addEventListener('pointermove', e => {
    if (!live.has(e.pointerId)) return;
    live.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (live.size !== 2 || typeof kind === 'undefined' || kind !== 'root' || mode !== 'sculpt') return;
    const now = span(); if (!base) { base = now; return; }
    const f = now / base; if (Math.abs(f - 1) < .02) return;
    base = now;
    try {
      const [mx, my] = mid(), p = pos({ clientX: mx, clientY: my }), n = rNearest(p[0], p[1]);
      if (n && n.d < Math.min(W, H) * .16) { swellAt(n, Math.max(.9, Math.min(1.1, f))); sfx.drag(6); }
    } catch (err) {}
    e.preventDefault();
  }, true);
  const forget = e => { live.delete(e.pointerId); if (live.size < 2) base = 0; };
  ov.addEventListener('pointerup', forget, true);
  ov.addEventListener('pointercancel', forget, true);
}

// ---------- held the wrong way up ----------
const turn = document.createElement('div');
turn.id = 'turnme';
turn.innerHTML = '<p>Turn your phone sideways.<br><span>The garden is wider than it is tall.</span></p>';
document.body.appendChild(turn);
const checkTurn = () => turn.classList.toggle('on', innerHeight > innerWidth * 1.12);
addEventListener('resize', checkTurn);
addEventListener('orientationchange', () => setTimeout(checkTurn, 300));
checkTurn();
})();
