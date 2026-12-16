(function () {
  'use strict';

  function clean(entry) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new TypeError('Expected a rep entry');
    }

    const { rep, method, seconds, meters } = entry;
    if (!Number.isInteger(rep) || rep < 1 || rep > 100 ||
        !['manual', 'gps', 'electronic'].includes(method) ||
        !Number.isFinite(seconds) || seconds <= 0 || seconds > 600 ||
        !Number.isInteger(meters) || meters < 1 || meters > 1000) {
      throw new TypeError('Invalid rep entry');
    }
    return { rep, method, seconds, meters };
  }

  function record(rows, entry) {
    if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');

    const byRep = new Map();
    for (const row of rows) {
      const prior = clean(row);
      if (byRep.has(prior.rep)) throw new TypeError('Duplicate prior rep');
      byRep.set(prior.rep, prior);
    }

    const next = clean(entry);
    byRep.set(next.rep, next);
    return Array.from(byRep.values()).sort((a, b) => a.rep - b.rep);
  }

  // Reject a malformed session as a unit. Never silently replace duplicate reps.
  function validated(rows) {
    if (!Array.isArray(rows) || rows.length > 100) return [];
    try {
      const items = rows.map(clean).sort((a,b) => a.rep-b.rep);
      return new Set(items.map(item => item.rep)).size === items.length ? items : [];
    } catch { return []; }
  }
  const api = { record, validated };
  if (typeof module === 'object' && module) module.exports = api;
  if (typeof window !== 'undefined' && window) window.P100repbook = api;
})();
