// Compare page: Indonesia beside Malaysia, the Philippines, Thailand and Viet Nam on any indicator.
import { INDICATORS, TOPICS, COUNTRIES } from '../data/indicators.js';
import { SERIES } from '../data/indonesia.js';
import { NEIGHBOUR_SERIES } from '../data/neighbours.js';
import { points, latest, escapeHtml } from '../format.js';
import { barChart, lineChart, wireCharts, PALETTE } from '../charts.js';

const DEFAULT = 'NY.GDP.PCAP.PP.CD';

function seriesFor(code) {
  const all = { IDN: SERIES[code], ...NEIGHBOUR_SERIES[code] };
  return Object.entries(all).map(([iso, arr], i) => ({ iso, label: COUNTRIES[iso], color: PALETTE[i], points: points(iso, { [iso]: arr }) }));
}

export function render(view, [code]) {
  code = code && INDICATORS[code] ? code : DEFAULT;
  const meta = INDICATORS[code];
  const series = seriesFor(code);
  const rows = series.map((s) => {
    const l = s.points[s.points.length - 1];
    return { label: s.label, value: l?.value ?? null, year: l?.year, highlight: s.iso === 'IDN' };
  }).sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  const rank = rows.findIndex((r) => r.highlight) + 1;
  const idn = latest(code);
  const options = TOPICS.map((t) => `<optgroup label="${t.name}">${Object.keys(INDICATORS)
    .filter((c) => INDICATORS[c].topic === t.id)
    .map((c) => `<option value="${c}"${c === code ? ' selected' : ''}>${escapeHtml(INDICATORS[c].name)}</option>`).join('')}</optgroup>`).join('');

  view.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a> › <span>Compare</span></nav>
  <section class="page-head"><h1>Indonesia and its neighbours</h1>
    <p class="lede">Pick any indicator to rank Indonesia against Malaysia, the Philippines, Thailand and Viet Nam, using the latest year each country has published.</p></section>
  <div class="picker card">
    <label for="cmp-select">Indicator</label>
    <select id="cmp-select">${options}</select>
  </div>
  <div class="grid-charts">
    <article class="card">
      <header class="card-head"><div><h3>${escapeHtml(meta.name)}, latest year</h3><p class="unit">${escapeHtml(meta.unit)}</p></div></header>
      ${barChart(rows, { code })}
      <p class="note">Indonesia ranks <b>${rank} of 5</b> on this measure${idn ? ` (${idn.year})` : ''}, counted from the highest value.</p>
      <p class="src">Source: World Bank WDI, ${code}; year shown beside each figure.</p>
    </article>
    <article class="card">
      <header class="card-head"><div><h3>${escapeHtml(meta.short)} over time</h3><p class="unit">${escapeHtml(meta.unit)}</p></div></header>
      ${lineChart(series, { code, label: `${meta.name}, five countries` })}
      <p class="src">Source: World Bank WDI, ${code}, 2000 onward.</p>
    </article>
  </div>
  <p class="actions"><a class="btn ghost" href="#/indicator/${code}">Open the Indonesia page for this indicator</a></p>`;
  view.querySelector('#cmp-select').addEventListener('change', (ev) => { location.hash = `#/compare/${ev.target.value}`; });
  wireCharts(view);
  return true;
}
