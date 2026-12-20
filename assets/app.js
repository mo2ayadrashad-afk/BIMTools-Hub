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
      $$('.vword').forEach(w => w.textContent = j.value === 1 ? 'visitor' : 'visitors');
      $$('.vnum').forEach(el => { el.dataset.count = j.value; if (el.closest('.in') || el.closest('footer')) countUp(el); else el.textContent = '0'; });
    }).catch(() => {});
  })();

  // Selected work slider: crossfade + slow zoom, red wipe, autoplay with progress, swipe, keys, ticker jump
  const ws = $('#ws');
  if (ws) {
    const data = JSON.parse($('#wsData').textContent), slides = $$('.ws-slide', ws), N = slides.length, DUR = 6000;
    const nEl = $('#wsN'), metaEl = $('#wsMeta'), titleEl = $('#wsTitle'), linkEl = $('#wsLink'), bar = $('#wsBar'), wipe = $('.ws-wipe', ws), playBtn = $('#wsPlay');
    let cur = 0, timer = 0, playing = !reduce, inView = false;
    const pad = n => String(n).padStart(2, '0');
    const load = i => { const img = $('img', slides[(i + N) % N]); if (img && img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
    const ticks = $$('.wticker button');
    const show = (i, user) => {
      i = (i + N) % N; if (i === cur && !user) return;
      if (!reduce) { wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); }
      const swap = () => {
        slides[cur].classList.remove('on'); slides[cur].setAttribute('aria-hidden', 'true');
        cur = i; load(cur); load(cur + 1);
        slides[cur].classList.add('on'); slides[cur].setAttribute('aria-hidden', 'false');
        const d = data[cur];
        nEl.textContent = pad(cur + 1); metaEl.textContent = d.c + (d.y ? ' · ' + d.y : ''); titleEl.textContent = d.t; linkEl.href = d.u;
        [titleEl, metaEl].forEach(e => { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); });
        ticks.forEach(t => t.classList.toggle('cur', +t.dataset.go === cur));
      };
      reduce ? swap() : setTimeout(swap, 340);
      restart();
    };
    const restart = () => {
      clearTimeout(timer); bar.classList.remove('run'); void bar.offsetWidth;
      if (playing && inView) { bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); timer = setTimeout(() => show(cur + 1), DUR); }
    };
    const setPlay = p => { playing = p; playBtn.textContent = p ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', p ? 'Pause slideshow' : 'Play slideshow'); restart(); };
    $('#wsNext').addEventListener('click', () => show(cur + 1, true));
    $('#wsPrev').addEventListener('click', () => show(cur - 1, true));
    playBtn.addEventListener('click', () => setPlay(!playing));
    ticks.forEach(t => t.addEventListener('click', () => { show(+t.dataset.go, true); ws.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }));
    ws.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1, true); if (e.key === 'ArrowLeft') show(cur - 1, true); });
    ws.addEventListener('mouseenter', () => { clearTimeout(timer); bar.classList.remove('run'); });
    ws.addEventListener('mouseleave', restart);
    let x0 = null;
    ws.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    ws.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1), true); x0 = null; });
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) load(cur + 1); restart(); }, { threshold: .35 }).observe(ws);
    if (!playing) playBtn.textContent = '▶';
    ticks.forEach(t => t.classList.toggle('cur', +t.dataset.go === 0));
  }

  // Santal layer: each section draws its hairline as it enters; hero draws its column plan
  const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); secIO.unobserve(e.target); } }), { threshold: .08 });
  document.querySelectorAll('main > section').forEach(s => secIO.observe(s));

  // ---------- Fragments of my career (About) ----------
  (() => {
    const frag = document.querySelector('.frag'); if (!frag) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); start(e.target); }), { threshold: .35 });
    frag.querySelectorAll('.f-term, .f-aw').forEach(el => io.observe(el));
    function start(card) {
      if (card.classList.contains('f-term')) {
        const lines = [...card.querySelectorAll('.term-lines li')];
        const run = () => {
          lines.forEach(l => l.classList.remove('on', 'caret'));
          lines.forEach((l, i) => setTimeout(() => { lines.forEach(x => x.classList.remove('caret')); l.classList.add('on', 'caret'); }, reduce ? 0 : i * 950));
          if (!reduce) setTimeout(run, lines.length * 950 + 4500);
        };
        run();
      } else {
        const items = [...card.querySelectorAll('.aw-list li')]; let k = 0;
        items.forEach((li, i) => setTimeout(() => li.classList.add('on'), reduce ? 0 : 300 + i * 260));
        if (!reduce) setInterval(() => { items.forEach(li => li.style.color = ''); const li = items[k++ % items.length]; li.style.color = '#fff'; li.animate([{ transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); }, 2200);
      }
    }
    // drawing pad
    const cv = frag.querySelector('.sketch');
    if (cv) {
      const card = cv.closest('.fcard'), ctx = cv.getContext('2d');
      const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = '#E0293F'; };
      size(); addEventListener('resize', size);
      let last = null;
      const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', e => { last = pt(e); cv.setPointerCapture(e.pointerId); card.classList.add('drawn'); });
      cv.addEventListener('pointermove', e => { if (!last) return; const p = pt(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; });
      const up = () => { last = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      card.querySelector('.sk-clear').addEventListener('click', () => { ctx.clearRect(0, 0, cv.width, cv.height); card.classList.remove('drawn'); });
    }
  })();

  // ---------- Motion layer ----------
  if (!reduce) {
    // Headings: split into words that rise one after the other
    $$('h1, section h2').forEach(h => {
      if (h.closest('.mock, .flow-stage, footer')) return;
      let i = 0;
      const walk = n => [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const o = document.createElement('span'); o.className = 'wd';
            const s = document.createElement('i'); s.textContent = w; s.style.setProperty('--i', i++);
            o.appendChild(s); frag.appendChild(o);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
      walk(h);
      if (!h.closest('.rv')) requestAnimationFrame(() => h.classList.add('wd-go'));
    });

    // Cards in a row arrive one after the other (not in the filtered tool library)
    $$('.grid, .mini-grid, .help, .modes').forEach(g => {
      if (g.closest('.panel-group')) return;
      [...g.children].filter(c => c.classList.contains('rv')).forEach((c, i) => {
        c.classList.add('stg'); c.style.setProperty('--i', i % 6);
        c.addEventListener('transitionend', e => { if (e.propertyName === 'opacity') c.classList.remove('stg'); });
      });
    });

    // Soft light that follows the pointer on cards
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    // Hero window tilts toward the pointer
    const hero = $('.hero'), mock = $('#mock');
    if (hero && mock && matchMedia('(hover: hover)').matches) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        mock.classList.add('tilt');
        mock.style.transform = `perspective(1200px) rotateY(${(-6 + x * 10).toFixed(2)}deg) rotateX(${(3 - y * 8).toFixed(2)}deg) translateY(${(y * -6).toFixed(1)}px)`;
      });
      hero.addEventListener('pointerleave', () => { mock.classList.remove('tilt'); mock.style.transform = ''; });
    }
  }

  // Reading progress line, header that hides on scroll down, back-to-top button
  const bar = document.createElement('div'); bar.className = 'sprog'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  const toTop = document.createElement('button'); toTop.className = 'totop'; toTop.type = 'button'; toTop.setAttribute('aria-label', 'Back to top'); toTop.textContent = '↑';
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })); document.body.appendChild(toTop);
  let lastY = scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', h > 0 ? Math.min(y / h, 1) : 0);
      if (!reduce && y > 400 && y > lastY + 4) hdr.classList.add('away');
      if (y < lastY - 4 || y < 400) hdr.classList.remove('away');
      toTop.classList.toggle('show', y > 700);
      lastY = y; ticking = false;
    });
  }, { passive: true });
})();
