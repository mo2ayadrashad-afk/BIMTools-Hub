// Certificates on About: a row of strips. Hover or tap opens one, a click on the open one shows it full size.
(() => {
  const root = document.querySelector('.certs'); if (!root) return;
  const strips = [...root.querySelectorAll('.cstrip')], rows = [...root.querySelectorAll('.cert-list li')];
  const wall = root.querySelector('.cstrips'), toggle = root.querySelector('.cplay'), dlg = root.querySelector('.cbox');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const n = strips.length; let cur = 0, playing = !still, hold = false, inView = false;

  function go(i) {
    cur = (i + n) % n;
    strips.forEach((s, k) => { s.classList.toggle('on', k === cur); s.setAttribute('aria-expanded', k === cur ? 'true' : 'false'); });
    rows.forEach((r, k) => r.classList.toggle('on', k === cur));
  }

  // Autoplay: the red line above the caption is the timer
  const run = () => root.classList.toggle('run', playing && inView && !hold && !dlg.open && !document.hidden);
  rows.forEach(r => r.addEventListener('animationend', e => { if (e.animationName === 'cprog') go(cur + 1); }));
  function setPlay(v) { playing = v; root.classList.toggle('auto', v); toggle.textContent = v ? '❚❚' : '▶'; toggle.setAttribute('aria-label', v ? 'Pause slideshow' : 'Play slideshow'); run(); }
  toggle.addEventListener('click', () => setPlay(!playing));
  document.addEventListener('visibilitychange', run);
  [wall, root.querySelector('.cert-list')].forEach(z => {
    z.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; run(); } });
    z.addEventListener('pointerleave', () => { hold = false; run(); });
    z.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { hold = true; run(); } });
    z.addEventListener('focusout', () => { hold = false; run(); });
  });
  new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; run(); }), { threshold: .25 }).observe(wall);

  // A short rest on a strip opens it, so crossing the row does not flick through all of them
  let wait = 0;
  strips.forEach((s, i) => {
    s.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(() => go(i), 110); });
    s.addEventListener('pointerleave', () => clearTimeout(wait));
    s.addEventListener('click', () => {
      clearTimeout(wait);
      if (i !== cur) { setPlay(false); go(i); return; }
      show(); dlg.showModal(); run();
    });
  });
  root.querySelector('.cprev').addEventListener('click', () => { setPlay(false); go(cur - 1); });
  root.querySelector('.cnext').addEventListener('click', () => { setPlay(false); go(cur + 1); });

  // Full-size view
  const view = dlg.querySelector('.cbox-v'), cap = dlg.querySelector('.cbox-t');
  function show() {
    view.innerHTML = ''; const f = strips[cur].querySelector('.cface').cloneNode(true); view.append(f);
    f.animate && !still && f.animate([{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    cap.innerHTML = ''; const b = document.createElement('b'), s = document.createElement('span');
    b.textContent = rows[cur].querySelector('b').textContent; s.textContent = rows[cur].querySelector('p span').textContent; cap.append(b, s);
    const v = rows[cur].querySelector('.cert-v'), l = dlg.querySelector('.cbox-l'); l.hidden = !v; if (v) l.href = v.href;
  }
  const step = d => { setPlay(false); go(cur + d); show(); };
  dlg.querySelector('.cbox-p').addEventListener('click', () => step(-1)); dlg.querySelector('.cbox-n').addEventListener('click', () => step(1));
  dlg.querySelector('.cbox-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  dlg.addEventListener('close', () => { strips[cur].focus({ preventScroll: true }); hold = false; run(); });

  root.classList.add('js'); go(0); setPlay(playing);
  if (still) toggle.hidden = true;
})();
