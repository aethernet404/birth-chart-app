// One-time data-generation tool: regenerates ../../data/cities.json
// Not run by GitHub Pages or any deploy step — run manually with `npm install && npm run build`
// whenever the bundled city list needs refreshing.
//
// Source data: GeoNames (https://www.geonames.org/), CC BY 4.0, via the
// `all-the-cities` npm package. Timezone names are resolved offline from
// each city's lat/lon using `geo-tz` (timezone-boundary-builder data).
'use strict';

const fs = require('fs');
const path = require('path');
const cities = require('all-the-cities');
const { find } = require('geo-tz');

const MIN_POPULATION = 5000;
const OUT_PATH = path.join(__dirname, '..', '..', 'data', 'cities.json');

const filtered = cities.filter((c) => (c.population || 0) >= MIN_POPULATION && c.name);

const rows = filtered.map((c) => {
  const [lon, lat] = c.loc.coordinates;
  const zones = find(lat, lon);
  return [
    c.name,
    c.country,
    c.adminCode || '',
    Math.round(lat * 10000) / 10000,
    Math.round(lon * 10000) / 10000,
    zones && zones[0] ? zones[0] : null,
    c.population,
  ];
});

// Largest cities first so truncated/early-exit search results favor well-known places.
rows.sort((a, b) => b[6] - a[6]);

fs.writeFileSync(OUT_PATH, JSON.stringify(rows));

console.log(`Wrote ${rows.length} cities to ${OUT_PATH}`);
console.log('Row format: [name, countryCode, adminCode, lat, lon, ianaTimezone, population]');
