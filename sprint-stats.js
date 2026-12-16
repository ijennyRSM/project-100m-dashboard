(function () {
  'use strict';

  function best100(rows, method) {
    let best = null;
    for (const row of rows) {
      const seconds = row?.sprintSeconds;
      if (Number.isFinite(seconds) && seconds > 0 &&
          row.sprintMeters === 100 && row.status === 'completed' &&
          row.timingMethod === method && (best === null || seconds < best)) {
        best = seconds;
      }
    }
    return best;
  }

  function spread(rows, method) {
    let min = Infinity;
    let max = -Infinity;
    let count = 0;
    for (const row of rows) {
      const seconds = row?.sprintSeconds;
      if (Number.isFinite(seconds) && seconds > 0 &&
          row.sprintMeters === 100 && row.status === 'completed' &&
          row.timingMethod === method) {
        min = Math.min(min, seconds);
        max = Math.max(max, seconds);
        count++;
      }
    }
    return count < 2 ? null : max - min;
  }

  const metrics = { best100, spread };
  if (typeof module !== 'undefined' && module.exports) module.exports = metrics;
  if (typeof window !== 'undefined') window.P100metrics = metrics;
})();
