// What's new page: version switch, feature explorer and the small try-it sketches (no dependencies)
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rels = $$('.wn-rel'); if (!rels.length) return;
  document.documentElement.classList.add('wn-js');
  const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };

  // ---------- drawing helpers ----------
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at = {}, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const svg = (box, w, h, label) => el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'group', 'aria-label': label }, box);
  const hit = (e, label, fn) => {   // makes an SVG shape work like a button
    e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', label); e.classList.add('hit');
    e.addEventListener('click', fn);
    e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); fn(); } });
  };
  function frame(box, hint) {
    const top = document.createElement('div'); top.className = 'wd-bar'; box.appendChild(top);
    const cv = document.createElement('div'); cv.className = 'wd-cv'; box.appendChild(cv);
    const out = document.createElement('div'); out.className = 'wd-out mono'; out.setAttribute('aria-live', 'polite'); box.appendChild(out);
    const p = document.createElement('p'); p.className = 'wd-hint'; p.innerHTML = '<b>Try it</b> '; p.append(hint + ' A sketch of the idea, not Revit itself.'); box.appendChild(p);
    return { top, cv, out };
  }
  function choice(top, names, fn, start = 0) {
    const bs = names.map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => set(i); top.appendChild(b); return b; });
    const set = i => { bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); fn(i); };
    bs.forEach((b, k) => b.setAttribute('aria-pressed', k === start));
    return set;
  }
  function action(top, name, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'act'; b.textContent = name; b.onclick = fn; top.appendChild(b); return b; }
  function dim(g, x1, y1, x2, y2, text) {
    const v = x1 === x2; el('line', { x1, y1, x2, y2, class: 'dm' }, g);
    [[x1, y1], [x2, y2]].forEach(([x, y]) => el('line', { x1: x - 4, y1: y + 4, x2: x + 4, y2: y - 4, class: 'dm' }, g));
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, t = el('text', { x: v ? mx - 5 : mx, y: v ? my : my - 5, 'text-anchor': 'middle', class: 'dt' }, g, text);
    if (v) t.setAttribute('transform', `rotate(-90 ${mx - 5} ${my})`);
  }

  const demos = {
    grids(box) {
      const f = frame(box, 'Drag a red grid line, or use the arrow keys, and watch the spacings.');
      let mode = 0; const xs = [70, 180, 290, 400], ys = [70, 140, 210];
      const s = svg(f.cv, 480, 260, 'Grid layout');
      const g = el('g', {}, s); let focus = -1;
      const bub = (x, y, t) => { el('circle', { cx: x, cy: y, r: 12, class: 'bub' }, g); el('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'bt' }, g, t); };
      const move = (i, x) => { const lo = i ? xs[i - 1] + 30 : 40, hi = i < 3 ? xs[i + 1] - 30 : 440; xs[i] = Math.max(lo, Math.min(hi, Math.round(x / 5) * 5)); draw(); };
      function draw() {
        g.replaceChildren();
        if (mode !== 1) {
          ys.forEach((y, i) => { el('line', { x1: 34, y1: y, x2: 450, y2: y, class: 'gl' }, g); bub(22, y, i + 1); });
          xs.forEach((x, i) => { el('line', { x1: x, y1: 52, x2: x, y2: 236, class: 'gl red' }, g); bub(x, 40, 'ABCD'[i]); if (i) dim(g, xs[i - 1], 20, x, 20, ((x - xs[i - 1]) * .05).toFixed(2) + ' m'); });
        }
        if (mode) {
          const cx = 240, cy = 262;
          [90, 140, 190].forEach((r, i) => { el('path', { d: `M${cx - r} ${cy - 6}A${r} ${r} 0 0 1 ${cx + r} ${cy - 6}`, class: 'gl arc' + (reduce ? '' : ' draw'), pathLength: 1, style: `--i:${i}` }, g); if (mode === 1) bub(cx - r, cy - 16, 'R' + (i + 1)); });
          if (mode === 1) [30, 60, 90, 120, 150].forEach(a => { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); el('line', { x1: cx + 70 * c, y1: cy - 70 * n, x2: cx + 205 * c, y2: cy - 205 * n, class: 'gl' }, g); });
        }
        if (mode !== 1) xs.forEach((x, i) => {
          const h = el('rect', { x: x - 14, y: 28, width: 28, height: 210, class: 'grab', tabindex: 0, role: 'slider', 'aria-label': 'Grid ' + 'ABCD'[i], 'aria-valuemin': 0, 'aria-valuemax': 20, 'aria-valuenow': ((x - 40) * .05).toFixed(2) }, g);
          h.addEventListener('pointerdown', e => {
            e.preventDefault(); const m = ev => { const r = s.getBoundingClientRect(); focus = -1; move(i, (ev.clientX - r.left) * 480 / r.width); };
            const u = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); };
            addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', u);
          });
          h.addEventListener('keydown', e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); focus = i; move(i, xs[i] + d); } });
          if (focus === i) h.focus();
        });
        f.out.textContent = mode === 1 ? '3 arcs · 5 radial grids' : `A to D: ${((xs[3] - xs[0]) * .05).toFixed(2)} m` + (mode ? ' · 3 arcs' : '');
      }
      choice(f.top, ['Straight', 'Curved', 'Both'], i => { mode = i; draw(); }, 0); draw();
    },
    columns(box) {
      const f = frame(box, 'Choose a type, then click columns on the plan.');
      let kind = 1; const types = ['Rectangle', 'Round', 'L-shape', 'Leave out'], st = Array(12).fill(0);
      const s = svg(f.cv, 480, 230, 'Column plan');
      for (let i = 0; i < 4; i++) el('line', { x1: 75 + i * 110, y1: 15, x2: 75 + i * 110, y2: 215, class: 'gl' }, s);
      for (let i = 0; i < 3; i++) el('line', { x1: 30, y1: 45 + i * 70, x2: 450, y2: 45 + i * 70, class: 'gl' }, s);
      const gs = st.map((_, i) => { const x = 75 + (i % 4) * 110, y = 45 + Math.floor(i / 4) * 70, g = el('g', { transform: `translate(${x} ${y})` }, s); hit(g, `Column ${'ABCD'[i % 4]}${Math.floor(i / 4) + 1}`, () => { st[i] = kind; put(i, true); }); return g; });
      function put(i, pop) {
        const g = gs[i], k = st[i]; g.replaceChildren(); el('rect', { x: -26, y: -26, width: 52, height: 52, class: 'pad' }, g);
        const c = 'col' + (k ? ' ch' : '') + (pop && !reduce ? ' pop' : '');
        if (k === 0) el('rect', { x: -11, y: -15, width: 22, height: 30, class: c }, g);
        if (k === 1) el('circle', { r: 14, class: c }, g);
        if (k === 2) el('path', { d: 'M-14 -16h11v21h19v11h-30z', class: c }, g);
        if (k === 3) el('path', { d: 'M-9 -9L9 9M9 -9L-9 9', class: 'gl' }, g);
        f.out.textContent = types.map((t, n) => [st.filter(v => v === n).length, t]).filter(a => a[0]).map(a => `${a[1]} ${a[0]}`).join(' · ');
      }
      choice(f.top, types, i => { kind = i; }, 1); action(f.top, 'Reset', () => { st.fill(0); st.forEach((_, i) => put(i)); }); st.forEach((_, i) => put(i));
    },
    numbering(box) {
      const f = frame(box, 'Click the rooms in the order you want them numbered.');
      const R = [[20, 20, 170, 110, 'Living'], [190, 20, 120, 80, 'Kitchen'], [310, 20, 150, 110, 'Bedroom 1'], [20, 130, 170, 90, 'Bedroom 2'], [190, 100, 120, 120, 'Hall'], [310, 130, 150, 90, 'Bath']];
      let order = [], pre = 'A-'; const s = svg(f.cv, 480, 240, 'Room plan');
      const gs = R.map(([x, y, w, h, n], i) => { const g = el('g', {}, s); el('rect', { x, y, width: w, height: h, class: 'rm' }, g); el('text', { x: x + w / 2, y: y + h / 2 - 2, 'text-anchor': 'middle', class: 'rn' }, g, n); g._t = el('text', { x: x + w / 2, y: y + h / 2 + 18, 'text-anchor': 'middle', class: 'rno' }, g); hit(g, n, () => { order.includes(i) ? order = order.filter(k => k !== i) : order.push(i); draw(); }); return g; });
      function draw() { gs.forEach((g, i) => { const k = order.indexOf(i); g.classList.toggle('sel', k >= 0); g._t.textContent = k >= 0 ? pre + String(k + 1).padStart(2, '0') : '–'; }); f.out.textContent = order.length === 6 ? 'All 6 rooms numbered' : `${order.length} of 6 rooms numbered`; }
      choice(f.top, ['A-01', '1-01', 'GF-01'], i => { pre = ['A-', '1-', 'GF-'][i]; draw(); });
      action(f.top, 'Number the rest', () => { R.forEach((_, i) => order.includes(i) || order.push(i)); draw(); }); action(f.top, 'Reset', () => { order = []; draw(); }); draw();
      // plays by itself until someone uses it
      if (!reduce) { let wait = 0; const tm = setInterval(() => { if (!box.isConnected || !box.offsetParent) return; if (order.length < 6) { order.push([0, 1, 4, 2, 5, 3][order.length]); draw(); } else if (++wait > 3) { wait = 0; order = []; draw(); } }, 750); ['pointerdown', 'keydown'].forEach(n => box.addEventListener(n, () => clearInterval(tm), { once: true, capture: true })); }
    },
    areas(box) {
      const f = frame(box, 'Switch the area type and see what it counts.');
      const s = svg(f.cv, 480, 230, 'Apartment plan');
      el('rect', { x: 40, y: 20, width: 330, height: 190, class: 'ar wall' }, s);
      [[50, 30, 150, 80], [210, 30, 150, 80], [50, 120, 100, 80], [160, 120, 200, 80]].forEach(([x, y, w, h]) => el('rect', { x, y, width: w, height: h, class: 'ar net' }, s));
      el('rect', { x: 370, y: 60, width: 70, height: 110, class: 'ar bal' }, s);
      [['Living', 125, 74], ['Bedroom', 285, 74], ['Bath', 100, 164], ['Kitchen', 260, 164], ['Balcony', 405, 118]].forEach(([n, x, y]) => el('text', { x, y, 'text-anchor': 'middle', class: 'rn' }, s, n));
      const say = ['Net 78.0 m² · inside the rooms', 'Gross 101.9 m² · rooms and walls', 'Balcony 12.5 m²', 'Saleable 114.4 m² · gross and balcony in this sample'];
      const set = i => { s.setAttribute('class', 'a' + i); f.out.textContent = say[i]; };
      choice(f.top, ['Net', 'Gross', 'Balcony', 'Saleable'], set); set(0);
    },
    roomdims(box) {
      const f = frame(box, 'Click a room to add or remove its dimensions.');
      const R = [[30, 40, 180, 170, 'Living', '4.50', '4.25'], [210, 40, 130, 80, 'Kitchen', '3.25', '2.00'], [210, 120, 130, 90, 'Bath', '3.25', '2.25'], [340, 40, 110, 170, 'Bedroom', '2.75', '4.25']];
      const on = new Set([0]), s = svg(f.cv, 480, 240, 'Room plan');
      const gs = R.map(([x, y, w, h, n], i) => { const g = el('g', {}, s); el('rect', { x, y, width: w, height: h, class: 'rm' }, g); el('text', { x: x + w / 2 + 6, y: y + h / 2 + 14, 'text-anchor': 'middle', class: 'rn' }, g, n); g._d = el('g', {}, g); hit(g, n, () => { on.has(i) ? on.delete(i) : on.add(i); draw(); }); return g; });
      function draw() { gs.forEach((g, i) => { const [x, y, w, h, , a, b] = R[i]; g.classList.toggle('sel', on.has(i)); g._d.replaceChildren(); if (on.has(i)) { dim(g._d, x, y + 24, x + w, y + 24, a); dim(g._d, x + 24, y, x + 24, y + h, b); } }); f.out.textContent = `${on.size} of 4 rooms · ${on.size * 2} dimension strings`; }
      action(f.top, 'All rooms', () => { R.forEach((_, i) => on.add(i)); draw(); }); action(f.top, 'Clear', () => { on.clear(); draw(); }); draw();
    },
    explode(box) {
      const f = frame(box, 'Move the slider to pull the layers apart, and untick one to hide it.');
      const L = [['Structure', '#2A1E1B'], ['Architecture', '#B99E72'], ['Mechanical', '#B0182D'], ['Fire', '#D98A93']], on = L.map(() => true);
      const lab = document.createElement('label'); lab.className = 'wd-range'; lab.append('Explode '); const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = 45; lab.appendChild(r); f.top.appendChild(lab);
      L.forEach(([n], i) => { const l = document.createElement('label'); l.className = 'wd-chk'; const c = document.createElement('input'); c.type = 'checkbox'; c.checked = true; c.onchange = () => { on[i] = c.checked; draw(); }; l.append(c, n); f.top.appendChild(l); });
      const s = svg(f.cv, 480, 280, 'Exploded layers');
      const gs = L.map(([n, c], i) => {
        const g = el('g', { class: 'lay' }, s), P = (x, y, z = 0) => `${200 + (x - y) * .87},${190 + (x + y) * .5 - z}`;
        el('polygon', { points: [P(-70, -70, 12), P(70, -70, 12), P(70, 70, 12), P(-70, 70, 12)].join(' '), fill: c, 'fill-opacity': .88 }, g);
        el('polygon', { points: [P(-70, 70, 12), P(70, 70, 12), P(70, 70), P(-70, 70)].join(' '), fill: c }, g);
        el('polygon', { points: [P(70, -70, 12), P(70, 70, 12), P(70, 70), P(70, -70)].join(' '), fill: c, 'fill-opacity': .7 }, g);
        el('line', { x1: 322, y1: 184, x2: 352, y2: 184, class: 'dm' }, g); el('text', { x: 358, y: 188, class: 'rn' }, g, n); return g;
      });
      function draw() { const k = r.value / 100; let n = 0; gs.forEach((g, i) => { g.style.opacity = on[i] ? 1 : 0; g.setAttribute('transform', `translate(0 ${-(n * (12 + k * 29))})`); if (on[i]) n++; }); f.out.textContent = `${n} of 4 disciplines shown`; }
      r.oninput = draw; draw();
    },
    clash(box) {
      const f = frame(box, 'Mark the clash as solved and it moves to the next one.');
      const C = [[120, 70], [250, 70], [250, 160], [380, 160]]; let cur = 0, iso = false; const done = new Set();
      const s = svg(f.cv, 480, 230, 'Clash view');
      const beams = [70, 160].map(y => el('rect', { x: 30, y: y - 9, width: 420, height: 18, class: 'beam' }, s)), pipes = [120, 250, 380].map(x => el('rect', { x: x - 7, y: 20, width: 14, height: 190, class: 'pipe' }, s));
      const ds = C.map(([x, y], i) => { const g = el('g', { transform: `translate(${x} ${y})` }, s); el('circle', { r: 19, class: 'cl' }, g); el('text', { y: 4, 'text-anchor': 'middle', class: 'bt' }, g, i + 1); hit(g, 'Clash ' + (i + 1), () => { cur = i; draw(); }); return g; });
      const ok = action(f.top, 'Mark as solved', () => { done.add(cur); const n = C.findIndex((_, i) => !done.has(i)); if (n >= 0) cur = n; draw(); });
      const ib = action(f.top, 'Isolate the pair', () => { iso = !iso; draw(); }); action(f.top, 'Reset', () => { done.clear(); cur = 0; iso = false; draw(); });
      function draw() { const [x, y] = C[cur]; ds.forEach((g, i) => { g.classList.toggle('cur', i === cur); g.classList.toggle('ok', done.has(i)); }); beams.forEach((b, i) => b.classList.toggle('dimmed', iso && [70, 160][i] !== y)); pipes.forEach((p, i) => p.classList.toggle('dimmed', iso && [120, 250, 380][i] !== x)); ib.setAttribute('aria-pressed', iso); ok.disabled = done.has(cur); f.out.textContent = done.size === 4 ? 'All 4 clashes solved' : `Clash ${cur + 1} of 4 · ${done.size} solved`; }
      draw();
    }
  };

  // ---------- feature explorer ----------
  let seen = {}; try { seen = JSON.parse(localStorage.getItem('bth-whatsnew')) || {}; } catch (e) {}
  const api = rels.map(rel => {
    const tabs = $$('[role=tab]', rel), pans = $$('[role=tabpanel]', rel), tiles = $$('.wn-tile', rel), prog = $('.wn-prog', rel), nav = $$('.wn-nav button', rel), v = rel.dataset.v;
    let cur = 0, kind = ''; const mine = new Set(seen[v] || []);
    const vis = () => tabs.map((t, i) => i).filter(i => !kind || tabs[i].dataset.k === kind);
    function show(i, focus) {
      cur = i;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      pans.forEach((p, k) => p.classList.toggle('on', k === i));
      const d = $('.wn-demo:empty', pans[i]); const mk = d && (demos[d.dataset.demo] || (window.toolDemos || {})[d.dataset.demo]); if (mk) mk(d);
      mine.add(i); tabs.forEach((t, k) => t.classList.toggle('seen', mine.has(k)));
      seen[v] = [...mine]; try { localStorage.setItem('bth-whatsnew', JSON.stringify(seen)); } catch (e) {}
      prog.textContent = mine.size >= tabs.length ? `All ${tabs.length} changes seen ✓` : `${mine.size} of ${tabs.length} seen`; prog.style.setProperty('--p', mine.size / tabs.length);
      const list = tabs[i].parentElement; if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tabs[i].offsetLeft - list.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
      const l = vis(); nav[0].disabled = l[0] === i; nav[1].disabled = l[l.length - 1] === i;
      if (focus) tabs[i].focus({ preventScroll: true });
    }
    const step = (d, focus) => { const l = vis(), n = l[l.indexOf(cur) + d]; if (n != null) show(n, focus); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => show(i)); t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d, true); } }); });
    nav.forEach(b => b.addEventListener('click', () => step(+b.dataset.d)));
    tiles.forEach(b => b.addEventListener('click', () => { kind = kind === b.dataset.k ? '' : b.dataset.k; tiles.forEach(x => x.setAttribute('aria-pressed', x.dataset.k === kind)); tabs.forEach(t => t.hidden = !!kind && t.dataset.k !== kind); const l = vis(); show(l.includes(cur) ? cur : l[0]); }));
    return { v, rel, open: () => show(cur) };
  });

  // ---------- versions ----------
  const rail = $$('.wn-rail a');
  function version(v, push) {
    const a = api.find(x => x.v === v) || api[0];
    api.forEach(x => x.rel.classList.toggle('cur', x === a));
    rail.forEach(r => { const on = r.dataset.v === a.v; r.classList.toggle('on', on); on ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'); });
    a.open(); if (push) history.replaceState(null, '', '#v' + a.v);
  }
  rail.forEach(r => r.addEventListener('click', e => { e.preventDefault(); version(r.dataset.v, true); }));
  addEventListener('hashchange', () => version(location.hash.slice(2)));
  // Opened from Revit: ?v=0.87.0 says which version is installed
  const got = (/^\d+(\.\d+){1,2}$/.exec(new URLSearchParams(location.search).get('v') || '') || [])[0], you = $('.wn-you'), latest = api[0].v;
  if (got) {
    const c = cmp(got, latest), n = got.replace(/^([1-9]\d*)\.(\d+)(\.0)?$/, (m, a, b) => a + '.' + b.padStart(2, '0')).replace(/^(0\.\d+)\.0$/, '$1');
    you.textContent = c === 0 ? `You have v${n}, the latest version.` : c < 0 ? `You have v${n}. Version ${latest} is available to download.` : `You have v${n}, a test version. Its notes appear here when it is released.`;
    you.hidden = false;
  }
  version(location.hash.slice(2) || (got && (api.find(x => cmp(got, x.v) === 0) || {}).v) || latest);
})();
