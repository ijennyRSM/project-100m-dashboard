(function (root) {
  'use strict';

  var WINDOW = 7;

  function validHours(row) {
    if (row === null || typeof row !== 'object') return false;
    if (!Object.prototype.hasOwnProperty.call(row, 'hours')) return false;
    var h = row.hours;
    return typeof h === 'number' && Number.isFinite(h) && h >= 0 && h <= 24;
  }

  // rows: daily sleep observations, already sorted oldest first.
  // Uses only the last 7 rows; rows without valid numeric hours (0..24) are ignored.
  function summarize(rows) {
    if (!Array.isArray(rows)) throw new TypeError('rows must be an array');
    var recent = rows.slice(-WINDOW);
    var days = 0;
    var total = 0;
    for (var i = 0; i < recent.length; i++) {
      if (validHours(recent[i])) {
        days++;
        total += recent[i].hours;
      }
    }
    return { days: days, average: days ? total / days : null };
  }

  // A date can occur more than once after imports. Keep conflicting
  // measurements visible for inspection, but never choose a winner.
  function observations(rows, today) {
    const nights = new Map();
    for (const row of rows) {
      const date = row?.date;
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) continue;
      const time = Date.parse(date+'T00:00:00Z');
      if (!Number.isFinite(time) || new Date(time).toISOString().slice(0,10)!==date) continue;
      if (!Number.isFinite(row.sleep) || row.sleep<=0 || row.sleep>24) continue;
      if (!nights.has(date)) nights.set(date, []);
      nights.get(date).push(row);
    }
    return [...nights].sort(([a],[b])=>b.localeCompare(a)).map(([date,entries])=>{
      const values = [...new Set(entries.map(x=>x.sleep))].sort((a,b)=>a-b);
      // Avoid attributing stages or timing to an arbitrary duplicate.
      const record = values.length>1 ? null : entries.length===1 ? entries[0] : {date,sleep:values[0]};
      return {date,values,record};
    });
  }

  // Dates are local calendar labels. UTC arithmetic avoids DST shifts.
  function calendar(rows, today) {
    const midnight = Date.parse(today + 'T00:00:00Z');
    if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0,10) !== today)
      throw new RangeError('Invalid calendar anchor');
    const days = Array.from({length:14}, (_,i) => ({
      date:new Date(midnight - (13-i)*86400000).toISOString().slice(0,10),
      hours:null
    }));
    const byDate = new Map(days.map(day => [day.date,day]));
    for (const {date,values,record} of observations(rows,today)) {
      const day = byDate.get(date);
      if (!day) continue;
      if (record) day.hours = record.sleep;
      else Object.assign(day,{conflict:true,values});
    }
    const current = days.slice(7), previous = days.slice(0,7);
    return {current, previous, recent:summarize(current), prior:summarize(previous)};
  }

  var api = Object.freeze({ summarize, calendar, observations });

  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (typeof window === 'object' && window) window.P100sleeptrend = api;
  else if (root && typeof root === 'object' && typeof module !== 'object') root.P100sleeptrend = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
