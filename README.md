# thumbnail1

This repository contains a minimal, dependency-free scraping core suitable for a larger “jobs aggregation” engine:

- Source registry with strategy metadata for 200+ sources: `src/sources/registry.js`
- First-wave source adapters (TSPSC, APPSC, SSC, UPSC, Sarkari Result, FreeJobAlert, IndGovtJobs, Naukri): `src/adapters/*`
- Shared parsing helpers (HTML/text/date/PDF) under `src/utils/*`
- Unit tests with saved fixtures: `test/*`

Run tests:

```bash
npm test
```
