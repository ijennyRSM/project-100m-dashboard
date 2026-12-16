(function () {
  'use strict';

  function summarize(rows) {
    let sessions = 0;
    let minutes = 0;
    let weightedRpe = 0;

    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
        const { status, minutes: duration, rpe } = row;
        if (status !== 'completed' && status !== 'partial') continue;
        if (!Number.isFinite(duration) || duration <= 0) continue;
        if (!Number.isFinite(rpe) || rpe < 1 || rpe > 10) continue;

        sessions++;
        minutes += duration;
        weightedRpe += (rpe - weightedRpe) * (duration / minutes);
      }
    }

    return sessions
      ? { sessions, minutes, weightedRpe }
      : { sessions: 0, minutes: null, weightedRpe: null };
  }

  const api = { summarize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.P100efforttrend = api;
})();
