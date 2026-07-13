# Third-Party Notices

This project is licensed under the **GNU Affero General Public License v3.0**
(see [LICENSE](LICENSE)), as required by the Swiss Ephemeris component it
incorporates. The full source of this application — including any
modifications — is always available in this public repository.

## Swiss Ephemeris

`vendor/sweph/` bundles a WebAssembly build of the [Swiss Ephemeris](https://www.astro.com/swisseph/),
© Astrodienst AG, Switzerland. Swiss Ephemeris is dual-licensed by Astrodienst
under the GNU Affero General Public License (for open-source use) or a
commercial license (for closed-source use). This project uses the AGPL path,
which is why this whole repository is AGPL-3.0-or-later.

- Swiss Ephemeris homepage: https://www.astro.com/swisseph/
- WebAssembly build vendored from [`swisseph-wasm`](https://github.com/prolaxu/swisseph-wasm) by prolaxu
- Bundled ephemeris data files (`sepl_18.se1`, `semo_18.se1`, `seas_18.se1`) cover
  roughly the years 1800–2400 and are themselves distributed by Astrodienst
  under the same AGPL/commercial dual license.

## AstroChart

`vendor/astrochart/` bundles the SVG chart-wheel rendering library
[AstroChart](https://github.com/AstroDraw/AstroChart) by AstroDraw, licensed
under the MIT License (see `vendor/astrochart/LICENSE`). AstroChart performs
rendering only; it does not calculate planetary positions.

## City & timezone dataset

`data/cities.json` is derived from [GeoNames](https://www.geonames.org/) data
(© GeoNames, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)),
via the [`all-the-cities`](https://github.com/UpEndTechnologies/all-the-cities)
npm package (MIT). Per-city IANA timezone names were computed offline at
build time using [`geo-tz`](https://github.com/evansiroky/node-geo-tz)
(MIT), which is itself derived from the
[timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder)
project. See `tools/build-cities-dataset/` for the regeneration script.

Attribution: **GeoNames.org**, data licensed under CC BY 4.0.

## Historical timezone offsets

Conversion of local birth time to UTC uses the browser's built-in `Intl`
API, which relies on the platform's IANA time zone database (tzdata) —
no separate historical-offset dataset is bundled.

## Commercial use

The Swiss Ephemeris AGPL license permits commercial use of this software —
including charging for access, subscriptions, or premium features — as long
as the complete source code (this repository, including any modifications)
remains publicly available under AGPL-3.0 or a compatible license. It does
not permit relicensing this project as closed-source. See
https://www.astro.com/swisseph/swephinfo_e.htm for Astrodienst's commercial
licensing option if closed-source use is ever needed instead.
