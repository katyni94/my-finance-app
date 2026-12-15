# MIO Finance demo
Static prototype; no Django runtime or external database. All figures fictional, prices manual. Do not enter real financial information. Browser localStorage is device/browser-specific and not a backup. Export JSON is supported; market data, authentication, synchronization, Apple PNG icon and offline cache are not yet implemented.
Run from an HTTP server, e.g. python -m http.server 8000 from demo/. Tests: node --test ledger.test.mjs.
To publish, repository Settings > Pages > Source: GitHub Actions, then run MIO demo Pages workflow on finance-v2. Only demo/ is published. Do not change main or deploy Django yet.

Version 0.2: edit/delete, validated replacement import, moving weighted average cost including buy fees (rounded allocation on partial sales), realized sale result net of sale fees. Not a tax calculation.
