/* PROJECT 100M extras: saved GPS runs, ghost race, start gun, PB celebration, story card.
   Runs use their own local key per profile and never touch the training or health payload. */
(function () {
  'use strict';
  const A = () => window.P100;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const scope = () => A().namespace + ':' + A().profile().id;
  const runsKey = () => 'project100m-runs:' + scope();
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const valid = r => r && typeof r.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && Number.isFinite(r.km) && Number.isFinite(r.seconds)
    && Array.isArray(r.points) && r.points.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite));
  function list() {
    const value = read(runsKey(), []);
    return Array.isArray(value) ? value.filter(valid) : [];
  }
  function meters(a, b) {
    const r = Math.PI / 180;
    const h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2;
    return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
  }
  /* points: [{lat,lng,t}] with t in ms. Stored as [lat,lng,seconds from start]. */
  function save(points) {
    const t0 = points[0].t, pts = points.map(p => [+p.lat.toFixed(6), +p.lng.toFixed(6), Math.round((p.t - t0) / 100) / 10]);
    let m = 0;
    for (let i = 1; i < pts.length; i++) m += meters(pts[i - 1], pts[i]);
    const d = new Date(t0);
    const run = { id: 'run-' + t0, at: d.toISOString(), km: m / 1000, seconds: pts[pts.length - 1][2], points: pts,
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
    localStorage.setItem(runsKey(), JSON.stringify([...list().filter(r => r.id !== run.id), run]));
    return run;
  }
  function remove(id) { localStorage.setItem(runsKey(), JSON.stringify(list().filter(r => r.id !== id))); }
  /* Seconds the ghost needed to cover `m` meters, or null beyond the end of its run. */
  function ghostTime(run, m) {
    let done = 0;
    for (let i = 1; i < run.points.length; i++) {
      const a = run.points[i - 1], b = run.points[i], step = meters(a, b);
      if (done + step >= m && step > 0) return a[2] + (b[2] - a[2]) * (m - done) / step;
      done += step;
    }
    return null;
  }
  function svg(run, cls = '') {
    const p = run.points;
    if (p.length < 2) return '';
    const k = Math.cos(p[0][0] * Math.PI / 180), xs = p.map(q => q[1] * k), ys = p.map(q => -q[0]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    const s = Math.min(280 / (w || 1e-9), 130 / (h || 1e-9));
    const d = p.map((_, i) => `${i ? 'L' : 'M'}${(20 + (280 - w * s) / 2 + (xs[i] - x0) * s).toFixed(1)} ${(15 + (130 - h * s) / 2 + (ys[i] - y0) * s).toFixed(1)}`).join('');
    return `<span class="fun-route ${cls}"><svg viewBox="0 0 320 160" role="img" aria-label="รูปเส้นทางวิ่ง"><path d="${d}" fill="none" stroke="#fc5200" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></svg></span>`;
  }

  /* ---------- start gun ---------- */
  let phase = 'idle', timers = [], goAt = 0, reaction = null, finish = null, audio = null, raf = 0;
  const bestKey = () => 'project100m-reaction:' + scope();
  function beep() {
    try {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square'; o.frequency.value = 880; g.gain.value = .25;
      o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + .25);
    } catch { /* The flash still works without sound. */ }
  }
  function say(text) {
    try { const u = new SpeechSynthesisUtterance(text); u.lang = 'th-TH'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* optional */ }
  }
  function reset() {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    phase = 'idle'; reaction = null; finish = null;
    try { speechSynthesis.cancel(); } catch { /* optional */ }
  }
  const screens = {
    idle: ['พร้อมไหม', 'แตะเพื่อเริ่ม แล้วรอฟังเสียงปืน'],
    marks: ['เข้าที่', 'อย่าเพิ่งแตะ'],
    set: ['ระวัง…', 'อย่าเพิ่งแตะ'],
    go: ['ไป!', 'แตะเดี๋ยวนี้'],
    foul: ['ฟาวล์!', 'ออกตัวก่อนปืน แตะเพื่อลองใหม่']
  };
  function padHtml() {
    if (phase === 'run') return `<b class="fun-clock">0.00</b><span>ปฏิกิริยา ${reaction.toFixed(3)} s · แตะเมื่อถึงเส้นชัย</span>`;
    if (phase === 'done') return `<b>${finish.toFixed(2)} s</b><span>ปฏิกิริยา ${reaction.toFixed(3)} s · แตะเพื่อเริ่มใหม่</span>`;
    return `<b>${screens[phase][0]}</b><span>${screens[phase][1]}</span>`;
  }
  function paint() {
    const pad = document.querySelector('.fun-pad');
    if (!pad) return;
    pad.dataset.phase = phase; pad.innerHTML = padHtml();
    const best = document.querySelector('.fun-best b'), v = read(bestKey(), null);
    if (best) best.textContent = Number.isFinite(v) ? v.toFixed(3) + ' s' : '—';
  }
  function tick() {
    const el = document.querySelector('.fun-clock');
    if (phase !== 'run' || !el) return;
    el.textContent = ((performance.now() - goAt) / 1000).toFixed(2);
    raf = requestAnimationFrame(tick);
  }
  function press() {
    const now = performance.now();
    if (['idle', 'foul', 'done'].includes(phase)) {
      reset();
      try { audio ||= new AudioContext(); audio.resume(); } catch { /* no sound */ }
      phase = 'marks'; say('เข้าที่'); paint();
      timers.push(setTimeout(() => { phase = 'set'; say('ระวัง'); paint(); }, 2500));
      timers.push(setTimeout(() => { phase = 'go'; goAt = performance.now(); beep(); paint(); }, 4300 + Math.random() * 1700));
    } else if (phase === 'marks' || phase === 'set') {
      reset(); phase = 'foul'; paint();
    } else if (phase === 'go') {
      reaction = (now - goAt) / 1000;
      if (reaction < .1) { reset(); phase = 'foul'; return paint(); }
      const best = read(bestKey(), null);
      if (!Number.isFinite(best) || reaction < best) {
        try { localStorage.setItem(bestKey(), JSON.stringify(reaction)); } catch { /* keep playing */ }
        if (Number.isFinite(best)) celebrate('ปฏิกิริยาเร็วสุดใหม่', reaction.toFixed(3) + ' s');
      }
      phase = 'run'; paint(); tick();
    } else if (phase === 'run' && now - goAt > 1500) {
      finish = (now - goAt) / 1000; phase = 'done'; cancelAnimationFrame(raf); paint();
    }
  }
  function render() {
    const v = read(bestKey(), null);
    return `<div class="fun-gun"><div class="platform-heading"><div><h1>ปล่อยตัว 100 ม.</h1><p>เปิดเสียง วางมือถือใกล้ตัว แตะครั้งแรกตอนได้ยินปืน แตะอีกครั้งตอนเข้าเส้นชัย</p></div></div>
    <button type="button" class="fun-pad" data-phase="${phase}">${padHtml()}</button>
    <p class="fun-best">ปฏิกิริยาเร็วสุดของคุณ <b>${Number.isFinite(v) ? v.toFixed(3) + ' s' : '—'}</b></p>
    <small class="platform-caption">จับจากการแตะจอ ใช้ซ้อมสนุกและเทียบกับตัวเอง ไม่ใช่เวลาทางการ และไม่บันทึกลงประวัติการฝึก</small></div>`;
  }
  document.addEventListener('pointerdown', e => { if (e.button === 0 && e.target.closest('.fun-pad')) press(); });
  document.addEventListener('keydown', e => {
    if (!e.repeat && (e.key === ' ' || e.key === 'Enter') && e.target.closest?.('.fun-pad')) { e.preventDefault(); press(); }
  });

  /* ---------- PB celebration ---------- */
  function celebrate(title, detail) {
    document.querySelector('.fun-party')?.remove();
    const el = document.createElement('div');
    el.className = 'fun-party'; el.setAttribute('role', 'status');
    const bits = matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : Array.from({ length: 70 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;background:${['#fc5200', '#ffb000', '#242428', '#ff8a55', '#2f7df6'][i % 5]};animation-delay:${Math.random() * .8}s;animation-duration:${2 + Math.random() * 2}s"></i>`).join('');
    el.innerHTML = `${bits}<div class="fun-medal"><span aria-hidden="true">🏅</span><small>สถิติใหม่</small><b>${esc(detail)}</b><p>${esc(title)}</p><button type="button" class="btn primary">เยี่ยม!</button></div>`;
    el.querySelector('button').onclick = () => el.remove();
    document.body.append(el);
    setTimeout(() => el.remove(), 9000);
  }
  /* Compares completed timed sprints with the bests last seen for this profile. The first look only sets the baseline. */
  function checkRecords() {
    if (!window.P100Platform) return;
    const best = {};
    const add = (meters, method, seconds) => {
      if (!(meters > 0) || !(seconds > 0)) return;
      const k = meters + ':' + (method || 'unspecified');
      if (!(best[k] <= seconds)) best[k] = seconds;
    };
    for (const r of window.P100Platform.records()) {
      if (r.source !== 'training' || r.status !== 'completed') continue;
      add(r.sprintMeters, r.timingMethod, r.sprintSeconds);
      for (const t of window.P100repbook.validated(r.repTimes)) add(t.meters, t.method, t.seconds);
    }
    const key = 'project100m-bests:' + scope(), seen = read(key, null);
    const next = { ...(seen || {}) };
    let win = null;
    for (const [k, s] of Object.entries(best)) {
      if (seen && Number.isFinite(seen[k]) && s < seen[k]) win = [k, s];
      if (!(next[k] <= s)) next[k] = s;
    }
    if (!seen || JSON.stringify(next) !== JSON.stringify(seen)) {
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { return; }
    }
    if (win) celebrate(win[0].split(':')[0] + ' เมตร เร็วขึ้นกว่าที่เคยทำได้', win[1].toFixed(2) + ' s');
  }

  /* ---------- story card ---------- */
  async function story(id) {
    const r = window.P100Platform.records().find(r => r.id === id);
    if (!r) return;
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    const x = c.getContext('2d'), font = (size, weight = 700) => `${weight} ${size}px system-ui,"Leelawadee UI",sans-serif`;
    const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#1b1b1f'); g.addColorStop(1, '#3a1a0b');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = '#fc5200'; x.font = 'italic ' + font(120, 900); x.fillText('100', 90, 210);
    const w = x.measureText('100').width; x.fillStyle = '#fff'; x.fillText('M', 90 + w, 210);
    x.fillStyle = '#b4b4bd'; x.font = font(42, 500); x.fillText(r.date, 90, 330);
    x.fillStyle = '#fff'; x.font = font(78);
    let line = '', y = 430;
    for (const ch of Array.from(r.title)) {
      if (x.measureText(line + ch).width > 900) { x.fillText(line, 90, y); line = ''; y += 96; if (y > 620) break; }
      line += ch;
    }
    if (y <= 620) x.fillText(line, 90, y);
    const run = r.source === 'gps' && list().find(v => v.id === r.runId);
    if (run && run.points.length > 1) {
      // Route shape only: no map tiles or coordinates, so the picture does not show where it was.
      const p = run.points, k = Math.cos(p[0][0] * Math.PI / 180), xs = p.map(q => q[1] * k), ys = p.map(q => -q[0]);
      const x0 = Math.min(...xs), y0 = Math.min(...ys), rw = Math.max(...xs) - x0, rh = Math.max(...ys) - y0, s = Math.min(800 / (rw || 1e-9), 600 / (rh || 1e-9));
      x.strokeStyle = '#fc5200'; x.lineWidth = 14; x.lineJoin = x.lineCap = 'round'; x.beginPath();
      p.forEach((_, i) => x[i ? 'lineTo' : 'moveTo'](140 + (800 - rw * s) / 2 + (xs[i] - x0) * s, 700 + (600 - rh * s) / 2 + (ys[i] - y0) * s));
      x.stroke();
    } else {
      x.strokeStyle = 'rgba(252,82,0,.35)'; x.lineWidth = 10;
      for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(120 + i * 70, 720 + i * 70, 840 - i * 140, 540 - i * 140, 270 - i * 70); x.stroke(); }
    }
    const stats = [];
    if (r.sprintSeconds !== null && r.sprintMeters !== null) stats.push([r.sprintMeters + ' m', r.sprintSeconds.toFixed(2) + ' s']);
    if (r.distance !== null) stats.push(['ระยะทาง', r.distance.toFixed(2) + ' km']);
    if (r.duration !== null) stats.push(['เวลา', (+r.duration.toFixed(1)) + ' min']);
    const pace = window.P100pace.pace(r.duration, r.distance);
    if (pace !== null) stats.push(['เพซ /km', window.P100pace.label(pace)]);
    stats.slice(0, 4).forEach(([k, v], i) => {
      const sx = 90 + (i % 2) * 480, sy = 1480 + Math.floor(i / 2) * 230;
      x.fillStyle = '#b4b4bd'; x.font = font(38, 500); x.fillText(k, sx, sy);
      x.fillStyle = '#fff'; x.font = font(88); x.fillText(v, sx, sy + 100);
    });
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    const file = new File([blob], '100M-' + r.date + '.png', { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-story]');
    if (s) story(s.dataset.story);
    const d = e.target.closest('[data-run-delete]');
    if (d && confirm('ลบการวิ่งนี้และเส้นทางออกจากเครื่องนี้?')) { remove(d.dataset.runDelete); location.hash = '#history'; }
  });

  window.P100Fun = {
    list, save, remove, ghostTime, meters, svg, render, celebrate,
    sync(page) {
      if (page !== 'sprint') reset();
      queueMicrotask(checkRecords);
    }
  };
})();
