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

  // Smooth wheel scrolling (desktop mouse only): eases the page toward the wheel target, like an architectural site.
  // Off for touch, trackpad-style tiny deltas, keyboard, reduced motion, and while a scrollable inner box or open menu has the wheel.
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let target = scrollY, pos = scrollY, running = false;
    const maxY = () => document.documentElement.scrollHeight - innerHeight;
    const innerScroll = el => { for (; el && el !== document.body; el = el.parentElement) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) return true; } return false; };
    const step = () => {
      pos += (target - pos) * 0.12;
      if (Math.abs(target - pos) < 0.5) { pos = target; running = false; }
      window.scrollTo({ top: pos, behavior: 'instant' });
      if (running) requestAnimationFrame(step);
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey || e.deltaMode !== 0 || Math.abs(e.deltaY) < 40 || document.body.classList.contains('menu-open') || innerScroll(e.target)) return;
      e.preventDefault();
      if (!running) { pos = scrollY; target = scrollY; }
      target = Math.max(0, Math.min(maxY(), target + e.deltaY));
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: false });
    // any other scroll (keys, scrollbar, links) resets the target so the two never fight
    addEventListener('scroll', () => { if (!running) { pos = target = scrollY; } }, { passive: true });
    addEventListener('keydown', () => { running = false; pos = target = scrollY; });
  }

  // ---------- Santal motion ----------
  (() => {
    const load = document.getElementById('sxLoad');
    const ready = () => document.body.classList.add('sx-ready');
    if (load) {
      let seen = false; try { seen = sessionStorage.getItem('sxSeen') === '1'; } catch (e) {}
      if (reduce || seen) { load.remove(); ready(); }
      else {
        document.body.classList.add('sx-lock');
        const n = document.getElementById('sxLoadN'), t0 = performance.now(), dur = 1700;
        const tick = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          n.textContent = Math.round(e * 100) + '%';
          if (k > .35) load.classList.add('spread');
          if (k < 1) requestAnimationFrame(tick);
          else setTimeout(() => {
            load.classList.add('done'); document.body.classList.remove('sx-lock'); ready();
            try { sessionStorage.setItem('sxSeen', '1'); } catch (e) {}
            setTimeout(() => load.remove(), 1100);
          }, 350);
        };
        requestAnimationFrame(tick);
      }
    } else ready();

    const secs = [...document.querySelectorAll('[data-sx]')];
    if (!secs.length) return;

    // build the 3D words scene
    const stage = document.querySelector('.sx-stage'), world = stage && stage.querySelector('.sx-world');
    let items = [];
    if (world) {
      const words = JSON.parse(stage.dataset.words || '[]').concat(['See', 'Hear', 'Touch', 'Feel', 'Measure', 'Check', 'Model', 'Deliver']);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const frag = document.createDocumentFragment();
      words.forEach((w, i) => {
        const el = document.createElement('span'); el.className = 'sx-w'; el.textContent = w;
        const big = i % 5 === 0, z = -2600 + rnd() * 3400;
        const st = { '--x': (rnd() * 2 - 1) * 900 + 'px', '--y': (rnd() * 2 - 1) * 520 + 'px', '--z': z + 'px',
          '--rx': (rnd() * 70 - 35) + 'deg', '--ry': (rnd() * 90 - 45) + 'deg', '--rz': (rnd() * 40 - 20) + 'deg',
          '--fs': (big ? 64 : 30 + rnd() * 22) + 'px', '--a': (big ? .9 : .28 + rnd() * .35).toFixed(2) };
        Object.entries(st).forEach(([k, v]) => el.style.setProperty(k, v));
        if (i % 11 === 3) el.classList.add('red');
        frag.appendChild(el); items.push({ el, z });
      });
      for (let i = 0; i < 14; i++) {
        const bx = document.createElement('div'); bx.className = 'sx-box';
        const st = { '--x': (rnd() * 2 - 1) * 1000 + 'px', '--y': (rnd() * 2 - 1) * 600 + 'px', '--z': (-2600 + rnd() * 3200) + 'px',
          '--rx': (rnd() * 60 - 30) + 'deg', '--ry': (rnd() * 80 - 40) + 'deg', '--s': (220 + rnd() * 320) + 'px' };
        Object.entries(st).forEach(([k, v]) => bx.style.setProperty(k, v));
        bx.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
        frag.appendChild(bx);
      }
      world.appendChild(frag);
    }

    // verbs: wrap the pin in a tall track so it can stick
    const verbs = document.querySelector('.sx-verbs');
    if (verbs) {
      const pin = verbs.querySelector('.sx-pin'), track = document.createElement('div'), wrap = document.createElement('div');
      track.className = 'sx-track'; wrap.className = 'sx-vwrap';
      pin.parentNode.insertBefore(track, pin); wrap.appendChild(pin); track.appendChild(wrap);
    }
    const vItems = verbs ? [...verbs.querySelectorAll('.sx-vlist li')] : [];
    const clamp = v => Math.max(0, Math.min(1, v));

    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight;
      secs.forEach(s => {
        const r = s.getBoundingClientRect(), kind = s.dataset.sx;
        if (r.bottom < -vh || r.top > vh * 2) return;
        if (kind === 'hero') s.style.setProperty('--p', clamp(-r.top / r.height).toFixed(3));
        else if (kind === 'say') {
          const p = clamp((vh - r.top) / (vh * 1.05));
          s.querySelectorAll('.sx-big b').forEach((b, i) => b.style.setProperty('--l', clamp(p * 2.4 - i * .45).toFixed(3)));
        } else if (kind === 'cubes') {
          const p = reduce ? .45 : clamp(-r.top / (r.height - vh));
          s.style.setProperty('--p', p.toFixed(3));
          if (world) {
            const cz = -1200 + p * 4200;
            world.style.opacity = reduce ? 1 : clamp((p - .06) * 7).toFixed(3);
            world.style.transform = 'translateZ(' + cz + 'px) rotateX(' + (p * 32 - 8) + 'deg) rotateY(' + (p * -46 + 10) + 'deg) rotateZ(' + (p * 70) + 'deg)';
            items.forEach(it => it.el.classList.toggle('hot', Math.abs(it.z + cz) < 380));
          }
        } else if (kind === 'verbs') {
          const tr = s.querySelector('.sx-track'), tr2 = tr ? tr.getBoundingClientRect() : r;
          const p = clamp(-tr2.top / (tr2.height - vh));
          const on = reduce ? vItems.length : Math.min(vItems.length, Math.floor(p * vItems.length) + 1);
          vItems.forEach((li, i) => li.classList.toggle('on', i === on - 1 || (reduce && true)));
        }
      });
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); update();
  })();

  // ---------- Motion layer ----------
  if (!reduce) {
    // Headings: split into words that rise one after the other
    $$('h1, section h2').forEach(h => {
      if (h.closest('.mock, .flow-stage, footer, .sx')) return;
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
