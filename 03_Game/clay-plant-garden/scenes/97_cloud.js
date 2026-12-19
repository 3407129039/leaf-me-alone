/* 97_cloud.js — the shared garden.
 *
 * What a visitor sculpts is three outlines and a few numbers, so that is what is
 * saved: the leaf and fruit outlines, the root's branches, the form, density,
 * fruit size and fruit colour. A few kilobytes, not a model. When the garden
 * opens, the saved rows are put back through the same builders the game already
 * uses (buildLeaf, buildFruit, buildRoot, buildPlant), so a plant grown on
 * another computer comes back exactly as its maker left it.
 *
 * Nothing already in the game changes. This file only reads the globals the
 * scene files declare, wraps accept() to remember an outline as it is kept, and
 * adds itself to the end of the onPlanted hook that 12_garden_judges.js sets.
 *
 * With no Supabase details in garden/config.js, it falls back to this browser's
 * own storage, so the game still works offline and on a plain file:// open.
 */
(function () {
  'use strict';
  var CFG = window.GARDEN_CLOUD || {};
  // Supabase's Data API page shows the URL with /rest/v1/ on the end; the calls below add
  // that themselves, so take whatever was pasted back to the project's own address.
  var ROOT = String(CFG.url || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  var LIVE = !!(ROOT && CFG.key);
  var SHOW = Math.max(0, Math.min(60, CFG.show == null ? 24 : CFG.show));
  var TABLE = 'garden_plants';
  var r4 = function (v) { return Math.round(v * 1e4) / 1e4; };
  var r3 = function (v) { return Math.round(v * 1e3) / 1e3; };

  /* ---------- where the rows live ---------- */
  var store = LIVE ? {
    list: function (n) {
      return fetch(ROOT + '/rest/v1/' + TABLE +
        '?select=id,nick,body,seed&order=created_at.desc&limit=' + n,
        { headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key } })
        .then(function (r) { if (!r.ok) throw new Error('read ' + r.status); return r.json(); });
    },
    add: function (row) {
      return fetch(ROOT + '/rest/v1/' + TABLE, {
        method: 'POST',
        headers: {
          apikey: CFG.key, Authorization: 'Bearer ' + CFG.key,
          'Content-Type': 'application/json', Prefer: 'return=minimal'
        },
        body: JSON.stringify(row)
      }).then(function (r) { if (!r.ok) throw new Error('write ' + r.status); });
    }
  } : {
    list: function (n) {
      var a = [];
      try { a = JSON.parse(localStorage.getItem('lma_garden') || '[]'); } catch (e) {}
      return Promise.resolve(a.slice(-n).reverse());
    },
    add: function (row) {
      try {
        var a = JSON.parse(localStorage.getItem('lma_garden') || '[]');
        a.push({ id: 'local_' + Date.now().toString(36), nick: row.nick, body: row.body, seed: row.seed });
        localStorage.setItem('lma_garden', JSON.stringify(a.slice(-80)));
      } catch (e) {}
      return Promise.resolve();
    }
  };

  /* ---------- a name, asked once and kept in this browser ---------- */
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '#nickAsk{position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:rgba(43,32,22,.44)}' +
      '#nickAsk .nk{background:var(--paper2,#F6EFE0);border:2px solid var(--ink,#3B2A1E);padding:26px 30px 22px;' +
      'box-shadow:6px 6px 0 rgba(91,63,40,.2);min-width:320px;max-width:86vw}' +
      '#nickAsk .nkq{margin:0 0 14px;font:700 19px/1.3 var(--head,sans-serif);color:var(--slate,#5B3F28)}' +
      '#nickAsk input{width:100%;box-sizing:border-box;padding:10px 12px;border:1.6px solid var(--ink,#3B2A1E);' +
      'background:#fff;font:400 16px/1.3 var(--body,sans-serif);color:var(--ink,#3B2A1E)}' +
      '#nickAsk .nkb{display:flex;gap:10px;justify-content:flex-end;margin-top:16px}' +
      '#nickAsk button{border:0;padding:9px 18px;cursor:pointer;font:800 13px/1 var(--head,sans-serif);' +
      'letter-spacing:.12em;text-transform:uppercase;background:var(--slate,#5B3F28);color:var(--paper2,#F6EFE0)}' +
      '#nickAsk #nkSkip{background:transparent;color:var(--slate,#5B3F28);box-shadow:inset 0 0 0 1.6px var(--slate,#5B3F28)}' +
      // on a phone the keyboard takes the lower half: the question sits at the top, with buttons a thumb can hit
      '@media (pointer:coarse){#nickAsk{align-items:start;padding-top:calc(3vh + env(safe-area-inset-top))}' +
      '#nickAsk .nk{padding:3vh 4vh 2.6vh}#nickAsk button{padding:2.2vh 3.4vh;font-size:14px}}';
    document.head.appendChild(st);
  })();

  function clean(s) {
    s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f<>&"'`\\]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim().slice(0, 20);
    return /^[\p{L}\p{N} ._-]*$/u.test(s) ? s : s.replace(/[^\p{L}\p{N} ._-]/gu, '');
  }
  function askName() {
    return new Promise(function (done) {
      var had = null;
      try { had = localStorage.getItem('lma_nick'); } catch (e) {}
      if (had != null || CFG.ask_name === false) return done(clean(had || ''));
      var box = document.createElement('div');
      box.id = 'nickAsk';
      box.innerHTML =
        '<div class="nk"><p class="nkq">Who grew this one?</p>' +
        '<input id="nkIn" maxlength="20" placeholder="a name, or leave it empty" autocomplete="off">' +
        '<div class="nkb"><button id="nkSkip" type="button">Skip</button>' +
        '<button id="nkOk" type="button">Plant it</button></div></div>';
      document.body.appendChild(box);
      var inp = box.querySelector('#nkIn');
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
      function finish(v) {
        try { localStorage.setItem('lma_nick', v); } catch (e) {}
        box.remove();
        done(v);
      }
      box.querySelector('#nkOk').onclick = function () { finish(clean(inp.value)); };
      box.querySelector('#nkSkip').onclick = function () { finish(''); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') finish(clean(inp.value)); };
    });
  }


  /* ---------- a row the table will take ---------- */
  function thin(a) { return a.filter(function (_, i) { return i % 2 === 0 || i === a.length - 1; }); }
  function fit(body) {
    var n = 0;
    while (JSON.stringify(body).length > 38000 && n++ < 6) {
      if (body.out.leaf.length > 24) body.out.leaf = thin(body.out.leaf);
      if (body.out.fruit.length > 24) body.out.fruit = thin(body.out.fruit);
      body.out.root.forEach(function (b) {
        if (b.p.length > 6) { b.p = thin(b.p); b.sw = thin(b.sw); }
      });
      if (n > 3 && body.jury) { delete body.jury.nearest; }
    }
    return body;
  }
  /* ---------- a word that it worked, or did not ---------- */
  function toast(t) {
    var el = document.getElementById('cloudToast');
    if (!el) {
      el = document.createElement('div'); el.id = 'cloudToast'; el.setAttribute('role', 'status');
      var st = document.createElement('style');
      st.textContent = '#cloudToast{position:fixed;left:50%;top:calc(3vh + env(safe-area-inset-top));z-index:130;transform:translate(-50%,-1vh);' +
        'padding:1.4vh 2.6vh;border-radius:var(--r,1vh);border:1px solid var(--glassline,rgba(59,42,30,.58));background:var(--glass,rgba(246,239,224,.7));' +
        'backdrop-filter:blur(1.2vh);-webkit-backdrop-filter:blur(1.2vh);font:400 2.4vh/1.3 var(--ui,sans-serif);color:var(--ink,#3B2A1E);' +
        'opacity:0;transition:opacity .5s,transform .5s;pointer-events:none;white-space:nowrap}' +
        '#cloudToast.on{opacity:1;transform:translate(-50%,0)}@media (pointer:coarse){#cloudToast{font-size:3.4vh}}';
      document.head.appendChild(st); document.body.appendChild(el);
    }
    el.textContent = t; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3800);
  }

  /* ---------- remember each outline as its part is kept ---------- */
  var shape = {};
  var keepAccept = window.accept;
  if (typeof keepAccept === 'function') {
    window.accept = function () {
      try {
        if (typeof mode !== 'undefined' && mode === 'reveal' && W && H) {
          if (kind === 'root') {
            shape.root = RB.map(function (b) {
              return {
                p: b.p.map(function (q) { return [r4(q[0] / W), r4(q[1] / H)]; }),
                sw: b.sw.map(r3), par: b.par,
                atS: b.atS == null ? 0 : r3(b.atS / H),
                r0: r4((b.r0 == null ? H * 0.036 : b.r0) / H)
              };
            });
          } else if (kind === 'leaf' || kind === 'fruit') {
            shape[kind] = P.map(function (q) { return [r4(q[0] / W), r4(q[1] / H)]; });
          }
        }
      } catch (e) {}
      return keepAccept.apply(this, arguments);
    };
  }

  /* ---------- a saved row, back into a plant ---------- */
  // The outlines are held as fractions of the sculpting canvas, so a plant grown
  // on a wide screen comes back the same shape on a narrow one.
  function put(name, data) {
    if (name === 'root') {
      RB = data.map(function (b) {
        return {
          p: b.p.map(function (q) { return [q[0] * W, q[1] * H]; }),
          sw: b.sw.slice(), par: b.par, atS: b.atS * H,
          r0: (b.r0 == null ? 0.036 : b.r0) * H
        };
      });
    } else {
      P = data.map(function (q) { return [q[0] * W, q[1] * H]; });
    }
  }
  function ruleFor(name, data) {          // no await here: the globals are swapped and put back at once
    var hP = P, hRB = RB, hK = kind;
    try { put(name, data); kind = name; return (name === 'root' ? rootRead() : readCurrent()).rule; }
    finally { P = hP; RB = hRB; kind = hK; }
  }
  function makePart(name, data, pre, tx, stx, fcol) {
    var hP = P, hRB = RB, hK = kind, hC = fruitColor.getHex();
    try {
      put(name, data); kind = name;
      // the fruit takes its colour as it is built, so it must be the saved one now, not later at buildPlant
      if (name === 'fruit' && fcol) fruitColor.set(fcol).convertSRGBToLinear();
      return name === 'leaf' ? buildLeaf(pre, tx)
        : name === 'fruit' ? buildFruit(pre, tx, stx)
          : buildRoot(pre, tx);
    } finally { P = hP; RB = hRB; kind = hK; fruitColor.setHex(hC); }
  }
  function partOf(name, data, fcol) {
    var pre = ruleFor(name, data);
    return Promise.all([texSet(pre.k, true), name === 'fruit' ? texSet('root_woody', true) : null])
      .then(function (t) { return makePart(name, data, pre, t[0], t[1] || { map: null, nrm: null }, fcol); });
  }

  function grow(row) {
    var b = row.body;
    if (!b || !b.out || !b.out.leaf || !b.out.fruit || !b.out.root) return Promise.resolve(null);
    return partOf('leaf', b.out.leaf)
      .then(function (L) { return partOf('fruit', b.out.fruit, b.fcol).then(function (F) { return [L, F]; }); })
      .then(function (LF) { return partOf('root', b.out.root).then(function (R) { return [LF[0], LF[1], R]; }); })
      .then(function (p) {
        var hold = { leaf: parts.leaf, fruit: parts.fruit, root: parts.root },
          hF = plantForm, hD = dens, hS = fsz, hC = fruitColor.getHex();
        var pl;
        try {
          parts.leaf = p[0]; parts.fruit = p[1]; parts.root = p[2];
          plantForm = b.form; dens = b.dens; fsz = b.fsz;
          fruitColor.set(b.fcol).convertSRGBToLinear();
          pl = buildPlant();
        } finally {
          parts.leaf = hold.leaf; parts.fruit = hold.fruit; parts.root = hold.root;
          if (!hold.leaf) delete parts.leaf;
          if (!hold.fruit) delete parts.fruit;
          if (!hold.root) delete parts.root;
          plantForm = hF; dens = hD; fsz = hS; fruitColor.setHex(hC);
        }
        pl.rotation.x = 0;
        var inner = pl.children[0];
        pl.position.set(0, inner ? -inner.position.y : 0, 0);
        var holder = new THREE.Group();
        holder.add(pl);
        holder.position.set(b.pos.x, 0, b.pos.z);
        holder.rotation.y = b.pos.ry;
        holder.scale.setScalar(b.pos.sc);
        window.__gardenAPI.SP.add(holder);
        window.__gardenAPI.WPL.push({ o: holder, ph: Math.random() * 6.28, ry: holder.rotation.y });
        // keep the spot, so a new visitor is not planted on top of this one
        var P0 = window.__gardenAPI.PLOTS, hit = false;
        for (var i = 0; i < P0.length; i++) {
          if (Math.hypot(P0[i].x - b.pos.x, P0[i].z - b.pos.z) < 1.2) { P0[i].used = true; hit = true; }
        }
        // a spot no plot lists (an open patch the planter found by itself) is listed now, as taken
        if (!hit) P0.push({ x: b.pos.x, z: b.pos.z, used: true, cloud: true });
        // register it and put back the judgement it was given, so every visitor reads the same one
        var key = 'cloud_' + row.id;
        holder.userData.plantKey = key;
        (window.__LIBPROTO || (window.__LIBPROTO = {}))[key] = holder;
        if (b.jury && window.JURY) {
          var e = JSON.parse(JSON.stringify(b.jury));
          e.name = key;
          e.label = row.nick ? row.nick + '\u2019s plant' : 'A visitor\u2019s plant';
          e.who = row.nick ? 'made by ' + row.nick : 'made by a visitor';
          window.JURY[key] = e;
        }
        return holder;
      });
  }

  /* ---------- save, on top of whatever the judges already do ---------- */
  function wait(test, ms) {
    return new Promise(function (ok, no) {
      var t0 = Date.now();
      (function spin() {
        if (test()) return ok();
        if (Date.now() - t0 > (ms || 40000)) return no(new Error('timed out'));
        setTimeout(spin, 100);
      })();
    });
  }

  window.__cloud = { live: LIVE, store: store, grow: grow, partOf: partOf,
    get shape() { return shape; }, clean: clean };

  wait(function () { return window.__gardenAPI && window.__gardenAPI.SP && typeof buildPlant === 'function'; })
    .then(function () {
      var API = window.__gardenAPI, before = API.onPlanted;
      API.onPlanted = function (o, PL) {
        if (before) { try { before.apply(this, arguments); } catch (e) { console.warn(e); } }
        if (!shape.leaf || !shape.fruit || !shape.root) return;      // a scripted plant, nothing sculpted
        var jury = null;                                             // what the four judges just made of it
        try { jury = window.JURY[o.userData.plantKey] || null; } catch (e) {}
        var body = {
          v: 1, form: plantForm, dens: r3(dens), fsz: r3(fsz),
          fcol: (PL && PL.fcol) || '#b5644a',
          out: { leaf: shape.leaf, fruit: shape.fruit, root: shape.root },
          jury: jury,
          pos: { x: r3(o.position.x), z: r3(o.position.z), ry: r3(o.rotation.y), sc: r3(o.scale.x) }
        };
        var seed = Math.floor(Math.random() * 16777216);   // the judges' reading of this plant is drawn from this, so it is the same for everyone who sees it
        body.cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);   // this plant's own mark, so a retry never plants it twice
        fit(body);
        shape = {};
        // Written down in this browser first, before any network or any question: a phone may close or
        // reload the page at any moment (and does, when it runs short of memory). What is written down is
        // sent now, and again on the next visit if it did not get through.
        var row = { nick: null, body: body, seed: seed };
        pend(row);
        askName().then(function (nick) {
          row.nick = nick || null; pend(row);
          return send(row);
        }).catch(function (e) { console.warn('the garden could not be saved:', e); });
      };

      /* ---------- the waiting rows ---------- */
      function pending() { try { return JSON.parse(localStorage.getItem('lma_pending') || '[]'); } catch (e) { return []; } }
      function setPending(a) { try { localStorage.setItem('lma_pending', JSON.stringify(a.slice(-6))); } catch (e) {} }
      function pend(row) { var a = pending().filter(function (r) { return r.body.cid !== row.body.cid; }); a.push(row); setPending(a); }
      function done(cid) { setPending(pending().filter(function (r) { return r.body.cid !== cid; })); }
      function send(row, tries) {
        tries = tries || 0;
        return store.add(row).then(function () { done(row.body.cid); toast('Planted in the shared garden.'); })
          .catch(function (e) {
            if (tries < 2) return new Promise(function (r) { setTimeout(r, 2500 * (tries + 1)); }).then(function () { return send(row, tries + 1); });
            toast('Not saved yet \u2014 it will be sent on your next visit.');
            throw e;
          });
      }
      window.__cloud.pending = pending;

      // the garden's own plots must be listed before saved plants take theirs, or a new plant can land on one
      return wait(function () { return window.__plotsReady; }, 60000).catch(function () {})
        .then(function () { return SHOW ? store.list(SHOW) : []; })
        .catch(function (e) { console.warn('the shared garden could not be read:', e); return []; })
        .then(function (rows) {
          rows = rows || [];
          window.__cloud.state = 'rows:' + rows.length;
          // anything this browser planted that never reached the garden: send it now, and show it meanwhile
          var have = {};
          rows.forEach(function (r) { if (r.body && r.body.cid) have[r.body.cid] = 1; });
          pending().forEach(function (r) {
            if (have[r.body.cid]) { done(r.body.cid); return; }
            rows.unshift({ id: 'wait_' + r.body.cid, nick: r.nick, body: r.body, seed: r.seed });
            send(r).catch(function () {});
          });
          var i = 0;
          (function next() {
            if (i >= rows.length) return;
            var row = rows[i++];
            grow(row).catch(function (e) { console.warn('a saved plant did not grow:', e); })
              .then(function () { window.__cloud.state = 'grown:' + i; setTimeout(next, 120); });   // a short gap, so the garden keeps its frame rate
          })();
        });
    })
    .catch(function (e) { window.__cloud.state = 'failed: ' + e.message; console.warn('the shared garden is not running:', e); });
})();
