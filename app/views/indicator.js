// One indicator: its definition, the full series as a chart (optionally beside the neighbours), a year table and a CSV.
import { INDICATORS, COUNTRIES } from '../data/indicators.js';
import { points, latest, tenYearsBefore, formatValue, sourceLine, escapeHtml } from '../format.js';
import { lineChart, wireCharts, PALETTE } from '../charts.js';
import { dataTable, downloadCsv, filterRange, topicName } from './parts.js';

export function navFor([code]) { return INDICATORS[code] ? `#/topic/${INDICATORS[code].topic}` : null; }

export function render(view, [code]) {
  const meta = INDICATORS[code];
  if (!meta) return false;
  const pts = points(code);
  const now = latest(code);
  const then = tenYearsBefore(code);
  const siblings = Object.keys(INDICATORS).filter((c) => INDICATORS[c].topic === meta.topic);
  const i = siblings.indexOf(code);
  const prev = siblings[(i - 1 + siblings.length) % siblings.length];
  const next = siblings[(i + 1) % siblings.length];
  const state = { range: 'all', neighbours: false, nbr: null };

  view.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a> › <a href="#/topic/${meta.topic}">${topicName(meta.topic)}</a> › <span>${escapeHtml(meta.short)}</span></nav>
  <section class="page-head indicator-head">
    <div><h1>${escapeHtml(meta.name)}</h1><p class="lede">${escapeHtml(meta.def)}</p></div>
    <div class="big-fig"><b>${formatValue(code, now.value)}</b><span>${escapeHtml(meta.unit)}, ${now.year}</span>
      ${then && then.year !== now.year ? `<span class="muted">${formatValue(code, then.value)} in ${then.year}</span>` : ''}
      <span class="src">${sourceLine(code, now.year)}</span></div>
  </section>
  <article class="card">
    <header class="card-head controls">
      <div class="seg" role="group" aria-label="Time range">
        <button type="button" data-range="all" aria-pressed="true">Since 2000</button>
        <button type="button" data-range="10" aria-pressed="false">Last 10 years</button>
      </div>
      <label class="check"><input type="checkbox" id="nbr-toggle"> Show Malaysia, Philippines, Thailand and Viet Nam</label>
    </header>
    <div class="chart-slot"></div>
    <p class="src">Source: ${sourceLine(code)}, ${pts[0].year}–${now.year}. ${pts.length} years with a published figure.</p>
  </article>
  <div class="actions">
    <button type="button" class="btn" id="csv">Download CSV</button>
    <a class="btn ghost" href="#/compare/${code}">Rank against neighbours</a>
    <a class="btn ghost" href="#/indicator/${prev}">‹ ${escapeHtml(INDICATORS[prev].short)}</a>
    <a class="btn ghost" href="#/indicator/${next}">${escapeHtml(INDICATORS[next].short)} ›</a>
  </div>
  <section class="card"><h2>Every year</h2>${dataTable(code, pts)}</section>`;

  const slot = view.querySelector('.chart-slot');
  const draw = () => {
    const series = [{ label: 'Indonesia', color: PALETTE[0], points: filterRange(pts, state.range) }];
    if (state.neighbours && state.nbr) {
      Object.entries(state.nbr[code] ?? {}).forEach(([iso, arr], j) => {
        const p = points(iso, { [iso]: arr });
        series.push({ label: COUNTRIES[iso], color: PALETTE[j + 1], points: filterRange(p, state.range) });
      });
    }
    slot.innerHTML = lineChart(series, { code, height: 300, zero: meta.fmt === 'pct' && pts.some((p) => p.value < 0), label: meta.name });
    wireCharts(slot);
  };
  view.querySelectorAll('[data-range]').forEach((btn) => btn.addEventListener('click', () => {
    state.range = btn.dataset.range;
    view.querySelectorAll('[data-range]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    draw();
  }));
  view.querySelector('#nbr-toggle').addEventListener('change', async (ev) => {
    state.neighbours = ev.target.checked;
    if (state.neighbours && !state.nbr) state.nbr = (await import('../data/neighbours.js')).NEIGHBOUR_SERIES;
    draw();
  });
  view.querySelector('#csv').addEventListener('click', () => downloadCsv([code], `indonesia-${code}.csv`));
  draw();
  return true;
}
