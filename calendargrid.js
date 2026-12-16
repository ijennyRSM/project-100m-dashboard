(function () {
  'use strict';

  function month(key, rows = []) {
    if (typeof key !== 'string' || !/^(?:19\d{2}|20\d{2}|2100)-(?:0[1-9]|1[0-2])$/.test(key)) {
      throw new RangeError('Expected YYYY-MM from 1900-01 through 2100-12');
    }
    if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');

    const counts = new Map();
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      const { date, status } = row;
      if (status === 'completed' || status === 'partial') {
        counts.set(date, (counts.get(date) || 0) + 1);
      }
    }

    const cursor = new Date(key + '-01T00:00:00Z');
    const daysSinceMonday = (cursor.getUTCDay() + 6) % 7;
    cursor.setUTCDate(1 - daysSinceMonday);

    return Array.from({ length: 42 }, () => {
      const date = cursor.toISOString().slice(0, 10);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      return { date, inMonth: date.slice(0, 7) === key, count: counts.get(date) || 0 };
    });
  }

  const api = { month };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.P100calendargrid = api;
})();
