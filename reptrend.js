(function () {
  'use strict';

  const METHODS = ['manual', 'gps', 'electronic'];

  function validMeters(meters) {
    return Number.isInteger(meters) && meters >= 1 && meters <= 1000;
  }

  // Mirrors repbook.js clean(): returns the seconds of a valid entry, else null.
  function secondsOf(entry) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const { rep, method, seconds, meters } = entry;
    if (!Number.isInteger(rep) || rep < 1 || rep > 100 ||
        !METHODS.includes(method) ||
        typeof seconds !== 'number' || !Number.isFinite(seconds) ||
        seconds <= 0 || seconds > 600 ||
        !validMeters(meters)) {
      return null;
    }
    return { method, seconds, meters };
  }

  function summarize(rows, meters, method) {
    if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
    if (!validMeters(meters)) throw new TypeError('Invalid meters');
    if (!METHODS.includes(method)) throw new TypeError('Invalid timing method');

    let count = 0;
    let sum = 0;
    let best = null;
    let worst = null;
    for (const row of rows) {
      const entry = secondsOf(row);
      if (!entry || entry.meters !== meters || entry.method !== method) continue;
      count += 1;
      sum += entry.seconds;
      if (best === null || entry.seconds < best) best = entry.seconds;
      if (worst === null || entry.seconds > worst) worst = entry.seconds;
    }

    return {
      count,
      best,
      mean: count ? sum / count : null,
      spread: count >= 2 ? worst - best : null
    };
  }

  const api = { summarize };
  if (typeof module === 'object' && module) module.exports = api;
  if (typeof window !== 'undefined' && window) window.P100reptrend = api;
})();
