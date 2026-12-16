(function () {
  'use strict';

  function positive(value) {
    return Number.isFinite(value) && value > 0;
  }

  function summary(rows) {
    const totals = { minutes: null, km: null, load: null };
    if (!Array.isArray(rows)) return totals;

    for (const row of rows) {
      if (!row || (row.status !== 'completed' && row.status !== 'partial')) continue;

      const { durationMinutes, distanceKm, rpe } = row;
      if (positive(distanceKm)) {
        totals.km = (totals.km ?? 0) + distanceKm;
      }
      if (positive(durationMinutes)) {
        totals.minutes = (totals.minutes ?? 0) + durationMinutes;
        if (Number.isFinite(rpe) && rpe >= 1 && rpe <= 10) {
          const load = durationMinutes * rpe;
          if (Number.isFinite(load)) totals.load = (totals.load ?? 0) + load;
        }
      }
    }
    return totals;
  }

  const api = { summary };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.P100loadsummary = api;
})();
