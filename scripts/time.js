// Converts a birth date/time entered in local civil time for a given IANA
// timezone into the UTC calendar date + decimal hour that the ephemeris
// engine needs. Historical DST/offset rules come from the browser's own
// Intl/ICU timezone database, so pre-1970 offsets and now-obsolete DST
// rules resolve the same way they would have applied at the time.

const PARTS_FORMAT_CACHE = new Map();

function getFormatter(timeZone) {
  let dtf = PARTS_FORMAT_CACHE.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    PARTS_FORMAT_CACHE.set(timeZone, dtf);
  }
  return dtf;
}

function wallTimeAsUtcMs(instantMs, timeZone) {
  const parts = getFormatter(timeZone).formatToParts(new Date(instantMs));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
}

/**
 * @returns {{ year:number, month:number, day:number, hourUT:number, utcOffsetMinutes:number }}
 */
export function civilTimeToUtc(year, month, day, hour, minute, timeZone) {
  let guessMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  // Two passes converge correctly except inside the ~1hr DST transition window.
  for (let i = 0; i < 2; i++) {
    const displayedMs = wallTimeAsUtcMs(guessMs, timeZone);
    const offsetMs = displayedMs - guessMs;
    guessMs = Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMs;
  }

  const utcOffsetMinutes = (Date.UTC(year, month - 1, day, hour, minute, 0) - guessMs) / 60000;
  const utcDate = new Date(guessMs);

  return {
    year: utcDate.getUTCFullYear(),
    month: utcDate.getUTCMonth() + 1,
    day: utcDate.getUTCDate(),
    hourUT: utcDate.getUTCHours() + utcDate.getUTCMinutes() / 60 + utcDate.getUTCSeconds() / 3600,
    utcOffsetMinutes,
  };
}

export function listSupportedTimeZones() {
  if (typeof Intl.supportedValuesOf === 'function') {
    return Intl.supportedValuesOf('timeZone');
  }
  return [];
}
