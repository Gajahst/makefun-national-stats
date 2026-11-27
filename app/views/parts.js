// Building blocks the pages share: headline tiles, chart cards with a range switch, data tables and CSV downloads.
import { INDICATORS, TOPICS } from '../data/indicators.js';
import { points, latest, tenYearsBefore, formatValue, sourceLine, escapeHtml } from '../format.js';
import { lineChart, sparkline, wireCharts, PALETTE } from '../charts.js';

export function topicName(id) {
  return TOPICS.find((t) => t.id === id)?.name ?? id;
}

// A headline figure: latest value, the change over about ten years, a sparkline, its source and year.
export function statTile(code, { color = PALETTE[0] } = {}) {
  const meta = INDICATORS[code];
  const now = latest(code);
  const then = tenYearsBefore(code);
  const change = now && then && then.year !== now.year
    ? `${formatValue(code, then.value)} in ${then.year}` : '';
  return `<a class="tile" href="#/indicator/${code}">
    <span class="tile-name">${escapeHtml(meta.short)}</span>
    <span class="tile-value">${formatValue(code, now?.value)}</span>
    <span class="tile-unit">${escapeHtml(meta.unit)} · ${now?.year ?? ''}</span>
    ${sparkline(points(code), color)}
    <span class="tile-change">${change ? `from ${change}` : ''}</span>
    <span class="src">${sourceLine(code, now?.year)}</span>
  </a>`;
}

export function filterRange(pts, range) {
  if (range === 'all' || !pts.length) return pts;
  const last = pts[pts.length - 1].year;
  return pts.filter((p) => p.year > last - 10);
}

// A chart card for one or more codes, with "Since 2000 / Last 10 years" buttons that redraw it.
export function chartCard(codes, { title, note = '', id, zero = false } = {}) {
  const first = INDICATORS[codes[0]];
  const heading = title ?? first.name;
  return `<article class="card chart-card" data-codes="${codes.join(',')}" data-zero="${zero}" id="${id ?? ''}">
    <header class="card-head">
      <div><h3><a href="#/indicator/${codes[0]}">${escapeHtml(heading)}</a></h3>
      <p class="unit">${escapeHtml(first.unit)}</p></div>
      <div class="seg" role="group" aria-label="Time range">
        <button type="button" data-range="all" aria-pressed="true">Since 2000</button>
        <button type="button" data-range="10" aria-pressed="false">Last 10 years</button>
      </div>
    </header>
    <div class="chart-slot">${drawChart(codes, 'all', zero)}</div>
    ${note ? `<p class="note">${note}</p>` : ''}
    <p class="src">Source: ${codes.map((c) => sourceLine(c, latest(c)?.year)).join('; ')}</p>
  </article>`;
}

function drawChart(codes, range, zero) {
  const series = codes.map((c, i) => ({ label: INDICATORS[c].short, color: PALETTE[i], points: filterRange(points(c), range) }));
  return lineChart(series, { code: codes[0], zero, label: series.map((s) => s.label).join(' and ') });
}

// Wire every range switch and chart readout inside root.
export function wireCards(root) {
  root.querySelectorAll('.chart-card').forEach((card) => {
    const codes = card.dataset.codes.split(',');
    const zero = card.dataset.zero === 'true';
    card.querySelectorAll('[data-range]').forEach((btn) => btn.addEventListener('click', () => {
      card.querySelectorAll('[data-range]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      card.querySelector('.chart-slot').innerHTML = drawChart(codes, btn.dataset.range, zero);
      wireCharts(card);
    }));
  });
  wireCharts(root);
}

export function dataTable(code, pts, { newestFirst = true } = {}) {
  const rows = newestFirst ? [...pts].reverse() : pts;
  return `<div class="table-wrap"><table>
    <thead><tr><th scope="col">Year</th><th scope="col">${escapeHtml(INDICATORS[code].short)} (${escapeHtml(INDICATORS[code].unit)})</th><th scope="col">Change on year before</th></tr></thead>
    <tbody>${rows.map((p) => {
      const prev = pts.find((q) => q.year === p.year - 1);
      const d = prev ? p.value - prev.value : null;
      const sign = d === null ? '' : d > 0 ? '+' : '';
      return `<tr><td>${p.year}</td><td>${formatValue(code, p.value, { compact: false })}</td><td>${d === null ? '–' : sign + formatValue(code, d, { compact: false })}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}

// CSV of one or more codes, one row per code and year, offered as a file download.
export function downloadCsv(codes, filename) {
  const lines = ['indicator_code,indicator,unit,year,value,source'];
  for (const c of codes) {
    for (const p of points(c)) {
      lines.push([c, `"${INDICATORS[c].name}"`, `"${INDICATORS[c].unit}"`, p.year, p.value, '"World Bank WDI"'].join(','));
    }
  }
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
