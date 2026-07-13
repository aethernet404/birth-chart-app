import { Ephemeris, HOUSE_SYSTEMS, houseOfLongitude } from './ephemeris.js';
import { civilTimeToUtc } from './time.js';
import { initForm, setFormStatus, setSubmitting } from './form.js';

const sunSignEl = document.getElementById('sun-sign');
const moonSignEl = document.getElementById('moon-sign');
const risingSignEl = document.getElementById('rising-sign');
const resultsSection = document.getElementById('results-section');
const placementsBody = document.getElementById('placements-body');
const wheelContainer = document.getElementById('chart-wheel');

const GENERIC_CUSPS = Array.from({ length: 12 }, (_, i) => i * 30);

const ephemerisReady = new Ephemeris().init().catch((err) => {
  setFormStatus(`Failed to load the ephemeris engine: ${err.message}`, true);
  throw err;
});

function formatDegree(planet) {
  return `${planet.degree}°${String(planet.minute).padStart(2, '0')}'`;
}

function renderResults({ planets, houses, houseSystemLabel }) {
  const sun = planets.find((p) => p.key === 'sun');
  const moon = planets.find((p) => p.key === 'moon');

  sunSignEl.textContent = sun.sign;
  moonSignEl.textContent = moon.sign;
  risingSignEl.textContent = houses ? houses.ascendant.sign : 'Unknown';

  placementsBody.innerHTML = '';
  for (const planet of planets) {
    const row = document.createElement('tr');
    const house = houses ? houseOfLongitude(planet.longitude, houses.cusps) : null;
    row.innerHTML = `
      <td>${planet.name}${planet.retrograde ? ' ℞' : ''}</td>
      <td>${planet.sign}</td>
      <td>${formatDegree(planet)}</td>
      <td>${house ?? '—'}</td>
    `;
    placementsBody.appendChild(row);
  }
  if (houses) {
    const mcRow = document.createElement('tr');
    mcRow.innerHTML = `<td>Midheaven (MC)</td><td>${houses.midheaven.sign}</td><td>${formatDegree(houses.midheaven)}</td><td>10</td>`;
    placementsBody.appendChild(mcRow);
  }

  const wheelData = {
    planets: Object.fromEntries(planets.map((p) => [
      p.name,
      [p.longitude],
    ])),
    cusps: houses ? houses.cusps : GENERIC_CUSPS,
  };

  wheelContainer.innerHTML = '';
  const WHEEL_SIZE = 480;
  const chart = new astrochart.Chart('chart-wheel', WHEEL_SIZE, WHEEL_SIZE, {
    COLOR_BACKGROUND: 'transparent',
    POINTS_COLOR: '#eaeaea',
    SIGNS_COLOR: '#eaeaea',
    CIRCLE_COLOR: '#a0a0b0',
    LINE_COLOR: '#a0a0b0',
    SYMBOL_AXIS_FONT_COLOR: '#e94560',
    CUSPS_FONT_COLOR: '#a0a0b0',
  });
  const radix = chart.radix(wheelData);
  if (houses) {
    radix.addPointsOfInterest({
      As: [houses.cusps[0]],
      Ic: [houses.cusps[3]],
      Ds: [houses.cusps[6]],
      Mc: [houses.cusps[9]],
    });
  } else {
    // Without a real birth time there is no real Ascendant/MC/house cusps —
    // hide the axis and cusp rings AstroChart draws by default so the wheel
    // doesn't imply a false Ascendant at 0° Aries.
    wheelContainer.querySelectorAll('[id*="-axis"], [id*="-cusps"]').forEach((el) => {
      el.style.display = 'none';
    });
  }
  radix.aspects();

  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

initForm(async (input) => {
  setSubmitting(true);
  try {
    const eph = await ephemerisReady;

    const utc = civilTimeToUtc(
      input.year, input.month, input.day, input.hour, input.minute, input.location.timeZone,
    );
    const jd = eph.julianDayUT(utc.year, utc.month, utc.day, utc.hourUT);

    const planets = eph.calcPlanets(jd);
    const houses = input.timeUnknown
      ? null
      : eph.calcHouses(jd, input.location.latitude, input.location.longitude, HOUSE_SYSTEMS[input.houseSystem]);

    renderResults({ planets, houses });
    setFormStatus(input.timeUnknown
      ? 'Birth time unknown — Rising sign, houses, and Moon sign precision are approximate.'
      : '');
  } catch (err) {
    console.error(err);
    setFormStatus(`Could not calculate chart: ${err.message}`, true);
  } finally {
    setSubmitting(false);
  }
});
