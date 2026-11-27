# Angka Nusantara: Indonesia in figures

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Gajahst/makefun-national-stats/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Gajahst/makefun-national-stats/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

A static national statistics site for Indonesia: an overview of headline figures, seven topic pages (population, economy, jobs, living standards, education, environment, trade), a page for each of 43 indicators with its definition, chart, year table and CSV download, a comparison with Malaysia, the Philippines, Thailand and Viet Nam, a searchable list of all data, and a sources page.

Every figure is a published World Bank World Development Indicators value (database update 2026-11-11) and shows its indicator code and year.

- Plain HTML, CSS and ES modules under `app/`, no build step, no network requests.
- Each page is its own module in `app/views/`, loaded by `import()` when opened; the first load is the shell and router.
- Charts are hand-drawn SVG (`app/charts.js`); figures live in `app/data/`.
- `tools/fetch-wdi.mjs` refreshes `app/data/indonesia.js` and `app/data/neighbours.js` from the World Bank API. The site never runs it.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
