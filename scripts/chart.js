import { Ephemeris, HOUSE_SYSTEMS, houseOfLongitude } from './ephemeris.js';
import { civilTimeToUtc } from './time.js';
import { calculateAspects } from './aspects.js';
import {
  sunSignInterpretation, moonSignInterpretation, risingSignInterpretation,
  planetInSignInterpretation, aspectInterpretation, houseInterpretation,
} from './interpretations.js';
import { initForm, setFormStatus, setButtonState, populateForm } from './form.js';
import { listSavedCharts, saveChart, deleteChart } from './storage.js';

const sunSignEl = document.getElementById('sun-sign');
const moonSignEl = document.getElementById('moon-sign');
const risingSignEl = document.getElementById('rising-sign');
const resultsSection = document.getElementById('results-section');
const placementsBody = document.getElementById('placements-body');
const wheelContainer = document.getElementById('chart-wheel');
const interpSun = document.getElementById('interp-sun');
const interpMoon = document.getElementById('interp-moon');
const interpRising = document.getElementById('interp-rising');
const planetInterpList = document.getElementById('planet-interp-list');
const aspectsList = document.getElementById('aspects-list');
const savedChartsList = document.getElementById('saved-charts-list');
const savedChartsCount = document.getElementById('saved-charts-count');
const saveChartBtn = document.getElementById('save-chart-btn');
const saveChartLabelInput = document.getElementById('save-chart-label');
const saveChartStatus = document.getElementById('save-chart-status');

const GENERIC_CUSPS = Array.from({ length: 12 }, (_, i) => i * 30);

let lastInput = null;

setButtonState('loading');
const ephemerisReady = new Ephemeris().init().then((eph) => {
  setButtonState('ready');
  setFormStatus('');
  return eph;
}).catch((err) => {
  setFormStatus(`Failed to load the ephemeris engine: ${err.message}`, true);
  throw err;
});
setFormStatus('Loading ephemeris engine (~13 MB, one-time download — cached for offline use afterward)…');

function formatDegree(planet) {
  return `${planet.degree}°${String(planet.minute).padStart(2, '0')}'`;
}

function renderPlacements(planets, houses) {
  placementsBody.innerHTML = '';
  for (const planet of planets) {
    const row = document.createElement('tr');
    const house = houses ? houseOfLongitude(planet.longitude, houses.cusps) : null;
    row.innerHTML = `
      <td>${planet.name}${planet.retrograde ? ' ℞' : ''}</td>
      <td>${planet.sign}</td>
      <td>${formatDegree(planet)}</td>
      <td${house ? ` title="House ${house}: ${houseInterpretation(house)}"` : ''}>${house ?? '—'}</td>
    `;
    placementsBody.appendChild(row);
  }
  if (houses) {
    const mcRow = document.createElement('tr');
    mcRow.innerHTML = `<td>Midheaven (MC)</td><td>${houses.midheaven.sign}</td><td>${formatDegree(houses.midheaven)}</td><td>10</td>`;
    placementsBody.appendChild(mcRow);
  }
}

function renderPlanetInterpretations(planets) {
  planetInterpList.innerHTML = '';
  for (const planet of planets) {
    if (planet.key === 'sun' || planet.key === 'moon') continue;
    const li = document.createElement('li');
    li.textContent = planetInSignInterpretation(planet.key, planet.sign);
    planetInterpList.appendChild(li);
  }
}

function renderAspects(planets) {
  aspectsList.innerHTML = '';
  const aspects = calculateAspects(planets);
  if (aspects.length === 0) {
    aspectsList.innerHTML = '<li class="aspect-item">No major aspects found within standard orbs.</li>';
    return;
  }
  for (const a of aspects) {
    const li = document.createElement('li');
    li.className = 'aspect-item';
    li.innerHTML = `
      <div class="aspect-headline">
        <strong>${a.planetA}</strong> ${a.aspect.symbol} <strong>${a.planetB}</strong>
        <span class="aspect-meta">${a.aspect.name} · orb ${a.orb.toFixed(1)}°</span>
      </div>
      <p class="aspect-text">${aspectInterpretation(a.keyA, a.keyB, a.aspect)}</p>
    `;
    aspectsList.appendChild(li);
  }
}

function renderChartWheel(planets, houses) {
  const wheelData = {
    planets: Object.fromEntries(planets.map((p) => [p.name, [p.longitude]])),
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
}

function renderResults({ planets, houses }) {
  const sun = planets.find((p) => p.key === 'sun');
  const moon = planets.find((p) => p.key === 'moon');

  sunSignEl.textContent = sun.sign;
  moonSignEl.textContent = moon.sign;
  risingSignEl.textContent = houses ? houses.ascendant.sign : 'Unknown';

  interpSun.textContent = sunSignInterpretation(sun.sign);
  interpMoon.textContent = moonSignInterpretation(moon.sign);
  interpRising.textContent = houses
    ? risingSignInterpretation(houses.ascendant.sign)
    : 'Rising sign interpretation needs an exact birth time.';

  renderPlacements(planets, houses);
  renderPlanetInterpretations(planets);
  renderAspects(planets);
  renderChartWheel(planets, houses);

  saveChartStatus.textContent = '';
  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderSavedCharts() {
  const charts = listSavedCharts();
  savedChartsCount.textContent = String(charts.length);
  savedChartsList.innerHTML = '';
  if (charts.length === 0) {
    savedChartsList.innerHTML = '<li class="saved-chart-empty">No saved charts yet.</li>';
    return;
  }
  for (const entry of charts) {
    const li = document.createElement('li');
    const date = new Date(entry.savedAt).toLocaleDateString();
    li.innerHTML = `
      <span class="saved-chart-label">${entry.label}</span>
      <span class="saved-chart-date">${date}</span>
      <button type="button" class="load-chart-btn">Load</button>
      <button type="button" class="delete-chart-btn">Delete</button>
    `;
    li.querySelector('.load-chart-btn').addEventListener('click', () => {
      populateForm(entry.input);
      computeAndRender(entry.input);
    });
    li.querySelector('.delete-chart-btn').addEventListener('click', () => {
      deleteChart(entry.id);
      renderSavedCharts();
    });
    savedChartsList.appendChild(li);
  }
}

async function computeAndRender(input) {
  setButtonState('submitting');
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

    lastInput = input;
    renderResults({ planets, houses });
    setFormStatus(input.timeUnknown
      ? 'Birth time unknown — Rising sign, houses, and Moon sign precision are approximate.'
      : '');
  } catch (err) {
    console.error(err);
    setFormStatus(`Could not calculate chart: ${err.message}`, true);
  } finally {
    setButtonState('ready');
  }
}

saveChartBtn.addEventListener('click', () => {
  if (!lastInput) return;
  const label = saveChartLabelInput.value.trim() || 'Untitled chart';
  saveChart(label, lastInput);
  saveChartLabelInput.value = '';
  saveChartStatus.textContent = `Saved as “${label}”.`;
  renderSavedCharts();
});

initForm(computeAndRender);
renderSavedCharts();
