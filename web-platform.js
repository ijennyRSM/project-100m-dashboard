/* PROJECT 100M Web M1. Read-only projections; never writes training or health state. */
(function () {
  'use strict';
  const A = window.P100;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const number = v => v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Number(v);
  const value = (v, unit = '', digits = 0) => number(v) === null ? '—' : number(v).toLocaleString('en-US', { maximumFractionDigits: digits }) + unit;
  const labels = { completed: 'ทำครบ', partial: 'บางส่วน', skipped: 'ข้าม', imported: 'นำเข้า', unknown: 'ไม่ระบุ' };
  const sources = { training: 'Training log', apple: 'Apple Health', legacy: 'V1 history', gps: 'GPS run' };
  const kinds = { sprint: 'Sprint', running: 'Running / Cardio', strength: 'Strength', walking: 'Walking', other: 'Other' };
  const button = (text, page, cls = 'secondary') => `<button type="button" class="btn ${cls}" data-page="${page}">${text}</button>`;
  const category = kind => /sprint/i.test(kind) ? 'sprint' : /strength/i.test(kind) ? 'strength' : /walk/i.test(kind) ? 'walking' : /run|easy/i.test(kind) ? 'running' : 'other';
  const validDay = day => /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day + 'T12:00:00'));
  function dateText(day) { return validDay(day) ? new Date(day + 'T12:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) : 'ไม่ระบุวันที่'; }
  const methods = { manual:'จับด้วยมือ', electronic:'ระบบอิเล็กทรอนิกส์', gps:'GPS โดยประมาณ' };

  function trainingDays(list) {
    return list.filter(r => r.source === 'training' && ['completed','partial'].includes(r.status)
      && /^(19\d{2}|20\d{2}|2100)-/.test(r.date) && validDay(r.date)
      && new Date(r.date+'T00:00:00Z').toISOString().slice(0,10) === r.date);
  }
  function monthBody(key, rows) {
    const days = window.P100calendargrid.month(key,rows).filter(d=>d.inMonth);
    const active = days.filter(d=>d.count);
    const offset = (new Date(days[0].date+'T00:00:00Z').getUTCDay()+6)%7;
    function cell({date,count}) {
      const label = dateText(date)+' · '+count+' ครั้ง';
      const day = Number(date.slice(-2));
      if (!count) return `<span role="img" aria-label="${label}">${day}</span>`;
      return `<button type="button" class="trained" data-journal-day="${date}" aria-label="${label}" aria-expanded="false" aria-controls="journal-day">${day}${count>1?`<small>×${count}</small>`:''}</button>`;
    }
    return `<p class="month-total">${active.length} วันที่ฝึก · ${active.reduce((n,d)=>n+d.count,0)} ครั้ง</p>
      <div class="month-grid">${['จ','อ','พ','พฤ','ศ','ส','อา'].map(label=>`<b aria-hidden="true">${label}</b>`).join('')}
      ${'<span></span>'.repeat(offset)}${days.map(cell).join('')}</div>
      <div id="journal-day" hidden></div>`;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-journal-day],[data-week-day]');
    if (!button) return;
    const weekly=button.hasAttribute('data-week-day');
    const body=button.closest(weekly?'.week-panel':'.month-body');
    const panel=body.querySelector(weekly?'#week-detail':'#journal-day');
    const selected=button.getAttribute('aria-expanded')==='true';
    body.querySelectorAll('[aria-expanded]').forEach(el=>el.setAttribute('aria-expanded','false'));
    panel.replaceChildren();
    panel.hidden=true;
    if (selected) return;
    const day=weekly?button.dataset.weekDay:button.dataset.journalDay;
    const entries=(weekly?week().list:trainingDays(filtered())).filter(r=>r.date===day);
    if (!entries.length) return;
    panel.innerHTML=`<h3>${dateText(day)}</h3>`+entries.map(r=>
      `<a href="#activity/${encodeURIComponent(r.id)}"><strong>${esc(r.title)}</strong><small>${labels[r.status]} ↗</small></a>`
    ).join('');
    panel.hidden=false;
    button.setAttribute('aria-expanded','true');
  });
  function calendar(list) {
    const rows = trainingDays(list);
    if (!rows.length) return '';
    const months = [...new Set(rows.map(r=>r.date.slice(0,7)))].sort().reverse();
    return `<section class="platform-panel training-month"><div class="month-head"><h2>ปฏิทินการฝึก</h2>
      <select aria-label="เดือนที่ฝึก">${months.map(key=>`<option value="${key}">${new Date(key+'-01T12:00:00').toLocaleDateString('th-TH',{month:'long',year:'numeric'})}</option>`).join('')}</select></div>
      <div class="month-body" aria-live="polite">${monthBody(months[0],rows)}</div>
      <small>เลือกวันที่ไฮไลต์เพื่อดูรายการที่ทำครบหรือฝึกบางส่วนตามตัวกรอง · × แสดงจำนวนครั้งในวันเดียวกัน</small></section>`;
  }
  document.addEventListener('change',event=>{
    if (!event.target.matches('.training-month select')) return;
    const key=event.target.value, rows=trainingDays(filtered());
    if (rows.some(r=>r.date.slice(0,7)===key))
      event.target.closest('.training-month').querySelector('.month-body').innerHTML=monthBody(key,rows);
  });
  function repDetails(r) {
    const list = window.P100Live.repList(r.repTimes);
    if (!list || !['completed','partial'].includes(r.status)) return list;
    const groups = new Map(r.repTimes.map(x=>[x.meters+':'+x.method,x]));
    const cards = [...groups.values()].map(({meters,method})=>{
      const {count,best,mean,spread}=window.P100reptrend.summarize(r.repTimes,meters,method);
      const range = spread===null ? 'มีเวลาเดียว' : 'ช่วงต่าง '+spread.toFixed(2)+' s';
      return metric(meters+' m · '+methods[method],best.toFixed(2)+' s',count+' เที่ยว · เฉลี่ย '+mean.toFixed(2)+' s · '+range);
    });
    return `<section class="rep-summary"><h3>เวลาเร็วสุดแยกตามระยะและวิธีจับเวลา</h3><div class="speed-grid">${cards.join('')}</div></section>`+list;
  }
  function dailySprint(sessions) {
    const groups = new Map();
    for (const r of trainingDays(sessions)) {
      if (r.status !== 'completed') continue;
      for (const {meters,method,seconds} of window.P100repbook.validated(r.repTimes)) {
        const key = meters+':'+method;
        if (!groups.has(key)) groups.set(key,{meters,method,days:new Map()});
        const days = groups.get(key).days;
        days.set(r.date,Math.min(seconds,days.get(r.date) ?? Infinity));
      }
    }
    if (!groups.size) return '';
    const cards = [...groups.values()].sort((a,b)=>a.meters-b.meters || a.method.localeCompare(b.method))
      .map(({meters,method,days})=>{
        const [latest,prior] = [...days.keys()].sort().reverse();
        const best = days.get(latest);
        const diff = prior ? Math.round(best*100)-Math.round(days.get(prior)*100) : 0;
        const change = diff===0 ? 'เท่าเดิม' : (diff<0?'เร็วขึ้น ':'ช้าลง ')+(Math.abs(diff)/100).toFixed(2)+' s';
        const comparison = prior ? change+' · '+dateText(prior)+' ('+days.get(prior).toFixed(2)+' s)' : 'มีข้อมูลวันเดียว';
        return metric(meters+' m · '+methods[method],best.toFixed(2)+' s',dateText(latest)+' · '+comparison);
      });
    return '<section class="daily-sprint"><h3>เวลาเที่ยวที่เร็วที่สุดของวัน</h3>'+
      '<p>เทียบสองวันล่าสุดที่ฝึกครบในผลที่กรอง แยกระยะและวิธีจับเวลา</p>'+
      '<div class="speed-grid">'+cards.join('')+'</div></section>';
  }
  function analysis(list) {
    const sessions = list.filter(r => r.source === 'training' && ['completed','partial'].includes(r.status));
    if (!sessions.length) return '';
    const paired = sessions.filter(r => r.duration > 0 && r.rpe >= 1 && r.rpe <= 10);
    const {load} = window.P100loadsummary.summary(paired.map(r=>({ ...r, durationMinutes:r.duration })));
    const {best100,spread} = window.P100metrics;
    const results = Object.entries(methods).map(([key,title])=>{
      const best=best100(sessions,key), range=spread(sessions,key);
      if(best===null)return '';
      return metric(title,value(best,' s',2),range===null?'100 m · มีเวลาเดียว':'100 m · ช่วงต่าง '+value(range,' s',2));
    }).join('');
    return `<section class="platform-panel speed-summary"><div class="platform-section-title"><div><span class="eyebrow">PERFORMANCE</span><h2>สรุปการฝึกตามตัวกรอง</h2></div></div>
    <div class="speed-grid">${metric('โหลดการฝึก',value(load,' AU',1),'นาที × RPE · มีข้อมูล '+paired.length+' จาก '+sessions.length+' ครั้ง')}${results}</div>
    <small>${results?'เวลาเร็วสุด 100 ม. เฉพาะครั้งที่ทำครบ แยกตามวิธีจับเวลา':'ยังไม่มีเวลา 100 ม. ที่ทำครบและระบุวิธีจับเวลา'} · ไม่ใช้รับรองผลการแข่งขัน</small>${dailySprint(sessions)}</section>`;
  }
  function records() {
    const p = A.profile(), out = [];
    const add = (r, source, plan, index, session) => {
      const date = String(r.date || r.at || '').slice(0, 10);
      const kind = source === 'training' ? session?.kind || '' : r.kind || r.type || '';
      out.push({
        id: JSON.stringify([source, plan?.id ?? '', r.id ?? '', index]),
        title: String(source === 'training' ? session?.title || r.key || 'Training session' : r.kind || r.type || 'Workout'),
        date, timestamp: Date.parse(r.at || '') || Date.parse(date + 'T12:00:00') || 0,
        source, kind: category(kind), status: source === 'training' ? (['completed', 'partial', 'skipped'].includes(r.status) ? r.status : 'unknown') : 'imported',
        program: plan ? A.planTemplate(plan)?.name || plan.templateId : '',
        duration: number(source === 'legacy' ? r.minutes ?? r.duration : r.duration), distance: number(r.distanceKm),
        avgHr: number(r.avgHr), maxHr: number(r.maxHr), rpe: number(r.rpe),
        timingMethod: typeof r.timingMethod === "string" && Object.hasOwn(methods,r.timingMethod) ? r.timingMethod : null, sprintMeters: number(r.sprintMeters), sprintSeconds: number(r.sprintSeconds), reps: number(r.repsDone), repTimes:source==="training"?r.repTimes:null,
        notes: String(r.notes || ''), sets: String(r.sets || '')
      });
    };
    for (const plan of p.plans || []) {
      const sessions = new Map(A.sessionsFor(plan).map(s => [s.key, s]));
      (plan.records || []).forEach((r, i) => add(r, 'training', plan, i, sessions.get(r.key)));
    }
    (p.appleWorkouts || []).forEach((r, i) => add(r, 'apple', null, i));
    (p.legacyWorkouts || []).forEach((r, i) => add(r, 'legacy', null, i));
    (window.P100Fun?.list() || []).forEach(run => out.push({
      id: JSON.stringify(['gps', '', run.id, 0]), runId: run.id, title: 'วิ่ง GPS',
      date: run.date, timestamp: Date.parse(run.at) || 0, source: 'gps', kind: 'running', status: 'completed', program: '',
      duration: run.seconds / 60, distance: run.km, avgHr: null, maxHr: null, rpe: null,
      timingMethod: null, sprintMeters: null, sprintSeconds: null, reps: null, repTimes: null, notes: '', sets: ''
    }));
    return out.sort((a, b) => b.date.localeCompare(a.date) || b.timestamp - a.timestamp || a.id.localeCompare(b.id));
  }
  let activeScope = '', filters = {};
  function view() {
    const scope = A.namespace + ':' + A.profile().id;
    if (scope !== activeScope) {
      activeScope = scope;
      try { filters = JSON.parse(sessionStorage.getItem('project100m-web-view:' + scope) || '{}'); } catch { filters = {}; }
      if (!filters || typeof filters !== 'object' || Array.isArray(filters)) filters = {};
      filters = { q: String(filters.q || '').slice(0, 100), kind: filters.kind || '', source: filters.source || '', status: filters.status || '', limit: 30 };
    }
    return filters;
  }
  function setFilters(values) {
    Object.assign(view(), values);
    try { sessionStorage.setItem('project100m-web-view:' + activeScope, JSON.stringify(filters)); } catch { /* Private browsing can deny storage; in-memory filters still work. */ }
  }
  function filtered() {
    const f = view(), q = f.q.toLocaleLowerCase();
    return records().filter(r => (!f.kind || r.kind === f.kind) && (!f.source || r.source === f.source) && (!f.status || r.status === f.status) && (!q || [r.title, r.program, r.date].join(' ').toLocaleLowerCase().includes(q)));
  }
  function tag(r) { return `<span class="activity-status status-${r.status}">${labels[r.status]}</span>`; }
  function metric(label, v, sub = '') { return `<div class="platform-metric"><span>${esc(label)}</span><strong>${v}</strong><small>${esc(sub)}</small></div>`; }
  function rows(list) {
    return list.map(r => `<a class="activity-row" href="#activity/${encodeURIComponent(r.id)}"><span class="activity-glyph glyph-${r.kind}" aria-hidden="true">${r.kind === 'strength' ? '↟' : r.kind === 'sprint' ? 'ϟ' : '↗'}</span><span class="activity-identity"><small>${esc(dateText(r.date))} · ${sources[r.source]}</small><strong>${esc(r.title)}</strong><span>${esc(r.program || kinds[r.kind])}</span></span><span class="activity-measures"><b>${value(r.distance, ' km', 2)}</b><small>${value(r.duration, ' min', 1)}</small></span>${tag(r)}<span class="activity-arrow" aria-hidden="true">↗</span></a>`).join('');
  }
  const empty = (title, text) => `<div class="platform-empty"><span aria-hidden="true">↗</span><h2>${title}</h2><p>${text}</p>${button('ดูแผนฝึกของคุณ', 'plans')}</div>`;
  function effortPanel(records, days) {
    const start = days[0].day, end = days[6].day;
    const previous = new Date(start+'T00:00:00Z');
    previous.setUTCDate(previous.getUTCDate()-7);
    const first = previous.toISOString().slice(0,10);
    const rows = trainingDays(records).filter(r=>r.date>=first && r.date<=end);
    if (!rows.length) return '';
    const recent = rows.filter(r=>r.date>=start), prior = rows.filter(r=>r.date<start);
    function timedVolume(list) {
      let meters=0, reps=0, sessions=0;
      for (const row of list) {
        const times=window.P100repbook.validated(row.repTimes);
        if (!times.length) continue;
        sessions++;
        reps+=times.length;
        for (const time of times) meters+=time.meters;
      }
      return {meters,reps,sessions};
    }
    const current=timedVolume(recent), previousVolume=timedVolume(prior);
    const ceiling=Math.max(current.meters,previousVolume.meters);
    function volumeRow(title,stats) {
      return `<div class="volume-period"><span>${title}</span><strong>${stats.reps?value(stats.meters,' m'):'—'}</strong>
        ${stats.reps?`<meter min="0" max="${ceiling}" value="${stats.meters}" aria-label="ระยะเที่ยวที่จับเวลา ${title}"></meter>
        <small>${stats.reps} เที่ยว จาก ${stats.sessions} ครั้ง</small>`:'<small>ไม่มีเที่ยวที่จับเวลา</small>'}</div>`;
    }
    const volume=ceiling?`<section class="timed-volume"><h3>ระยะสปรินต์ที่จับเวลา</h3>
      ${volumeRow('7 วันล่าสุด',current)}${volumeRow('7 วันก่อนหน้า',previousVolume)}
      <small>รวมเฉพาะเที่ยวที่บันทึกเวลาในแผน ทั้งที่ฝึกครบและทำบางส่วน ไม่รวมระยะวิ่งอื่น</small></section>`:'';
    function period(title,list) {
      const stats = window.P100efforttrend.summarize(list.map(r=>({status:r.status,minutes:r.duration,rpe:r.rpe})));
      const score = stats.weightedRpe;
      const coverage = list.length ? 'มีข้อมูล '+stats.sessions+' จาก '+list.length+' ครั้ง' : 'ไม่มีบันทึกการฝึก';
      return `<div class="effort-period"><span>${title}</span><strong>${score===null?'—':score.toFixed(1)+' / 10'}</strong>
        ${score===null?'':`<meter min="0" max="10" value="${score}" aria-label="${title}"></meter>`}
        <small>${coverage}</small></div>`;
    }
    return `<section class="effort-panel"><h3>ความเหนื่อยเฉลี่ย (RPE)</h3>
      ${period('7 วันล่าสุด',recent)}
      ${period('7 วันก่อนหน้า',prior)}
      <small>ถ่วงน้ำหนักตามนาทีที่ฝึก เฉพาะบันทึกในแผนที่มีทั้งเวลาและคะแนนความเหนื่อย</small></section>`+volume;
  }
  function week() {
    const today = new Date(), days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); days.push({ day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, label: d.toLocaleDateString('th-TH', { weekday: 'short' }), count: 0 }); }
    const list = records().filter(r => r.status !== 'skipped' && days.some(d => d.day === r.date));
    days.forEach(d => { d.count = list.filter(r => r.date === d.day).length; });
    const duration = list.filter(r => r.duration !== null), distance = list.filter(r => r.distance !== null);
    return { days, list, duration: duration.length ? duration.reduce((n, r) => n + r.duration, 0) : null, distance: distance.length ? distance.reduce((n, r) => n + r.distance, 0) : null };
  }
  function feedCard(r) {
    const stats = [['ระยะทาง', value(r.distance, ' km', 2)], ['เวลา', value(r.duration, ' min', 1)]];
    if (r.sprintSeconds !== null && r.sprintMeters !== null) stats.push([value(r.sprintMeters, ' m'), value(r.sprintSeconds, ' s', 2)]);
    else if (r.avgHr !== null) stats.push(['Avg HR', value(r.avgHr, ' bpm')]);
    else if (r.rpe !== null) stats.push(['RPE', value(r.rpe)]);
    return `<a class="activity-row sv-card" data-kind="${r.kind}" href="#activity/${encodeURIComponent(r.id)}"><span class="sv-card-head"><span class="sv-avatar small" aria-hidden="true">${r.kind === 'strength' ? '↟' : r.kind === 'sprint' ? 'ϟ' : '↗'}</span><span><b>${esc(A.profile().name)}</b><small>${esc(dateText(r.date))} · ${sources[r.source]}</small></span>${tag(r)}</span><strong class="sv-card-title">${esc(r.title)}</strong>${r.program ? `<span class="sv-card-sub">${esc(r.program)}</span>` : ''}${r.source === 'gps' ? window.P100Fun.svg(window.P100Fun.list().find(v => v.id === r.runId)) : ''}<span class="sv-card-stats">${stats.map(([k,v])=>`<span><small>${k}</small><b>${v}</b></span>`).join('')}</span><span class="sv-card-more">ดูรายละเอียด →</span></a>`;
  }
  document.addEventListener('click',event=>{
    const pill=event.target.closest('[data-feed-kind]');
    if (!pill) return;
    const feed=pill.closest('.sv-feed'), kind=pill.dataset.feedKind;
    feed.querySelectorAll('[data-feed-kind]').forEach(el=>el.setAttribute('aria-pressed',String(el===pill)));
    let shown=0;
    feed.querySelectorAll('.sv-card').forEach(el=>{ el.hidden=!!kind && el.dataset.kind!==kind; if(!el.hidden) shown++; });
    feed.querySelector('.sv-feed-none').hidden=!!shown;
  });
  function dashboard() {
    const p = A.profile(), plan = A.activePlan(), o = A.planOverview(plan), next = o?.next, w = week(), all = records();
    const moved = all.filter(r => r.status !== 'skipped'), km = moved.filter(r => r.distance !== null);
    const peak = Math.max(1,...w.days.map(d=>d.count));
    const bars = w.days.map(d=>{
      const bar=`<span class="week-track"><i style="height:${d.count?Math.max(12,d.count/peak*100):0}%"></i></span><b>${d.count}</b><span>${esc(d.label)}</span>`;
      if(!d.count)return `<div class="week-day">${bar}</div>`;
      return `<button type="button" class="week-day" data-week-day="${d.day}" aria-controls="week-detail" aria-expanded="false" aria-label="${dateText(d.day)} · ${d.count} บันทึก">${bar}</button>`;
    }).join('');
    return `<div class="sv-home"><aside class="sv-left"><section class="platform-panel sv-profile"><span class="sv-avatar" aria-hidden="true">${esc(String(p.name||'A').slice(0,1).toUpperCase())}</span><h2>${esc(p.name)}</h2><div class="sv-totals"><span>กิจกรรม<b>${moved.length}</b></span><span>ระยะรวม<b>${value(km.length ? km.reduce((n,r)=>n+r.distance,0) : null, ' km', 1)}</b></span><span>7 วันนี้<b>${w.list.length}</b></span></div></section>
    <section class="platform-panel week-panel"><div class="platform-section-title"><div><span class="eyebrow">WEEKLY ACTIVITY</span><h2>7 วันที่ผ่านมา</h2></div><span class="platform-caption">จำนวนบันทึก · ไม่รวม Skipped</span></div><div class="week-bars" role="group" aria-label="กิจกรรมแยกตามวัน">${bars}</div>
    ${w.list.length?'<p class="platform-caption">เลือกแท่งกราฟเพื่อดูรายการของวันนั้น</p>':''}
    <div id="week-detail" hidden></div><div class="week-metrics">${metric('บันทึกกิจกรรม', value(w.list.length), 'รวมทุกแหล่งที่มา')}${metric('ระยะเวลาที่บันทึก', value(w.duration, ' min', 1), 'รวมเฉพาะค่าที่มี')}${metric('ระยะทางที่บันทึก', value(w.distance, ' km', 2), 'รวมเฉพาะค่าที่มี')}</div><p class="platform-caption">หลายแหล่งอาจบันทึกการฝึกเดียวกัน · ยังไม่รวมรายการซ้ำข้ามแหล่งอัตโนมัติ</p>${effortPanel(all,w.days)}</section></aside>
    <section class="sv-feed"><div class="platform-heading"><div><h1>ไปต่อในจังหวะของคุณ</h1><p>สวัสดี ${esc(p.name)}</p></div></div>
    ${all.length ? `<div class="sv-pills" role="group" aria-label="กรองฟีด">${[['','ทั้งหมด'],['sprint','Sprint'],['running','วิ่ง'],['strength','เวท']].map(([k,t],i)=>`<button type="button" data-feed-kind="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>${all.slice(0, 12).map(feedCard).join('')}<p class="sv-feed-none" hidden>ไม่มีกิจกรรมประเภทนี้ในรายการล่าสุด</p>${button('ดูประวัติทั้งหมด', 'history')}` : empty('เรื่องราวของคุณเริ่มที่ก้าวแรก', 'ยังไม่มีบันทึกกิจกรรม เมื่อคุณบันทึกการฝึกหรือนำเข้าข้อมูล กิจกรรมจริงจะแสดงที่นี่')}</section>
    <aside class="dashboard-rail"><article class="training-hero"><div class="hero-kicker"><span class="hero-dot"></span> NEXT SESSION</div><div class="hero-orbit" aria-hidden="true"></div><h2>${esc(next?.title || (o?.unsupported ? 'ไม่รองรับแผนรุ่นนี้' : plan ? 'พร้อมสำหรับบทต่อไป' : 'เริ่มต้นเส้นทางของคุณ'))}</h2><p>${esc(next?.summary || (o?.unsupported ? 'เปิดด้วยแอปรุ่นที่รองรับเพื่อฝึกต่อ ประวัติเดิมยังอยู่' : plan ? 'คุณเดินทางมาถึงท้ายแผนแล้ว เลือกสิ่งที่อยากทำต่อได้เลย' : 'เลือกแผนฝึกที่เหมาะกับคุณ แล้วค่อย ๆ ไปทีละ Session'))}</p><div class="hero-context">${next ? `Block ${next.block} · ครั้งที่ ${next.slot} <span>ประมาณ ${next.minutes} นาทีตามแผน</span>` : 'ไม่มีวันหมดอายุของแผน'}</div><div class="row wrap">${p.activeLive?.planId === plan?.id && plan ? `<button type="button" class="btn hero-start" data-action="resumeLive">กลับไปซ้อมต่อ →</button>` : next ? `<button type="button" class="btn hero-start" data-action="openLive" data-key="${esc(next.key)}">เริ่ม Live Workout →</button>` : button('เลือกแผนฝึก', 'plans', 'hero-start')}${next ? `<button type="button" class="btn hero-secondary" data-action="openWorkout" data-key="${esc(next.key)}">ดูรายละเอียด</button>` : ''}</div></article><section class="platform-panel fun-launch"><h2>ลองของใหม่</h2><button type="button" class="btn secondary" data-page="sprint">🔫 ปล่อยตัว 100 ม.</button><button type="button" class="btn secondary" data-page="map">🏃 วิ่ง GPS / แข่งกับผี</button></section><section class="platform-panel program-panel"><span class="eyebrow">PLAN PROGRESS</span><h2>เส้นทางของคุณ</h2><div class="platform-progress" role="img" aria-label="ความคืบหน้า ${o?.percent || 0}%" style="--progress:${o?.percent || 0}%"><span><b>${o?.percent || 0}<small>%</small></b><span>ความคืบหน้าแผน</span></span></div><h3>${esc(plan ? A.planTemplate(plan)?.name || plan.templateId : 'ยังไม่ได้เลือกแผน')}</h3><p class="platform-caption">${o ? `${o.completed} ทำครบ · ${o.skipped} ข้าม · ${o.total} Sessions ทั้งหมด` : 'เลือกสิ่งที่เหมาะกับคุณวันนี้'}</p>${button('ดูแผนฝึก →', 'plans')}<p class="platform-caption">Completed ไปต่อ · Partial กลับมาทำต่อได้</p></section><section class="platform-panel recovery-link"><span class="eyebrow">RECOVERY</span><h2>พักให้พร้อม แล้วค่อยไปต่อ</h2><p>เช็กอินความรู้สึก ดูการนอน และข้อมูลพักฟื้นที่คุณบันทึกไว้</p>${button('ดูสุขภาพและ Recovery ↗', 'recovery')}</section></aside></div>`;
  }
  function select(name, label, options) { const f = view(); return `<label>${label}<select name="${name}" data-activity-filter="${name}"><option value="">ทั้งหมด</option>${Object.entries(options).map(([v, t]) => `<option value="${v}"${f[name] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`; }
  function history() {
    const f = view(), all = records(), list = filtered();
    return `<div class="platform-heading"><div><span class="eyebrow">ACTIVITY JOURNAL</span><h1>บันทึกการฝึก</h1><p>ความพยายามของคุณ ทั้งในแผนและนอกแผน</p></div>${button('ไปที่แผนฝึก ↗', 'plans')}</div><div class="source-strip"><span>Training <b>${all.filter(r => r.source === 'training').length}</b></span><span>Apple Health <b>${all.filter(r => r.source === 'apple').length}</b></span><span>V1 <b>${all.filter(r => r.source === 'legacy').length}</b></span><small>ข้อมูลของโปรไฟล์ ${esc(A.profile().name)}</small></div>
    <div class="journal-insights">${analysis(list)}${calendar(list)}</div><section class="platform-panel journal-panel"><form id="activityFilters" class="activity-filters"><label class="activity-search">ค้นหากิจกรรม<input name="q" type="search" maxlength="100" value="${esc(f.q)}" placeholder="ชื่อกิจกรรม แผน หรือวันที่"></label>${select('kind', 'ประเภท', kinds)}${select('source', 'แหล่งข้อมูล', sources)}${select('status', 'สถานะ', labels)}<button type="submit" class="btn primary">ค้นหา</button><button type="button" class="btn" data-platform="clear">ล้างตัวกรอง</button></form><div class="journal-count" role="status">${list.length} จาก ${all.length} บันทึก <span>ใหม่ที่สุดก่อน · ดูรายละเอียดได้โดยไม่แก้ไขข้อมูล</span></div>${list.length ? rows(list.slice(0, f.limit)) : empty(all.length ? 'ไม่พบบันทึกที่ตรงกัน' : 'ยังไม่มีบันทึกกิจกรรม', all.length ? 'ลองเปลี่ยนหรือล้างตัวกรองเพื่อดูบันทึกอื่น' : 'เริ่มจากการฝึกครั้งแรก หรือเลือกนำเข้าข้อมูล Apple Health ในหน้าบัญชี')}${list.length > f.limit ? `<button type="button" class="btn activity-more" data-platform="more">แสดงอีก 30 รายการ</button>` : ''}</section><p class="platform-caption">เก็บแต่ละบันทึกตามต้นฉบับ ไม่รวมรายการซ้ำข้ามแหล่ง · Apple Health และ V1 ไม่เลื่อน Session ในแผนอัตโนมัติ</p>`;
  }
  function routeDemo() {
    if (!['127.0.0.1','localhost'].includes(location.hostname)) return '';
    // Deliberately independent of the activity, sensors, map providers and storage.
    const points = [[0,0],[2,2],[5,3],[9,3],[11,5],[11,8],[10,10],[7,10],
      [6,11],[6,13],[8,15],[12,15],[16,13],[19,13],[22,15],[25,15],
      [27,13],[27,10],[25,8],[21,8],[19,6],[19,3],[21,1],[25,1],[29,3]];
    const path = window.P100trailplot.path(points.map(([x,y])=>({lat:y/1000,lon:x/1000})));
    if (!path) return '';
    return `<details class="route-demo"><summary>ดูตัวอย่างเส้นทางจำลอง</summary>
      <figure><figcaption>ข้อมูลจำลอง · ไม่ใช่เส้นทางของกิจกรรมนี้</figcaption>
      <svg viewBox="0 0 320 180" role="img" aria-label="ตัวอย่างเส้นทางจำลอง จากจุดวงกลมถึงจุดสี่เหลี่ยม">
        <defs><pattern id="demo-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#355447" fill="none"/></pattern>
        <marker id="demo-start" viewBox="0 0 16 16" markerWidth="4" markerHeight="4" refX="8" refY="8"><circle cx="8" cy="8" r="6" stroke="#fff" stroke-width="2" fill="#25834d"/></marker>
        <marker id="demo-end" viewBox="0 0 16 16" markerWidth="4" markerHeight="4" refX="8" refY="8"><rect x="2" y="2" width="12" height="12" stroke="#fff" stroke-width="2" fill="#e26c34"/></marker></defs>
        <rect width="320" height="180" fill="url(#demo-grid)"/>
        <path d="${path}" fill="none" stroke="#bcff7c" stroke-width="4" stroke-linejoin="round" marker-start="url(#demo-start)" marker-end="url(#demo-end)"/>
      </svg><small>○ จุดเริ่มต้น　□ จุดสิ้นสุด</small></figure></details>`;
  }
  function detail(id) {
    const r = records().find(r => r.id === id);
    if (!r) return `<div class="page-head"><h1>ไม่พบบันทึกนี้</h1><p>รายการอาจอยู่ในโปรไฟล์อื่น หรือข้อมูลได้เปลี่ยนไปแล้ว</p></div>${button('กลับไปกิจกรรม', 'history')}`;
    const paceSeconds = window.P100pace.pace(r.duration,r.distance);
    return `<a class="activity-back" href="#history">← กลับไปกิจกรรมทั้งหมด</a><div class="platform-heading detail-heading"><div><span class="eyebrow">${sources[r.source]} · ${esc(dateText(r.date))}</span><h1>${esc(r.title)}</h1><p>${esc(r.program || kinds[r.kind])}</p></div>${tag(r)}</div><div class="detail-metrics">${metric('ระยะทาง', value(r.distance, ' km', 2))}${metric('ระยะเวลา', value(r.duration, ' min', 1))}${metric('เพซเฉลี่ยจากค่าที่บันทึก', window.P100pace.label(paceSeconds), 'min/km · อาจรวมเวลาพัก')}${metric('Average HR', value(r.avgHr), 'bpm')}</div>
    <div class="activity-detail-grid"><section class="platform-panel"><span class="eyebrow">THE DETAILS</span><h2>รายละเอียดที่บันทึกไว้</h2><dl class="activity-facts"><div><dt>แหล่งข้อมูล</dt><dd>${sources[r.source]}</dd></div><div><dt>สถานะ</dt><dd>${labels[r.status]}</dd></div><div><dt>Maximum HR</dt><dd>${value(r.maxHr, ' bpm')}</dd></div><div><dt>ความเหนื่อย RPE</dt><dd>${value(r.rpe)}</dd></div><div><dt>Sprint ที่จับเวลา</dt><dd>${r.sprintSeconds !== null && r.sprintMeters !== null ? value(r.sprintMeters, ' m') + ' · ' + value(r.sprintSeconds, ' s', 2) : '—'}</dd></div><div><dt>วิธีจับเวลา</dt><dd>${methods[r.timingMethod] || "ไม่ระบุ"}</dd></div><div><dt>จำนวนเที่ยว Sprint</dt><dd>${value(r.reps)}</dd></div></dl>${repDetails(r)}<h3>บันทึกเพิ่มเติม</h3><p class="activity-notes">${esc(r.notes || 'ไม่มีบันทึกเพิ่มเติม')}</p>${r.sets ? `<h3>บันทึกเซต</h3><p class="activity-notes">${esc(r.sets)}</p>` : ''}</section><aside><section class="platform-panel"><h2>อวดผลงาน</h2><p>ทำรูป 9:16 สำหรับลงสตอรี่ รูปนี้ไม่มีแผนที่หรือพิกัด</p><button type="button" class="btn primary" data-story="${esc(r.id)}">สร้างการ์ดลงสตอรี่</button></section>${r.source === 'gps' ? `<section class="platform-panel"><h2>เส้นทาง</h2>${window.P100Fun.svg(window.P100Fun.list().find(v => v.id === r.runId))}<p>เก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p><button type="button" class="btn" data-run-delete="${esc(r.runId)}">ลบการวิ่งนี้</button></section>` : `<section class="platform-panel route-unavailable"><span aria-hidden="true">↗</span><h2>ยังไม่มีข้อมูลเส้นทาง</h2><p>บันทึกนี้ไม่มีข้อมูล GPS สำหรับแสดงแผนที่ เส้นทาง และ Splits</p>${routeDemo()}</section>`}<section class="platform-panel"><span class="eyebrow">ABOUT THIS RECORD</span><h2>ตัวเลขตามข้อมูลจริง</h2><p>เครื่องหมาย — หมายถึงไม่มีข้อมูล ไม่ใช่ศูนย์</p><p>${r.source === 'training' ? 'ค่าตามที่คุณบันทึกเอง เวลา Sprint ใช้ติดตามการฝึกส่วนตัวเท่านั้น' : 'บันทึกนำเข้าเป็นหลักฐานกิจกรรม ไม่ใช่การยืนยันว่าฝึกครบตาม Session'}</p><p>หน้านี้เป็นมุมมองอ่านอย่างเดียว ไม่มีการแก้ไขหรือเผยแพร่กิจกรรม</p></section></aside></div>`;
  }
  window.P100Platform = { records, dashboard, history, detail, view, setFilters };
})();
