(function () {
  'use strict';

  function path(points) {
    if (!Array.isArray(points) || points.length < 2 || points.length > 10000) return null;

    const route = [];
    let west = 0, east = 0, south = 90, north = -90;
    let offset = 0, previous;
    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      if (!point || typeof point !== 'object' || Array.isArray(point)) return null;
      const { lat, lon } = point;
      if (!Number.isFinite(lat) || Math.abs(lat) > 90 ||
          !Number.isFinite(lon) || Math.abs(lon) > 180) return null;

      // Accumulate the shortest step across each longitude boundary.
      if (i > 0) {
        const delta = lon - previous;
        offset += delta > 180 ? delta - 360 : delta < -180 ? delta + 360 : delta;
      }
      previous = lon;
      route.push([offset, lat]);
      west = Math.min(west, offset);
      east = Math.max(east, offset);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }

    const midLat = (north + south) / 2;
    const cosine = Math.abs(midLat) === 90 ? 0 : Math.cos(midLat * Math.PI / 180);
    const width = (east - west) * cosine;
    const height = north - south;
    if (width === 0 && height === 0) return null;

    // Fit both axes at one scale inside the centered 300 by 160 rectangle.
    const span = Math.max(width, height);
    const scale = Math.min(300 / (width / span), 160 / (height / span));
    return route.map(([lon, lat], i) => {
      const x = 160 + ((lon - west) * cosine / span - width / span / 2) * scale;
      const y = 90 + ((north - lat) / span - height / span / 2) * scale;
      return (i === 0 ? 'M' : 'L') + x.toFixed(6) + ',' + y.toFixed(6);
    }).join(' ');
  }

  const api = { path };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.P100trailplot = api;
})();
