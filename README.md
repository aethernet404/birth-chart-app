# Birth Chart App

**Client-side astrology & birth chart web app** — interactive natal chart calculator and interpretation tool.

Built as a static PWA with zero backend dependencies. All calculations run client-side in the browser.

## Features

- 🪐 **Natal chart calculation** — Sun, Moon, Rising, and full Mercury–Pluto
  placements, computed via a WASM build of Swiss Ephemeris (arc-second
  precision, no hardcoded approximations)
- 🏠 **Houses** — Placidus, Whole Sign, Equal, Koch, Campanus, or Regiomontanus
- 📍 **Location-aware** — bundled offline city/timezone dataset (~49,000
  cities, pop. 5,000+) resolves lat/lon and historical UTC offset without
  any network calls; manual lat/lon entry is available as a fallback
- 🎡 **Chart wheel** — SVG rendering via [AstroChart](https://github.com/AstroDraw/AstroChart)
- 📖 **Interpretations** — Sun/Moon/Rising readings, a per-planet blurb for
  Mercury–Pluto, and major aspects (conjunction, sextile, square, trine,
  opposition) between all planet pairs, each with a plain-language reading
- 💾 **Save charts** — save computed charts locally (e.g. yourself, family)
  and reload them instantly without re-entering birth data
- 📱 **PWA** — installable on mobile, works fully offline after first load
- 🔒 **Private** — all data and calculations stay on-device, nothing is sent
  to a server

## Tech Stack

- Vanilla HTML/CSS/JS (no frameworks, no bundler, no build step)
- Client-side ephemeris calculations via a vendored WASM build of
  [Swiss Ephemeris](https://www.astro.com/swisseph/) (see `vendor/sweph/`)
- Chart wheel rendering via [AstroChart](https://github.com/AstroDraw/AstroChart)
  (see `vendor/astrochart/`)
- GitHub Pages for hosting
- Service worker for offline support

## Development

```bash
# Serve locally (a real HTTP server is required for ES modules + fetch())
python3 -m http.server 8000
```

Regenerating the bundled city dataset (only needed if you want to change the
population threshold or refresh the source data) is a separate, one-time
step documented in `tools/build-cities-dataset/`.

## License

**AGPL-3.0-or-later** — required because this project incorporates Swiss
Ephemeris under its AGPL licensing path. See [LICENSE](LICENSE) and
[NOTICE.md](NOTICE.md) for full third-party attribution, including
AstroChart (MIT) and the GeoNames-derived city dataset (CC BY 4.0).
