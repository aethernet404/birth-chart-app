// City search over the bundled GeoNames-derived dataset (data/cities.json).
// Each row is [name, countryCode, adminCode, lat, lon, ianaTimezone, population].

let citiesPromise = null;
let regionNames = null;
try {
  regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
} catch {
  regionNames = null;
}

export function loadCities(url = 'data/cities.json') {
  if (!citiesPromise) {
    citiesPromise = fetch(url).then((res) => {
      if (!res.ok) throw new Error(`Failed to load city dataset: ${res.status}`);
      return res.json();
    });
  }
  return citiesPromise;
}

export function countryName(countryCode) {
  if (!regionNames) return countryCode;
  try {
    return regionNames.of(countryCode) || countryCode;
  } catch {
    return countryCode;
  }
}

export function cityLabel(row) {
  const [name, countryCode, adminCode] = row;
  const parts = [name];
  if (adminCode) parts.push(adminCode);
  parts.push(countryName(countryCode));
  return parts.join(', ');
}

export function searchCities(cities, query, limit = 20) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const startsWith = [];
  const includes = [];
  for (const row of cities) {
    const name = row[0].toLowerCase();
    if (name.startsWith(q)) {
      startsWith.push(row);
    } else if (name.includes(q)) {
      includes.push(row);
    }
    if (startsWith.length >= limit * 4) break;
  }

  return startsWith.concat(includes).slice(0, limit);
}

export function cityToLocation(row) {
  const [name, countryCode, adminCode, lat, lon, tz] = row;
  return { name, countryCode, adminCode, latitude: lat, longitude: lon, timeZone: tz };
}
