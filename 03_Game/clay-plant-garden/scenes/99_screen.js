"use strict";
// 99_screen.js — on a phone or tablet, give the garden the whole screen where the browser allows it,
// and say how where it does not. Nothing here runs with a mouse.
//   - Android browsers and iPad Safari can fill the screen: a small button under the "i" does it.
//   - iPhone Safari cannot, but the page saved to the Home Screen opens with no browser bars at all.
//   - WeChat keeps its own bars whatever a page asks; opened in the phone's browser it does not.
// Each tip shows once on a device, fades by itself, and goes at a tap.
(() => {
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
if (!touch) return;

const ua = navigator.userAgent || '';
const wechat = /MicroMessenger/i.test(ua);
const ios = /iP(hone|od|ad)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const iphone = /iP(hone|od)/.test(ua);
const appMode = () => navigator.standalone === true
  || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches;
const el = document.documentElement;
const canFull = !!(el.requestFullscreen || el.webkitRequestFullscreen) && !wechat;
const full = () => document.fullscreenElement || document.webkitFullscreenElement || null;

const st = document.createElement('style');
st.textContent = `
#fullBtn{position:fixed;z-index:70;padding:0;cursor:pointer;border-radius:50%;
 left:calc(var(--u)*44 + env(safe-area-inset-left));top:calc(var(--u)*150 + env(safe-area-inset-top));
 width:calc(var(--u)*86);height:calc(var(--u)*86);display:grid;place-items:center;
 border:1px solid var(--glassline);background:var(--glass);color:var(--ink);
 backdrop-filter:blur(calc(var(--u)*8)) saturate(1.1);-webkit-backdrop-filter:blur(calc(var(--u)*8)) saturate(1.1);
 box-shadow:0 calc(var(--u)*5) calc(var(--u)*12) rgba(43,43,51,.14)}
#fullBtn svg{width:52%;height:52%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#fullBtn.off{display:none}
#screenTip{position:fixed;left:50%;top:calc(3.2vh + env(safe-area-inset-top));z-index:90;transform:translateX(-50%);
 width:max-content;max-width:min(78vw,120vh);padding:1.6vh 2.6vh;border-radius:var(--r);border:1px solid var(--glassline);
 background:var(--glass);backdrop-filter:blur(1.4vh) saturate(1.15);-webkit-backdrop-filter:blur(1.4vh) saturate(1.15);
 box-shadow:0 1vh 2.4vh rgba(43,43,51,.16);font:400 3.4vh/1.4 var(--ui);color:var(--ink);text-align:center;
 opacity:0;transition:opacity .6s ease;pointer-events:none}
#screenTip.on{opacity:1;pointer-events:auto}
#screenTip small{display:block;margin-top:.5vh;font:400 2.4vh/1.4 var(--body);color:var(--slate)}
`;
document.head.appendChild(st);

// ---- the button, where the browser can fill the screen
if (canFull && !appMode()) {
  const b = document.createElement('button');
  b.id = 'fullBtn'; b.type = 'button'; b.setAttribute('aria-label', 'Full screen');
  const OPEN = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const SHUT = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const paint = () => { b.innerHTML = full() ? SHUT : OPEN; };
  paint();
  b.addEventListener('click', e => {
    e.stopPropagation();
    try {
      const p = full() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
                       : (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  });
  addEventListener('fullscreenchange', paint); addEventListener('webkitfullscreenchange', paint);
  document.body.appendChild(b);
  // out of the way while a plant is carried, like the "i"
  setInterval(() => { b.classList.toggle('off', document.body.classList.contains('planting')); }, 400);
}

// ---- one tip, once, where the bars can only be removed from outside the page
let tip = null;
if (wechat) tip = ['WeChat keeps its bars over the garden.', 'Tap ··· at the top right, then open it in your browser.'];
else if (iphone && !appMode()) tip = ['For the whole screen: tap Share, then Add to Home Screen.', 'Open the garden from its icon: no browser bars.'];
else if (ios && !canFull && !appMode()) tip = ['For the whole screen: tap Share, then Add to Home Screen.', ''];
const KEY = 'lma_screen_tip';
let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (_) {}
if (tip && !seen) {
  const t = document.createElement('div');
  t.id = 'screenTip'; t.setAttribute('role', 'note');
  t.innerHTML = tip[0] + (tip[1] ? '<small>' + tip[1] + '</small>' : '');
  document.body.appendChild(t);
  const go = () => { t.classList.remove('on'); setTimeout(() => t.remove(), 700); };
  t.addEventListener('click', go);
  setTimeout(() => { t.classList.add('on'); try { localStorage.setItem(KEY, '1'); } catch (_) {} }, 1800);
  setTimeout(go, 1800 + 9000);
}
})();
