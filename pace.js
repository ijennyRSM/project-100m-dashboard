function pace(minutes, km) {
  if (!Number.isFinite(minutes) || minutes <= 0 ||
      !Number.isFinite(km) || km <= 0) {
    return null;
  }
  return (minutes / km) * 60;
}

function label(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return '—';
  }
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ':' + String(s).padStart(2, '0');
}

const P100pace = { pace, label };
if (typeof module !== 'undefined') module.exports = P100pace;
if (typeof window !== 'undefined') window.P100pace = P100pace;
