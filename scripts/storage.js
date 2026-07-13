const STORAGE_KEY = 'birthChartApp.savedCharts';

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(charts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(charts));
}

export function listSavedCharts() {
  return readAll().sort((a, b) => b.savedAt - a.savedAt);
}

export function saveChart(label, input) {
  const charts = readAll();
  const entry = { id: crypto.randomUUID(), label, input, savedAt: Date.now() };
  charts.push(entry);
  writeAll(charts);
  return entry;
}

export function deleteChart(id) {
  writeAll(readAll().filter((c) => c.id !== id));
}
