"use strict";
// 95_hints.js — the line that sends you to the well shows itself, then gets out of the way.
//
// It says its piece when the garden opens and fades after a few seconds. If you are still
// wandering a minute later and have not reached the well, it says it again. Nothing else
// in the game changes: this only fades the note in and out while you are walking.
(() => {
const SHOW = 7000;      // how long it stays the first time, and each time after
const AGAIN = 60000;    // how long you may wander before it offers again
let el = null, since = 0, shownAt = 0, hiddenAt = 0, was = false;

function walking() {
  if (!document.body.classList.contains('walking')) return false;
  try { return !window.__garden || window.__garden.state === 'walk'; } catch (e) { return true; }
}

function tick() {
  if (!el) el = document.getElementById('note');
  if (!el) return;
  const now = performance.now(), on = walking();

  if (on && !was) { since = now; shownAt = now; hiddenAt = 0; el.classList.remove('away'); }   // the garden has just opened
  if (!on) { el.classList.remove('away'); was = false; return; }
  was = true;

  if (!hiddenAt) {
    if (now - shownAt > SHOW) { el.classList.add('away'); hiddenAt = now; }                     // said once, now out of the way
  } else if (now - hiddenAt > AGAIN) {
    el.classList.remove('away'); shownAt = now; hiddenAt = 0;                                   // still wandering: offer again
  }
}
setInterval(tick, 250);

// a walker who wants it back: moving the pointer to the bottom of the screen brings it up
addEventListener('pointermove', e => {
  if (!el || !walking() || !hiddenAt) return;
  if (e.clientY > innerHeight * 0.86) { el.classList.remove('away'); shownAt = performance.now(); hiddenAt = 0; }
}, { passive: true });
})();
