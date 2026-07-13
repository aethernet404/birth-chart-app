# Birth Chart App

**Client-side astrology & birth chart web app** — interactive natal chart calculator and interpretation tool.

Built as a static PWA with zero backend dependencies. All calculations run client-side in the browser.

## Features (coming soon)

- 🪐 **Natal chart calculation** — planet positions, houses, aspects
- 📍 **Location-aware** — uses birth time and location for accurate house cusps
- 📖 **Interpretation** — planet-in-sign, house, and aspect interpretations
- 📱 **PWA** — installable on mobile, works offline
- 🔒 **Private** — all data stays on-device, nothing sent to a server

## Tech Stack

- Vanilla HTML/CSS/JS (no frameworks)
- Client-side ephemeris calculations via [swisseph](https://github.com/aloistr/swisseph) WASM port
- GitHub Pages for hosting
- Service worker for offline support

## Development

```bash
# Serve locally
python3 -m http.server 8000
```

## License

MIT
