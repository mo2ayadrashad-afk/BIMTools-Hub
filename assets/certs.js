// Certificates deck on About: the list drives the deck, the front card tilts with the pointer, a click opens it full size.
(() => {
  const root = document.querySelector('.certs'); if (!root) return;
  const cards = [...root.querySelectorAll('.ccard')], rows = [...root.querySelectorAll('.cert-list li')];
  const picks = rows.map(r => r.querySelector('.cert-pick'));
  const stage = root.querySelector('.cstage'), toggle = root.querySelector('.cplay'), dlg = root.querySelector('.cbox');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const n = cards.length; let cur = 0, playing = !still, seen = false, hover = false, moved = false;

  const load = i => { const m = cards[i].querySelector('img[data-src]'); if (m) { m.src = m.dataset.src; m.removeAttribute('data-src'); } };
  function layout() {
    cards.forEach((c, i) => {
      const d = (i - cur + n) % n;
      c.style.setProperty('--d', Math.min(d, 3)); c.style.zIndex = n - d;
      c.classList.toggle('far', d > 2); c.tabIndex = d ? -1 : 0; c.setAttribute('aria-hidden', d ? 'true' : 'false');
    });
    rows.forEach((r, i) => { r.classList.toggle('on', i === cur); picks[i].setAttribute('aria-pressed', i === cur ? 'true' : 'false'); });
    if (seen) for (let k = 0; k < 3; k++) load((cur + k) % n);
  }
  function go(i) {
    i = (i + n) % n; if (i === cur) return;
    const old = cards[cur]; reset();
    if (!still) { old.classList.remove('out'); void old.offsetWidth; old.classList.add('out'); }
    cur = i; load(cur); layout();
  }
  cards.forEach(c => c.addEventListener('animationend', e => { if (e.animationName === 'cout') c.classList.remove('out'); }));

  // Autoplay: the progress line of the active row is the timer
  const run = () => root.classList.toggle('run', playing && root._in && !hover && !dlg.open && !document.hidden);
  rows.forEach(r => r.addEventListener('animationend', e => { if (e.animationName === 'cprog') go(cur + 1); }));
  function setPlay(v) { playing = v; root.classList.toggle('auto', v); toggle.textContent = v ? '❚❚' : '▶'; toggle.setAttribute('aria-label', v ? 'Pause slideshow' : 'Play slideshow'); run(); }
  toggle.addEventListener('click', () => setPlay(!playing));
  document.addEventListener('visibilitychange', run);
  [stage, root.querySelector('.cert-list')].forEach(z => {
    z.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; run(); } });
    z.addEventListener('pointerleave', () => { hover = false; run(); });
    z.addEventListener('focusin', () => { hover = true; run(); }); z.addEventListener('focusout', () => { hover = false; run(); });
  });
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen) { seen = true; layout(); } root._in = e.isIntersecting; if (!e.isIntersecting) root.classList.remove('run'); else run(); }), { threshold: .25 }).observe(stage);

  const pick = i => { setPlay(false); go(i); };
  picks.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  root.querySelector('.cprev').addEventListener('click', () => pick(cur - 1));
  root.querySelector('.cnext').addEventListener('click', () => pick(cur + 1));

  // Tilt and swipe
  const reset = () => { const c = cards[cur]; c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
  let sx = null, sy = 0;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; moved = false; });
  stage.addEventListener('pointermove', e => {
    if (still || e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, c = cards[cur];
    c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 9).toFixed(2) + 'deg');
    c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  });
  stage.addEventListener('pointerleave', reset);
  window.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) { moved = true; pick(cur + (dx < 0 ? 1 : -1)); } });
  window.addEventListener('pointercancel', () => { sx = null; });

  // Full-size view
  const view = dlg.querySelector('.cbox-v'), cap = dlg.querySelector('.cbox-t');
  function show() {
    load(cur); view.innerHTML = ''; const f = cards[cur].querySelector('.cface').cloneNode(true); view.append(f);
    f.animate && !still && f.animate([{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    cap.innerHTML = ''; const b = document.createElement('b'), s = document.createElement('span');
    b.textContent = picks[cur].querySelector('b').textContent; s.textContent = picks[cur].querySelector('span').textContent; cap.append(b, s);
    const v = rows[cur].querySelector('.cert-v'), l = dlg.querySelector('.cbox-l'); l.hidden = !v; if (v) l.href = v.href;
  }
  cards.forEach(c => c.addEventListener('click', () => { if (moved) { moved = false; return; } show(); dlg.showModal(); run(); }));
  const step = d => { setPlay(false); go(cur + d); show(); };
  dlg.querySelector('.cbox-p').addEventListener('click', () => step(-1)); dlg.querySelector('.cbox-n').addEventListener('click', () => step(1));
  dlg.querySelector('.cbox-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  dlg.addEventListener('close', () => { hover = false; cards[cur].focus({ preventScroll: true }); hover = false; run(); });

  root.classList.add('js'); layout(); setPlay(playing);
  if (still) toggle.hidden = true;
})();
