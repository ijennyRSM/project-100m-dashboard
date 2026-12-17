/* PROJECT 100M map page. Routes live in memory only; nothing is written to training or health data. */
(function () {
  'use strict';
  let points = [], watch = null, live = false, ghostId = '', message = '', query = '', map = null, line = null, dot = null, loading = null, failed = false;
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = () => failed ? '' : String(window.PROJECT100M_MAPS_KEY || '');
  function km(list) {
    let m = 0;
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], b = list[i], r = Math.PI / 180;
      if (b.gap) continue;
      const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
      m += 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
    }
    return m / 1000;
  }
  function parseGpx(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.querySelector('parsererror')) return [];
    const out = [];
    for (const node of doc.querySelectorAll('trkpt,rtept')) {
      const lat = parseFloat(node.getAttribute('lat')), lng = parseFloat(node.getAttribute('lon'));
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) out.push({ lat, lng, gap: !node.previousElementSibling });
    }
    return out;
  }
  function embedUrl() {
    const last = points[points.length - 1];
    const q = query || (last ? last.lat + ',' + last.lng : 'Bangkok');
    return 'https://maps.google.com/maps?hl=th&z=' + (last || query ? 15 : 11) + '&output=embed&q=' + encodeURIComponent(q);
  }
  function runControls() {
    const runs = window.P100Fun.list().filter(r => r.points.length > 1).reverse();
    const pick = runs.length ? `<label class="fun-ghost">👻 แข่งกับ<select data-map="ghost"${watch !== null ? ' disabled' : ''}><option value="">ไม่แข่ง</option>${runs.map(r => `<option value="${esc(r.id)}"${r.id === ghostId ? ' selected' : ''}>${esc(r.date)} · ${r.km.toFixed(2)} km · ${Math.round(r.seconds / 60)} นาที</option>`).join('')}</select></label>` : '';
    const keep = live && watch === null && points.length > 1 ? '<div class="sv-map-actions"><button type="button" class="btn primary" data-map="save">✓ บันทึกขึ้นฟีด</button><button type="button" class="btn" data-map="discard">ทิ้ง</button></div>' : '';
    return keep + pick + '<p class="fun-gap" role="status" hidden></p>';
  }
  function race() {
    const el = document.querySelector('.fun-gap'), run = window.P100Fun.list().find(r => r.id === ghostId);
    if (!el || !run || points.length < 2 || watch === null) return;
    const theirs = window.P100Fun.ghostTime(run, km(points) * 1000);
    el.hidden = false;
    if (theirs === null) { el.textContent = 'คุณวิ่งเลยระยะของผีแล้ว!'; el.dataset.lead = 'yes'; return; }
    const gap = theirs - (points[points.length - 1].t - points[0].t) / 1000;
    el.dataset.lead = gap >= 0 ? 'yes' : 'no';
    el.textContent = (gap >= 0 ? 'นำผีอยู่ ' : 'ตามผีอยู่ ') + Math.abs(gap).toFixed(0) + ' วินาที';
  }
  function render() {
    return `<div class="sv-map"><div class="platform-heading"><div><h1>แผนที่</h1><p>ค้นหาสนามซ้อม ดูตำแหน่งของคุณ หรือจับเส้นทางวิ่ง</p></div></div>
    <section class="platform-panel sv-map-panel"><form id="sv-map-search"><input type="search" name="q" maxlength="120" value="${esc(query)}" placeholder="ค้นหาสถานที่ เช่น สนามกีฬาแห่งชาติ" aria-label="ค้นหาสถานที่"><button type="submit" class="btn primary">ค้นหา</button></form>
    <div id="sv-map-canvas" class="sv-map-canvas"></div>
    <div class="sv-map-actions"><button type="button" class="btn primary" data-map="track">${watch === null ? '▶ เริ่มจับเส้นทาง GPS' : '■ หยุดจับเส้นทาง'}</button><button type="button" class="btn" data-map="locate">ตำแหน่งของฉัน</button><label class="btn sv-file">เปิดไฟล์ GPX<input type="file" accept=".gpx" data-map="gpx" hidden></label><span class="sv-map-km"><small>ระยะทาง</small><b>${km(points).toFixed(2)} km</b></span></div>
    ${runControls()}
    <p class="sv-map-message" role="status">${esc(message)}</p>
    <small class="platform-caption">${key() ? 'การวิ่งที่กดบันทึกจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น' : 'ตอนนี้ใช้ Google Maps แบบพื้นฐาน (ค้นหาและดูตำแหน่งได้) การวาดเส้นทางบนแผนที่ต้องใส่ Google Maps API key'} · ระยะจาก GPS เป็นค่าโดยประมาณ</small></section></div>`;
  }
  function load() {
    if (window.google?.maps?.Map) return Promise.resolve();
    return loading ||= new Promise((ok, no) => {
      window.__p100maps = ok;
      window.gm_authFailure = () => { failed = true; message = 'Google ไม่ยอมรับ API key นี้ จึงกลับไปใช้แผนที่แบบพื้นฐาน'; refresh(); };
      const s = document.createElement('script');
      s.src = 'https://maps.googleapis.com/maps/api/js?loading=async&language=th&callback=__p100maps&key=' + encodeURIComponent(key());
      s.onerror = () => { failed = true; no(Error('load')); };
      document.head.append(s);
    });
  }
  function draw(fit) {
    if (!map) return;
    line?.forEach(l => l.setMap(null));
    line = [];
    let part = [];
    const flush = () => { if (part.length) line.push(new google.maps.Polyline({ map, path: part, strokeColor: '#fc5200', strokeWeight: 4 })); part = []; };
    for (const p of points) { if (p.lat === undefined) continue; if (p.gap) flush(); part.push({ lat: p.lat, lng: p.lng }); }
    flush();
    dot?.setMap(null);
    const last = points[points.length - 1];
    if (!last) return;
    dot = new google.maps.Circle({ map, center: { lat: last.lat, lng: last.lng }, radius: 8, strokeColor: '#fff', fillColor: '#fc5200', fillOpacity: 1 });
    if (fit && points.length > 1) { const b = new google.maps.LatLngBounds(); points.forEach(p => b.extend({ lat: p.lat, lng: p.lng })); map.fitBounds(b, 40); }
    else { map.panTo({ lat: last.lat, lng: last.lng }); if (fit) map.setZoom(16); }
  }
  function mount(fit) {
    const box = document.getElementById('sv-map-canvas');
    if (!box || box.childElementCount) return;
    if (!key()) {
      const frame = document.createElement('iframe');
      frame.title = 'Google Maps'; frame.src = embedUrl(); frame.referrerPolicy = 'no-referrer'; frame.allowFullscreen = true;
      box.replaceChildren(frame);
      return;
    }
    load().then(() => {
      if (!box.isConnected) return;
      map = new google.maps.Map(box, { center: { lat: 13.7563, lng: 100.5018 }, zoom: 11, streetViewControl: false });
      line = null; dot = null;
      draw(fit);
    }).catch(() => { message = 'โหลด Google Maps ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่'; refresh(); });
  }
  function refresh(fit = true) {
    const root = document.querySelector('.sv-map');
    if (!root) return;
    root.outerHTML = render();
    mount(fit);
  }
  function status() {
    const b = document.querySelector('.sv-map-km b'), m = document.querySelector('.sv-map-message');
    if (b) b.textContent = km(points).toFixed(2) + ' km';
    if (m) m.textContent = message;
  }
  function stop() {
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = null;
  }
  const denied = e => e?.code === 1 ? 'เบราว์เซอร์ไม่ได้รับอนุญาตให้ใช้ตำแหน่ง' : 'ยังหาตำแหน่งไม่ได้ ลองใหม่อีกครั้ง';
  function locate() {
    if (!navigator.geolocation) { message = 'เบราว์เซอร์นี้ไม่รองรับ GPS'; return status(); }
    message = 'กำลังหาตำแหน่ง…'; status();
    navigator.geolocation.getCurrentPosition(pos => {
      if (watch !== null || (live && points.length > 1)) return;
      points = [{ lat: pos.coords.latitude, lng: pos.coords.longitude }]; live = false; query = '';
      message = 'ตำแหน่งปัจจุบันของคุณ'; refresh();
    }, e => { message = denied(e); status(); }, { enableHighAccuracy: true, timeout: 15000 });
  }
  function track() {
    if (watch !== null) { stop(); message = points.length > 1 ? 'จบการวิ่งแล้ว บันทึกขึ้นฟีดได้เลย' : 'หยุดแล้ว ยังไม่ได้ระยะทาง'; return refresh(); }
    if (live && points.length > 1 && !confirm('การวิ่งก่อนหน้ายังไม่ได้บันทึก เริ่มใหม่แล้วจะหายไป')) return;
    if (!navigator.geolocation) { message = 'เบราว์เซอร์นี้ไม่รองรับ GPS'; return status(); }
    points = []; live = true; query = ''; message = 'กำลังรอสัญญาณ GPS… เปิดหน้านี้ค้างไว้ระหว่างวิ่ง';
    watch = navigator.geolocation.watchPosition(pos => {
      if (pos.coords.accuracy > 50) { message = 'สัญญาณ GPS ยังไม่แม่น รอสักครู่'; return status(); }
      const next = { lat: pos.coords.latitude, lng: pos.coords.longitude, t: pos.timestamp }, prev = points[points.length - 1];
      if (prev && (next.t <= prev.t || km([prev, next]) < .003)) return race();
      points.push(next);
      message = 'กำลังจับเส้นทาง';
      if (!key() && points.length === 1) return refresh();
      status(); draw(false); race();
    }, e => { message = denied(e); if (e.code === 1) { stop(); refresh(); } else status(); }, { enableHighAccuracy: true });
    refresh();
  }
  document.addEventListener('click', event => {
    const b = event.target.closest('button[data-map]');
    if (b?.dataset.map === 'track') track();
    if (b?.dataset.map === 'locate') locate();
    if (b?.dataset.map === 'discard' && confirm('ทิ้งการวิ่งนี้?')) { points = []; live = false; message = ''; refresh(); }
    if (b?.dataset.map === 'save') {
      try { window.P100Fun.save(points); } catch { message = 'บันทึกไม่สำเร็จ พื้นที่เก็บของเบราว์เซอร์อาจเต็ม'; return status(); }
      points = []; live = false; message = ''; location.hash = '#home';
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id !== 'sv-map-search') return;
    event.preventDefault();
    query = event.target.elements.q.value.trim();
    if (!query) return;
    message = '';
    if (!key()) return refresh();
    load().then(() => google.maps.importLibrary('geocoding')).then(({ Geocoder }) => new Geocoder().geocode({ address: query }))
      .then(({ results }) => { map.fitBounds(results[0].geometry.viewport); message = results[0].formatted_address; status(); })
      .catch(() => { message = 'ค้นหาสถานที่ไม่สำเร็จ (ต้องเปิด Geocoding API ใน key ด้วย)'; status(); });
  });
  document.addEventListener('change', async event => {
    if (event.target.matches('select[data-map="ghost"]')) { ghostId = event.target.value; return; }
    if (!event.target.matches('input[data-map="gpx"]')) return;
    const file = event.target.files[0];
    if (!file) return;
    const list = file.size < 25e6 ? parseGpx(await file.text()) : [];
    if (!list.length) { message = 'ไม่พบเส้นทางในไฟล์นี้ (รองรับ .gpx ไม่เกิน 25 MB)'; return status(); }
    stop(); points = list; live = false; query = '';
    message = file.name + ' · ' + list.length + ' จุด';
    refresh();
  });
  window.P100Map = {
    render, km, parseGpx,
    sync(page) {
      if (page !== 'map') { stop(); map = null; return; }
      queueMicrotask(() => mount(true));
    }
  };
})();
