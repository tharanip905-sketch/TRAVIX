# TRAVIX — Convert • Calculate • Navigate

Ultimate Unit Converter (87 categories), Currency Converter (145 world currencies + charts), Calculator (Basic & Scientific), 48 Handy Tools, 20 Finance Calculators, 22 Mathematics Calculators & GPS Navigation for Web & Android.

## Architecture

- `packages/shared` — Shared JavaScript business logic: 87-category unit conversion engine, 145 world currencies + API/cache utilities, expression calculator, 48 tools formulas & datasets, 20 finance calculators, 22 mathematics calculators, 18 themes.
- `apps/web` — React 18 + Vite + Tailwind CSS + Lucide React + Chart.js + jsPDF + IndexedDB/LocalStorage + Geolocation & Interactive Maps.
- `apps/mobile` — React Native + Expo + NativeWind + Expo SQLite + Expo Location + React Native Maps + Expo Sensors (Compass/Level).

## Quick Start

```bash
npm install
npm run test:shared
npm run dev:web
```

For Android (Expo):
```bash
npm run start:mobile
```
