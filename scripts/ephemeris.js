// Thin wrapper around the vendored Swiss Ephemeris WASM build.
// All astronomical calculations (planet positions, houses, ascendant) are
// delegated to the WASM module — nothing here is approximated or hardcoded.
import SwissEph from '../vendor/sweph/src/swisseph.js';

export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

export const HOUSE_SYSTEMS = {
  placidus: 'P',
  koch: 'K',
  equal: 'E',
  wholeSign: 'W',
  campanus: 'C',
  regiomontanus: 'R',
};

const PLANETS = [
  { key: 'sun', name: 'Sun', id: 0 },
  { key: 'moon', name: 'Moon', id: 1 },
  { key: 'mercury', name: 'Mercury', id: 2 },
  { key: 'venus', name: 'Venus', id: 3 },
  { key: 'mars', name: 'Mars', id: 4 },
  { key: 'jupiter', name: 'Jupiter', id: 5 },
  { key: 'saturn', name: 'Saturn', id: 6 },
  { key: 'uranus', name: 'Uranus', id: 7 },
  { key: 'neptune', name: 'Neptune', id: 8 },
  { key: 'pluto', name: 'Pluto', id: 9 },
];

function normalizeDegrees(deg) {
  const d = deg % 360;
  return d < 0 ? d + 360 : d;
}

export function longitudeToSign(longitude) {
  const lon = normalizeDegrees(longitude);
  const signIndex = Math.floor(lon / 30);
  const degreeInSign = lon - signIndex * 30;
  const degree = Math.floor(degreeInSign);
  const minuteFloat = (degreeInSign - degree) * 60;
  const minute = Math.floor(minuteFloat);
  const second = Math.round((minuteFloat - minute) * 60);
  return { sign: ZODIAC_SIGNS[signIndex], signIndex, degree, minute, second, longitude: lon };
}

export function houseOfLongitude(longitude, cusps) {
  const lon = normalizeDegrees(longitude);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const inRange = start <= end ? lon >= start && lon < end : lon >= start || lon < end;
    if (inRange) return i + 1;
  }
  return 12;
}

export class Ephemeris {
  #swe = null;

  async init() {
    this.#swe = new SwissEph();
    await this.#swe.initSwissEph();
    return this;
  }

  julianDayUT(year, month, day, hourUT) {
    return this.#swe.julday(year, month, day, hourUT);
  }

  calcPlanets(julianDayUT) {
    const flags = this.#swe.SEFLG_SWIEPH | this.#swe.SEFLG_SPEED;
    return PLANETS.map((p) => {
      const [lon, lat, distanceAU, speedLon] = this.#swe.calc_ut(julianDayUT, p.id, flags);
      return {
        key: p.key,
        name: p.name,
        longitude: normalizeDegrees(lon),
        latitude: lat,
        distanceAU,
        speedLongitude: speedLon,
        retrograde: speedLon < 0,
        ...longitudeToSign(lon),
      };
    });
  }

  calcHouses(julianDayUT, geoLat, geoLon, houseSystem = HOUSE_SYSTEMS.placidus) {
    const { cusps, ascmc } = this.#swe.houses(julianDayUT, geoLat, geoLon, houseSystem);
    const houseCusps = Array.from({ length: 12 }, (_, i) => normalizeDegrees(cusps[i + 1]));
    const ascendant = normalizeDegrees(ascmc[0]);
    const midheaven = normalizeDegrees(ascmc[1]);
    return {
      cusps: houseCusps,
      ascendant: { longitude: ascendant, ...longitudeToSign(ascendant) },
      midheaven: { longitude: midheaven, ...longitudeToSign(midheaven) },
    };
  }

  close() {
    this.#swe?.close();
    this.#swe = null;
  }
}
