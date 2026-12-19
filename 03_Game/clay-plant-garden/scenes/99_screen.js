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
/* WeChat: the note and its arrow, up at the top right, pointing at WeChat's own ··· */
#wxTip{position:fixed;z-index:220;right:calc(7.1vw + env(safe-area-inset-right));top:calc(1.2vh + env(safe-area-inset-top));
 width:min(28.4vw,86vh);height:auto;cursor:pointer;opacity:0;transform:translateY(-1.2vh);transition:opacity .6s ease,transform .6s ease}
#wxTip.on{opacity:1;transform:none}
/* Safari on an iPhone: the garden washed pale, and the four steps on a card at the right */
#homeTip{position:fixed;inset:0;z-index:210;background:rgba(239,230,210,.62);cursor:pointer;opacity:0;transition:opacity .5s ease}
#homeTip.on{opacity:1}
#homeTip img{position:absolute;top:50%;right:calc(8vw + env(safe-area-inset-right));height:81vh;height:81dvh;width:auto;max-width:46vw;object-fit:contain;
 transform:translateY(-50%);filter:drop-shadow(0 1.2vh 3vh rgba(43,43,51,.16))}
/* held upright, the card stands in the middle; the 'turn your phone' page waits underneath until it is tapped away */
@media (orientation:portrait){#homeTip{background:rgba(239,230,210,.94)}
 #homeTip img{top:50%;left:50%;right:auto;width:84vw;height:auto;max-width:none;max-height:86vh;transform:translate(-50%,-50%)}}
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
  setInterval(() => { b.classList.toggle('off', document.body.classList.contains('planting') || !!document.querySelector('#jurylayer .jdeep.on, #jurylayer .jnear.on')); }, 300);
}

// ---- where the bars can only be removed from outside the page, say how, in the drawn notes
// WeChat: every visit, since its bars come back every visit; a tap on the note puts it away.
// Safari on an iPhone (or an iPad that cannot fill the screen): once on a device; a tap anywhere closes it.
// Add ?tips to the address to see it again.
const again = /[?&]tips\b/.test(location.search);
const ASSET = 'ui/';
if (wechat) {
  const t = new Image(); t.id = 'wxTip'; t.alt = 'Open in default browser'; t.src = ASSET + 'open_browser.png';
  t.onload = () => setTimeout(() => t.classList.add('on'), 1200);
  t.addEventListener('click', e => { e.stopPropagation(); t.classList.remove('on'); setTimeout(() => t.remove(), 700); });
  document.body.appendChild(t);
} else if ((iphone || (ios && !canFull)) && !appMode()) {
  const KEY = 'lma_home_tip';
  let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (_) {}
  if (!seen || again) {
    const w = document.createElement('div'); w.id = 'homeTip'; w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', 'Add this page to your Home Screen: tap Share, then Add to Home Screen, then Add.');
    const im = new Image(); im.alt = ''; im.src = ASSET + 'home_screen.webp'; w.appendChild(im);
    // it stays until it is deliberately tapped away: a touch has to begin on it and end on it, and not in its first moment
    let shownAt = 0, downOn = false;
    const go = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 600); try { localStorage.setItem(KEY, '1'); } catch (_) {} };
    w.addEventListener('pointerdown', e => { e.stopPropagation(); downOn = performance.now() - shownAt > 700; });
    w.addEventListener('pointerup', e => { e.stopPropagation(); if (downOn) go(); downOn = false; });
    w.addEventListener('click', e => e.stopPropagation());
    im.onload = () => setTimeout(() => { document.body.appendChild(w); shownAt = performance.now(); requestAnimationFrame(() => w.classList.add('on')); }, 600);
  }
}
})();
