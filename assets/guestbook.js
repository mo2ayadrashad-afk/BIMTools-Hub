// Guestbook: drawing sheet, title block and sending (no dependencies).
// The endpoint is Moayad's own Google Apps Script: server/BIMTools-Guestbook.gs
(() => {
  const $ = id => document.getElementById(id), form = $('gbForm'), cv = $('cv');
  if (!form) return;
  const ctx = cv.getContext('2d'), RED = '#B0182D', PAPER = '#FDFCF9', TIMEOUT = 30000;
  let strokes = [], live = null, pen = 1, started = 0, id = '', busy = false, png = '', sheet = '';

  // ---------- drawing ----------
  // Points are kept as 0..1 of the sheet, so a rotated phone redraws the sketch instead of losing it
  const paint = (c, w, h) => {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = RED;
    for (const { w: size, p } of strokes) {
      c.lineWidth = (size === 1 ? .0045 : .014) * w; c.beginPath();
      if (p.length === 1) { c.arc(p[0][0] * w, p[0][1] * h, c.lineWidth / 2, 0, 7); c.fill(); continue; }
      c.moveTo(p[0][0] * w, p[0][1] * h);
      for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0] * w, p[i][1] * h, (p[i][0] + p[i + 1][0]) / 2 * w, (p[i][1] + p[i + 1][1]) / 2 * h);
      const end = p[p.length - 1]; c.lineTo(end[0] * w, end[1] * h); c.stroke();
    }
  };
  const draw = () => {
    const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (!w) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.clearRect(0, 0, w, h); paint(ctx, w, h);
  };
  const refresh = () => { $('gbHint').hidden = strokes.length > 0; $('undo').disabled = $('clear').disabled = !strokes.length; draw(); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const exportPng = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 900;
    x.fillStyle = PAPER; x.fillRect(0, 0, 1200, 900); paint(x, 1200, 900); return c.toDataURL('image/png');
  };
  cv.addEventListener('pointerdown', e => {
    if (live || busy || e.button) return;      // one finger draws; a palm or second finger is ignored
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    live = { id: e.pointerId, p: [at(e)] }; strokes.push({ w: pen, p: live.p }); started = started || Date.now(); refresh();
  });
  cv.addEventListener('pointermove', e => {
    if (!live || e.pointerId !== live.id) return;
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const x of all.length ? all : [e]) live.p.push(at(x));
    draw();
  });
  const lift = e => { if (!live || e.pointerId !== live.id) return; live = null; $('block').hidden = false; $('gbWait').hidden = true; };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
  new ResizeObserver(draw).observe($('gbPad'));
  const setPen = n => { pen = n; $('thin').setAttribute('aria-pressed', n === 1); $('thick').setAttribute('aria-pressed', n === 2); };
  $('thin').onclick = () => setPen(1); $('thick').onclick = () => setPen(2);
  $('undo').onclick = () => { if (!busy) { strokes.pop(); refresh(); } };
  $('clear').onclick = () => { if (!busy) { strokes = []; refresh(); } };

  // ---------- sending ----------
  const val = k => $('g-' + k).value.trim(), say = (k, t) => { $('e-' + k).textContent = t; };
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  form.addEventListener('input', e => { const k = e.target.id.slice(2); if ($('e-' + k)) say(k, ''); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    ['name', 'email', 'send'].forEach(k => say(k, ''));
    const badEmail = !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(val('email'));
    if (badEmail) say('email', 'Enter an email like you@example.com.');
    if (!val('name')) say('name', 'Enter your name.');
    if (!val('name') || badEmail) { $(val('name') ? 'g-email' : 'g-name').focus(); return; }
    if (!strokes.length) { say('send', 'The sheet is empty. Draw something first.'); return; }
    busy = true; $('send').disabled = true; $('send').textContent = 'Sending…';
    id = id || uuid();                          // the same id on Try again, so a lost answer never makes a second record
    png = exportPng();
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), TIMEOUT);
    let error = '';
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ id, name: val('name'), email: val('email'), role: val('role'), country: val('country'), message: val('msg'), mayShow: $('g-show').checked, website: $('g-extra').value, elapsedMs: Date.now() - started, png }) });
      const a = await res.json();
      if (a.ok) sheet = String(a.sheet); else error = a.error || 'server';
    } catch { error = 'network'; }
    clearTimeout(timer); busy = false; $('send').disabled = false; $('send').textContent = error ? 'Try again' : 'Submit sheet';
    if (error) { say('send', error === 'daily_limit' ? 'The guestbook is full for today. Please come back tomorrow.' : 'It did not send. Your sketch is still here.'); return; }
    $('shot').src = png; $('gbBy').textContent = val('name'); $('gbNo').textContent = sheet; $('gbSay').textContent = val('msg'); $('gbSay').hidden = !val('msg');
    $('gbDate').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    $('gbThanks').textContent = `Thank you, ${val('name').split(' ')[0]}.`;
    form.hidden = true; $('done').hidden = false; $('done').scrollIntoView({ block: 'start' }); $('gbThanks').focus({ preventScroll: true });
  });
  $('save').onclick = () => { const a = document.createElement('a'); a.href = png; a.download = sheet + '.png'; a.click(); };
  $('again').onclick = () => {
    form.reset(); strokes = []; started = 0; id = ''; png = ''; sheet = '';
    $('block').hidden = true; $('gbWait').hidden = false; $('done').hidden = true; form.hidden = false; refresh();
  };
  refresh();
})();
