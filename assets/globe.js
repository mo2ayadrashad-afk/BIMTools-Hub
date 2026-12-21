// About page globe: spins, then zooms into the region and stops on each place where projects were delivered.
(() => {
  const cv = document.querySelector('.globe'); if (!cv) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const data = JSON.parse(document.getElementById('globeData').textContent);
  const card = document.querySelector('.gcard'), ctx = cv.getContext('2d'), R2D = Math.PI / 180;
  const ZOOM = 4.2;                         // how close the camera gets to the region
  let cx = 0, lon0 = -20, lat0 = 18, W = 0, H = 0, r0 = 0, z = 1, zt = 1;
  let target = null, drag = null, tourT = 0, idx = -1, touring = false, visible = false;
  const size = () => { const b = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); r0 = Math.min(W, H) * .44; cx = cx || W / 2; };
  size(); addEventListener('resize', size);

  const proj = (lon, lat, r) => {
    const l = (lon - lon0) * R2D, p = lat * R2D, p0 = lat0 * R2D;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    return [cx + r * Math.cos(p) * Math.sin(l), H / 2 - r * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), cosc];
  };
  const draw = () => {
    const r = r0 * z;
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(cx, H / 2, r, 0, 7); ctx.fillStyle = '#181313'; ctx.fill(); ctx.strokeStyle = 'rgba(244,242,236,.12)'; ctx.stroke();
    const k = 1 + (z - 1) * .45;            // dots grow a little as the camera zooms
    for (const [lo, la, h] of data.dots) {
      const [x, y, c] = proj(lo, la, r); if (c <= 0 || x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
      ctx.fillStyle = h ? `rgba(224,41,63,${.5 + c * .5})` : `rgba(244,242,236,${.12 + c * .4})`;
      const s = (h ? 1.8 : 1.3) * k; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    const t = performance.now() / 600;
    data.places.forEach((p, i) => {
      const [x, y, c] = proj(p.lon, p.lat, r); if (c <= .05) return;
      const on = i === idx;
      ctx.beginPath(); ctx.arc(x, y, on ? 4.5 : 3, 0, 7); ctx.fillStyle = on ? '#F4F2EC' : '#E0293F'; ctx.fill();
      if (on) { ctx.beginPath(); ctx.arc(x, y, 6 + (t % 1) * 16, 0, 7); ctx.strokeStyle = `rgba(224,41,63,${1 - t % 1})`; ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 1; }
      if (z > 1.6) { ctx.font = '11px ui-monospace, Consolas, monospace'; ctx.fillStyle = on ? '#F4F2EC' : 'rgba(244,242,236,.55)'; ctx.fillText(p.name, x + 8, y - 7); }
    });
  };
  const loop = now => {
    z += (zt - z) * .04;
    const pw = open && panel && innerWidth > 760 ? panel.offsetWidth : 0;
    cx += ((W - pw) / 2 - cx) * .08;
    if (target && !drag) {
      lon0 += (target[0] - lon0) * .05; lat0 += (target[1] - lat0) * .05;
      if (touring && Math.abs(target[0] - lon0) < .3 && Math.abs(target[1] - lat0) < .3 && now > tourT) next();
    } else if (!drag && !reduce) lon0 += .08;
    if (visible) draw();
    requestAnimationFrame(loop);
  };
  const show = p => {
    card.querySelector('time').textContent = p.year; card.querySelector('b').textContent = p.name; card.querySelector('span').textContent = p.note;
    card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
  };
  const next = () => {
    idx = (idx + 1) % data.places.length; const p = data.places[idx];
    target = [p.lon, p.lat]; tourT = performance.now() + 2800; show(p);
  };
  const tour = () => { touring = true; zt = ZOOM; idx = -1; tourT = 0; next(); };

  // start when the globe comes into view: one full-globe beat, then zoom into the region
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !touring && !open) setTimeout(() => { if (!open && !touring) tour(); }, reduce ? 0 : 1400);
  }, { threshold: .3 }).observe(cv);

  // ---- projects by country: a gallery panel opened from a pin, a red country or a button ----
  const panel = document.querySelector('.gpanel'), chips = [...document.querySelectorAll('.gchips button')];
  const NAMES = data.names || {};
  const EMPTY = { Qatar: 'Yasmeen Townhouses, about 50,000 m². No photos online yet.' };
  const works = data.works || {};
  let open = null, resume = 0;
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const openCountry = c => {
    if (!panel || !c) return;
    open = c; touring = false; clearTimeout(resume); zt = ZOOM;
    const i = data.places.findIndex(p => p.c === c); if (i >= 0) { idx = i; target = [data.places[i].lon, data.places[i].lat]; show(data.places[i]); }
    const list = works[c] || [];
    panel.querySelector('.gp-k').textContent = list.length ? `${list.length} project${list.length > 1 ? 's' : ''}` : 'Projects';
    panel.querySelector('.gp-t').textContent = NAMES[c] || c;
    panel.querySelector('.gp-grid').innerHTML = list.length
      ? list.map((w, k) => `<a class="gp-item" style="--k:${k}" href="${esc(w.url)}" target="_blank" rel="noopener"><img src="../${esc(w.img)}" alt="" loading="lazy" decoding="async"><span><b>${esc(w.t)}</b><i>${esc(w.c)} · ${esc(w.y)}</i></span></a>`).join('')
      : `<p class="gp-empty">${esc(EMPTY[c] || 'No photos online yet.')}</p>`;
    panel.hidden = false; panel.classList.remove('on'); void panel.offsetWidth; panel.classList.add('on');
    chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
  };
  const closeCountry = () => {
    if (!open) return; open = null; panel.classList.remove('on'); panel.hidden = true;
    chips.forEach(b => b.setAttribute('aria-pressed', 'false'));
    resume = setTimeout(tour, 1500);
  };
  chips.forEach(b => b.addEventListener('click', () => open === b.dataset.c ? closeCountry() : openCountry(b.dataset.c)));
  if (panel) panel.querySelector('.gp-x').addEventListener('click', closeCountry);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeCountry(); });

  // what was clicked: a pin first, then a dot of one of the five countries (nearest place gives its country)
  const hit = (x, y) => {
    const r = r0 * z; let best = null, bd = 26;
    data.places.forEach(p => { const [px, py, c] = proj(p.lon, p.lat, r); const d = Math.hypot(px - x, py - y); if (c > .05 && d < bd) { bd = d; best = p.c; } });
    if (best) return best;
    const KEYS = [null, ...(data.keys || [])]; let hc = 0; bd = 9 * Math.max(1, z * .6);
    for (const [lo, la, h] of data.dots) { if (!h) continue; const [px, py, c] = proj(lo, la, r); if (c <= 0) continue; const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; hc = h; } }
    return KEYS[hc] || null;
  };

  // dragging zooms back out to the whole globe; a click (no drag) opens a country
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, lon0, lat0, false]; cv.setPointerCapture(e.pointerId); clearTimeout(resume); });
  cv.addEventListener('pointermove', e => {
    if (!drag) { const b = cv.getBoundingClientRect(); cv.style.cursor = hit(e.clientX - b.left, e.clientY - b.top) ? 'pointer' : 'grab'; return; }
    if (!drag[4] && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) return;
    if (!drag[4]) { drag[4] = true; target = null; touring = false; if (!open) zt = 1; }
    lon0 = drag[2] - (e.clientX - drag[0]) * .35 / z; lat0 = Math.max(-60, Math.min(60, drag[3] + (e.clientY - drag[1]) * .35 / z));
  });
  const up = e => {
    if (!drag) return; const moved = drag[4]; drag = null;
    if (!moved && e.type === 'pointerup') { const b = cv.getBoundingClientRect(), c = hit(e.clientX - b.left, e.clientY - b.top); if (c) return openCountry(c); }
    if (!open) resume = setTimeout(tour, 5000);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  requestAnimationFrame(loop);
})();
