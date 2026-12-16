// BIM Tools Learning Hub – page behaviour (no dependencies)
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header: frosted on scroll; solid on inner pages
  const hdr = $('#hdr');
  if (!$('.hero')) hdr.classList.add('solid');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const mb = $('#menuBtn');
  mb && mb.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    mb.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // Count-up numbers and the hero BOQ mock
  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now();
    if (reduce) { el.textContent = end; return; }
    (function f(t) { const p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  function qtyUp(el, delay) {
    const end = +el.dataset.q;
    if (reduce) { el.textContent = end.toFixed(1); return; }
    setTimeout(() => { const t0 = performance.now(); (function f(t) { const p = Math.min((t - t0) / 900, 1); el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(1); if (p < 1) requestAnimationFrame(f); })(t0); }, delay);
  }

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    const m = $('#mock', el);
    if (m) { m.classList.add('play'); $$('.qv', m).forEach((q, i) => qtyUp(q, 300 + i * 300)); }
    io.unobserve(el);
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // FAQ accordion
  $$('.qa button').forEach(b => b.addEventListener('click', () => {
    const open = b.parentElement.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
  }));

  // Workflow stepper: advances every 6 s until the user picks a step
  const fl = $$('#flist button'), stg = $$('#fstage .stage'), fp = $('#fprog');
  if (fl.length) {
    let fi = 0, ft, auto = !reduce;
    const show = i => {
      fi = i;
      fl.forEach((b, k) => b.classList.toggle('on', k === i));
      stg.forEach((s, k) => s.classList.toggle('on', k === i));
      clearTimeout(ft); fp.classList.remove('run');
      if (auto) { void fp.offsetWidth; fp.classList.add('run'); ft = setTimeout(() => show((fi + 1) % stg.length), 6000); }
    };
    fl.forEach((b, k) => b.addEventListener('click', () => { auto = false; show(k); }));
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(0); o.disconnect(); } }, { threshold: .3 }).observe($('#fstage'));
  }

  // Tool library: tab, Proven-only and search filters (state kept in the URL hash)
  const tabs = $('#tabs');
  if (tabs) {
    const sq = $('#sq'), pr = $('#onlyProven'), empty = $('#empty');
    let tab = 'All';
    const apply = () => {
      const q = sq.value.toLowerCase().trim();
      let n = 0;
      $$('.panel-group').forEach(g => {
        let gn = 0;
        $$('.card', g).forEach(c => {
          const ok = (tab === 'All' || c.dataset.tab === tab) && (!pr.checked || c.dataset.status === 'Proven') && (!q || q.split(/\s+/).every(w => c.dataset.q.includes(w)));
          c.classList.toggle('hide', !ok);
          if (ok) { c.classList.add('in'); if (!reduce) { c.classList.remove('pop'); void c.offsetWidth; c.style.animationDelay = Math.min(gn * 30, 300) + 'ms'; c.classList.add('pop'); } gn++; }
        });
        g.classList.toggle('hide', gn === 0); n += gn;
      });
      empty.style.display = n ? 'none' : 'block';
      history.replaceState(null, '', (tab !== 'All' || q) ? '#' + new URLSearchParams({ tab, q }).toString() : location.pathname);
    };
    tabs.addEventListener('click', e => {
      const b = e.target.closest('.tab'); if (!b) return;
      $$('.tab', tabs).forEach(t => t.classList.toggle('on', t === b)); tab = b.dataset.t; apply();
    });
    sq.addEventListener('input', apply); pr.addEventListener('change', apply);
    if (location.hash.length > 1) {
      const p = new URLSearchParams(location.hash.slice(1));
      if (p.get('q')) sq.value = p.get('q');
      const tb = $$('.tab', tabs).find(t => t.dataset.t === p.get('tab'));
      if (tb) { $$('.tab', tabs).forEach(t => t.classList.toggle('on', t === tb)); tab = tb.dataset.t; }
      apply();
    }
    addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== sq) { e.preventDefault(); sq.focus(); } });
  }

  // Visitor counter: each browser is counted once (on the live site only), then the total is shown
  (function visitors() {
    const base = document.body.dataset.vc;
    if (!base || !window.fetch) return;
    const live = !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && location.protocol !== 'file:';
    let seen = false; try { seen = !!localStorage.getItem('bth-visited'); } catch (e) {}
    const url = base.replace(/\/([^/]+)\/([^/]+)$/, (m, ns, k) => '/' + (live && !seen ? 'hit' : 'get') + '/' + ns + '/' + k);
    fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || typeof j.value !== 'number' || j.value < 1) return;
      if (live && !seen) { try { localStorage.setItem('bth-visited', '1'); } catch (e) {} }
      $$('.vstat, .vfoot').forEach(el => el.hidden = false);
      $$('.vnum').forEach(el => { el.dataset.count = j.value; if (el.closest('.in') || el.closest('footer')) countUp(el); else el.textContent = '0'; });
    }).catch(() => {});
  })();
})();
