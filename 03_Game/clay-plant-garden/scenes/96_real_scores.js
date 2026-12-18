"use strict";
// 96_real_scores.js — real readings for the plants a visitor makes.
//
// Until now a sculpted plant borrowed a random library plant's scores ("an invented reading").
// This file measures the four traits the fitted judges actually take, and runs the judges:
//
//   habit       <form>/<root>   form from the plant chosen on the assemble page
//                               (the page's "creeping" counts as rosette, as the model build did),
//                               root from the sculpted root: swollen -> tuber, 7+ roots -> fibrous, else woody
//   leaf        the page's own readShape() class: broad|slender|palmate|serrate|cordate|parallel
//   fruit_size  the fruit size dial, placed on the model's five-step scale xs..xl
//   fruit_col   the fruit colour, by the hue map the model build used
//
// logit = prior_logit + sum(weight * shift[level]); probability = 1/(1+e^-logit).
// Each module's weight*shift is that organ's push, which is what colours the 3D parts:
// habit -> root, leaf -> leaf, fruit_size + fruit_col -> fruit. Checked against the 69 library
// plants: the same code reproduces all 828 of their stored readings exactly.
(() => {
const JJ = window.JURY_JUDGES, NEAR = window.JURY_NEAR;
if (!JJ) return;
const DIMS = ['edible', 'medicinal', 'toxic'];
const REGS = ['China', 'India', 'NorthAmerica', 'Europe'];
const FIELDS = ['habit', 'leaf', 'fruit_size', 'fruit_col'];

// ---- measuring a sculpted plant
const SIZE = ['xs', 's', 'm', 'l', 'xl'];
function sizeOf(f) { return SIZE[Math.max(0, Math.min(4, Math.floor(f * 5))) ]; }

function colourOf(css) {                       // the page writes hsl(h,s%,60%)
  const m = /hsl\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%/.exec(css || '');
  if (!m) return null;
  const h = +m[1] % 360, s = +m[2] / 100;
  if (s < 0.18) return 'pale';                 // white / very low saturation
  if (h < 45 || h >= 335) return 'red';        // red / orange
  if (h < 70) return 'yellow';
  if (h < 170) return 'green';
  return 'dark';                               // blue / purple
}

const ROOTK = { root_tuber: 'tuber', root_fibrous: 'fibrous', root_woody: 'woody' };
const FORMK = { 1: 'tree', 2: 'rosette', 3: 'vine', 4: 'rosette' };

const held = {};                               // what each organ read when it was accepted
function snapLeaf() { try { held.leaf = readShape().rule.k; } catch (e) {} }
function snapRoot() {
  try {
    held.root = ROOTK[rootRead().rule.k] || 'woody';
    let wid = 0, area = 0;
    RB.forEach(b => b.p.forEach((q, i) => {
      const r = Math.max(3, rad(b, i));
      if (r > wid) wid = r;
      area += r * 2 * (b.p.length > 1 ? (brLen(b) / (b.p.length - 1)) : 0);
    }));
    held.root_evidence = { segments: RB.length, widest: +(wid * 2 / W).toFixed(3),
                           fill: +(area / (W * H)).toFixed(3) };
  } catch (e) {}
}

function traitsNow() {
  return { habit: (FORMK[plantForm] || 'rosette') + '/' + (held.root || 'woody'),
           leaf: held.leaf || null,
           fruit_size: sizeOf(typeof fsz === 'number' ? fsz : 0.45),
           fruit_col: colourOf(typeof fruitCss === 'string' ? fruitCss : '') };
}

// ---- the judges
function judge(j, t) {
  const out = {};
  for (const d of DIMS) {
    const g = j.judgements[d]; let sum = 0; const parts = {};
    for (const mk in g.modules) {
      const m = g.modules[mk];
      if (!m.weight) { parts[mk] = 0; continue; }
      const v = t[mk], s = (m.shift && v != null && v in m.shift) ? m.shift[v] : m.default_shift;
      parts[mk] = m.weight * s; sum += parts[mk];
    }
    out[d] = { p: 1 / (1 + Math.exp(-(g.prior_logit + sum))), base: g.base_rate,
               odds: Math.exp(sum), cv_auc: g.cv_auc,
               z: { root: parts.habit || 0, leaf: parts.leaf || 0,
                    fruit: (parts.fruit_size || 0) + (parts.fruit_col || 0) } };
  }
  return out;
}

// which line the judge says. Three bands by odds, as the library plants' own lines fall:
// 1.5 and up, 0.75 to 1.5, below 0.75. One band of each dimension has two lines; pick one
// from the plant itself, so the same plant always hears the same sentence.
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0) }
function lineFor(reg, di, odds, t) {
  const L = (window.JURY_LINES || {})[reg] || [];
  const band = odds >= 1.5 ? 0 : odds >= 0.75 ? 1 : 2;
  const alt = hash(reg + di + FIELDS.map(f => t[f]).join('|')) & 1;
  const i = di === 0 ? (band === 0 ? alt : band + 1)      // edible: the top band has two lines
                     : (band === 2 ? 2 + alt : band);     // medicinal, toxic: the bottom band has two
  return L[di * 4 + i] || L[di * 4] || '';
}

// ---- the fifth model: the nearest real species among the 154 the library draws on.
// Matched on the same four coded traits, one point for each that differs and half a point
// where either side has no value recorded. This is not the distance the manuscript plants
// were matched by, which used more than these four traits.
function nearestTo(t) {
  if (!NEAR || !NEAR.length) return { nearest: [], tally: {} };
  const scored = NEAR.map(sp => {
    let d = 0;
    for (const f of FIELDS) {
      const a = t[f], b = sp.traits[f];
      if (a == null || b == null) d += 0.5; else if (a !== b) d += 1;
    }
    return { species: sp.species, family: sp.family, dist: d, traits: sp.traits, uses: sp.uses };
  }).sort((a, b) => a.dist - b.dist || (a.species < b.species ? -1 : 1)).slice(0, 6);
  const tally = {};
  for (const u of ['med', 'tox', 'edi'])
    tally[u] = scored.filter(n => Object.keys(n.uses).some(g => n.uses[g].indexOf(u) >= 0)).length;
  return { nearest: scored, tally };
}

// ---- one whole reading, in the shape the jury panels read
function entryFor(t, name, who, rootEv) {
  const e = { book: 'garden', name, label: name, who, traits: t,
              root_evidence: rootEv || held.root_evidence || null, r: {}, spread: {}, extremes: {} };
  const near = nearestTo(t); e.nearest = near.nearest; e.tally = near.tally;
  REGS.forEach(g => {
    const s = judge(JJ[g], t); e.r[g] = {};
    DIMS.forEach((d, di) => {
      const v = s[d], z = { root: +v.z.root.toFixed(3), leaf: +v.z.leaf.toFixed(3), fruit: +v.z.fruit.toFixed(3) };
      const top = Object.keys(z).sort((a, b) => Math.abs(z[b]) - Math.abs(z[a]))[0];
      e.r[g][d] = { p: +v.p.toFixed(4), base: +v.base.toFixed(4), odds: +v.odds.toFixed(3),
                    cv_auc: v.cv_auc, z, top, say: lineFor(g, di, v.odds, t) };
    });
  });
  DIMS.forEach(d => {
    const lo = REGS.map(g => Math.log(e.r[g][d].odds)), m = lo.reduce((a, b) => a + b) / lo.length;
    e.spread[d] = +(Math.sqrt(lo.reduce((a, b) => a + (b - m) ** 2, 0) / lo.length) * 2).toFixed(3);
    e.extremes[d] = [REGS[lo.indexOf(Math.max.apply(null, lo))], REGS[lo.indexOf(Math.min.apply(null, lo))]];
  });
  return e;
}

// ---- read each organ as the visitor accepts it
const keep = window.accept;
window.accept = function () {
  try {
    if (typeof mode !== 'undefined' && mode === 'reveal') {
      if (kind === 'leaf') snapLeaf(); else if (kind === 'root') snapRoot();
    }
  } catch (e) {}
  return keep ? keep.apply(this, arguments) : undefined;
};

// traits of a plant that is not the one on the sculpt page (the nine at the well), from what
// its own build read: the form number, the root rule's key, the leaf rule's key, the size dial,
// and the fruit's hue and saturation as the build set them.
function traitsOf(form, rootK, leafK, f, hue, sat) {
  return { habit: (FORMK[form] || 'rosette') + '/' + (ROOTK[rootK] || 'woody'),
           leaf: leafK || null, fruit_size: sizeOf(f),
           fruit_col: colourOf('hsl(' + Math.round(hue * 360) + ',' + Math.round(sat * 100) + '%,60%)') };
}

window.__realScore = { traitsNow, traitsOf, entryFor, judge, nearestTo, colourOf, sizeOf,
                       snapLeaf, snapRoot, get held() { return held }, FORMK, ROOTK };
})();
