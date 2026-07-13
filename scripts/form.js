import { loadCities, searchCities, cityLabel, cityToLocation } from './geocode.js';
import { listSupportedTimeZones } from './time.js';

const dateInput = document.getElementById('birth-date');
const timeInput = document.getElementById('birth-time');
const timeUnknownCheckbox = document.getElementById('time-unknown');
const cityInput = document.getElementById('birth-city');
const suggestionsList = document.getElementById('city-suggestions');
const manualLat = document.getElementById('manual-lat');
const manualLon = document.getElementById('manual-lon');
const manualTz = document.getElementById('manual-tz');
const houseSystemSelect = document.getElementById('house-system');
const form = document.getElementById('birth-form');
const statusEl = document.getElementById('form-status');
const submitBtn = document.getElementById('calculate-btn');

let selectedLocation = null;
let debounceHandle = null;

for (const tz of listSupportedTimeZones()) {
  const option = document.createElement('option');
  option.value = tz;
  option.textContent = tz;
  manualTz.appendChild(option);
}
const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (browserTz) manualTz.value = browserTz;

timeUnknownCheckbox.addEventListener('change', () => {
  timeInput.disabled = timeUnknownCheckbox.checked;
  timeInput.required = !timeUnknownCheckbox.checked;
});

cityInput.addEventListener('input', () => {
  selectedLocation = null;
  const query = cityInput.value;
  clearTimeout(debounceHandle);
  if (query.trim().length < 2) {
    hideSuggestions();
    return;
  }
  debounceHandle = setTimeout(async () => {
    const cities = await loadCities();
    const matches = searchCities(cities, query);
    renderSuggestions(matches);
  }, 150);
});

cityInput.addEventListener('blur', () => {
  setTimeout(hideSuggestions, 150);
});

function renderSuggestions(matches) {
  suggestionsList.innerHTML = '';
  if (matches.length === 0) {
    hideSuggestions();
    return;
  }
  for (const row of matches) {
    const li = document.createElement('li');
    li.textContent = cityLabel(row);
    li.tabIndex = 0;
    const choose = () => {
      selectedLocation = cityToLocation(row);
      cityInput.value = cityLabel(row);
      hideSuggestions();
    };
    li.addEventListener('mousedown', (e) => e.preventDefault());
    li.addEventListener('click', choose);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') choose();
    });
    suggestionsList.appendChild(li);
  }
  suggestionsList.hidden = false;
}

function hideSuggestions() {
  suggestionsList.hidden = true;
}

export function setFormStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('form-status-error', isError);
}

export function setSubmitting(isSubmitting) {
  submitBtn.disabled = isSubmitting;
  submitBtn.textContent = isSubmitting ? 'Calculating…' : 'Calculate Chart';
}

function resolveLocation() {
  if (selectedLocation) return selectedLocation;
  const lat = parseFloat(manualLat.value);
  const lon = parseFloat(manualLon.value);
  if (Number.isFinite(lat) && Number.isFinite(lon) && manualTz.value) {
    return { name: 'Custom location', latitude: lat, longitude: lon, timeZone: manualTz.value };
  }
  return null;
}

export function initForm(onSubmit) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setFormStatus('');

    if (!dateInput.value) {
      setFormStatus('Please enter a birth date.', true);
      return;
    }
    const timeUnknown = timeUnknownCheckbox.checked;
    if (!timeUnknown && !timeInput.value) {
      setFormStatus('Please enter a birth time, or check "time unknown".', true);
      return;
    }
    const location = resolveLocation();
    if (!location) {
      setFormStatus('Please select a birth location from the list, or enter coordinates manually.', true);
      return;
    }

    const [year, month, day] = dateInput.value.split('-').map(Number);
    const [hour, minute] = timeUnknown ? [12, 0] : timeInput.value.split(':').map(Number);

    await onSubmit({
      year,
      month,
      day,
      hour,
      minute,
      timeUnknown,
      location,
      houseSystem: houseSystemSelect.value,
    });
  });
}
