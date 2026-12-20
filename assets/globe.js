// About page globe: spins, then zooms into the region and stops on each place where projects were delivered.
(() => {
  const cv = document.querySelector('.globe'); if (!cv) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const data = JSON.parse(document.getElementById('globeData').textContent);
  const card = document.querySelector('.gcard'), ctx = cv.getContext('2d'), R2D = Math.PI / 180;
  const ZOOM = 2.6;                         // how close the camera gets to the region
  let lon0 = -20, lat0 = 18, W = 0, H = 0, r0 = 0, z = 1, zt = 1;
  let target = null, drag = null, tourT = 0, idx = -1, touring = false, visible = false;
  const size = () => { const b = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); r0 = Math.min(W, H) * .44; };
  size(); addEventListener('resize', size);

  const proj = (lon, lat, r) => {
    const l = (lon - lon0) * R2D, p = lat * R2D, p0 = lat0 * R2D;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    return [W / 2 + r * Math.cos(p) * Math.sin(l), H / 2 - r * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), cosc];
  };
  const draw = () => {
    const r = r0 * z;
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.fillStyle = '#181313'; ctx.fill(); ctx.strokeStyle = 'rgba(244,242,236,.12)'; ctx.stroke();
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
    if (visible && !touring) setTimeout(tour, reduce ? 0 : 1400);
  }, { threshold: .3 }).observe(cv);

  // dragging zooms back out to the whole globe; letting go returns to the tour after a pause
  let resume = 0;
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, lon0, lat0]; cv.setPointerCapture(e.pointerId); target = null; touring = false; zt = 1; clearTimeout(resume); });
  cv.addEventListener('pointermove', e => { if (!drag) return; lon0 = drag[2] - (e.clientX - drag[0]) * .35; lat0 = Math.max(-60, Math.min(60, drag[3] + (e.clientY - drag[1]) * .35)); });
  const up = () => { if (!drag) return; drag = null; resume = setTimeout(tour, 5000); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  requestAnimationFrame(loop);
})();
