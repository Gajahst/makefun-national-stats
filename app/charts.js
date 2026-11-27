// Hand-drawn SVG charts: a line chart (one or more series, with a hover readout), horizontal bars for comparisons,
// stacked columns for shares that add up to 100, and a sparkline for the overview tiles.
import { formatAxis, formatValue, escapeHtml } from './format.js';

const NS = 'http://www.w3.org/2000/svg';
export const PALETTE = ['#0f5c63', '#d9573b', '#e3a72f', '#6a4c93', '#3c8d5a'];

function niceTicks(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0);
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(+t.toFixed(10));
  return ticks;
}

// series: [{label, color, points:[{year,value}]}]
export function lineChart(series, { code, height = 260, zero = false, label = '' } = {}) {
  const W = 640, H = height, L = 56, R = 16, T = 14, B = 28;
  const all = series.flatMap((s) => s.points);
  if (!all.length) return '<p class="empty-note">No published figures for this period.</p>';
  const years = all.map((p) => p.year);
  const x0 = Math.min(...years), x1 = Math.max(...years);
  let vmin = Math.min(...all.map((p) => p.value)), vmax = Math.max(...all.map((p) => p.value));
  if (zero) vmin = Math.min(0, vmin);
  const ticks = niceTicks(vmin, vmax);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const sx = (y) => L + ((y - x0) / Math.max(1, x1 - x0)) * (W - L - R);
  const sy = (v) => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B);
  const grid = ticks.map((t) => `<line x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}" class="grid"/>` +
    `<text x="${L - 8}" y="${sy(t) + 4}" class="tick" text-anchor="end">${formatAxis(code, t)}</text>`).join('');
  const span = x1 - x0;
  const every = span > 16 ? 5 : span > 8 ? 2 : 1;
  const xt = [];
  for (let y = x0; y <= x1; y++) if ((y - x0) % every === 0 || y === x1) xt.push(y);
  const xticks = xt.map((y) => `<text x="${sx(y)}" y="${H - 8}" class="tick" text-anchor="middle">${y}</text>`).join('');
  const lines = series.map((s, i) => {
    const c = s.color ?? PALETTE[i % PALETTE.length];
    const d = s.points.map((p, j) => `${j ? 'L' : 'M'}${sx(p.year).toFixed(1)},${sy(p.value).toFixed(1)}`).join('');
    const last = s.points[s.points.length - 1];
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${i ? 2 : 2.75}" stroke-linejoin="round" stroke-linecap="round"/>` +
      (last ? `<circle cx="${sx(last.year)}" cy="${sy(last.value)}" r="4" fill="${c}"/>` : '');
  }).join('');
  const data = escapeHtml(JSON.stringify({ code, x0, x1, L, R, W, series: series.map((s, i) => ({
    label: s.label, color: s.color ?? PALETTE[i % PALETTE.length], points: s.points })) }));
  const legend = series.length > 1 ? `<ul class="legend">${series.map((s, i) =>
    `<li><span style="background:${s.color ?? PALETTE[i % PALETTE.length]}"></span>${escapeHtml(s.label)}</li>`).join('')}</ul>` : '';
  return `<figure class="chart" data-chart="${data}">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(label)}">${grid}${xticks}${lines}
      <line class="cursor" x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/></svg>
    <div class="readout" hidden></div>${legend}</figure>`;
}

// Hover and touch readout for every line chart inside root.
export function wireCharts(root) {
  root.querySelectorAll('figure.chart[data-chart]').forEach((fig) => {
    const info = JSON.parse(fig.dataset.chart);
    const svg = fig.querySelector('svg');
    const cursor = svg.querySelector('.cursor');
    const out = fig.querySelector('.readout');
    const show = (ev) => {
      const box = svg.getBoundingClientRect();
      const px = ((ev.clientX - box.left) / box.width) * info.W;
      const frac = (px - info.L) / (info.W - info.L - info.R);
      const year = Math.round(info.x0 + Math.min(1, Math.max(0, frac)) * (info.x1 - info.x0));
      const rows = info.series.map((s) => {
        const p = s.points.find((q) => q.year === year);
        return p ? `<span><i style="background:${s.color}"></i>${escapeHtml(s.label)}: <b>${formatValue(info.code, p.value)}</b></span>` : '';
      }).join('');
      const cx = info.L + ((year - info.x0) / Math.max(1, info.x1 - info.x0)) * (info.W - info.L - info.R);
      cursor.setAttribute('x1', cx); cursor.setAttribute('x2', cx); cursor.setAttribute('visibility', 'visible');
      out.innerHTML = `<strong>${year}</strong>${rows || '<span>No figure this year</span>'}`;
      out.hidden = false;
    };
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', () => { cursor.setAttribute('visibility', 'hidden'); out.hidden = true; });
  });
}

// rows: [{label, value, highlight}] drawn as horizontal bars, longest first.
export function barChart(rows, { code } = {}) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value ?? 0))) || 1;
  return `<div class="bars">${rows.map((r) => `
    <div class="bar-row${r.highlight ? ' is-home' : ''}">
      <span class="bar-label">${escapeHtml(r.label)}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${r.value === null ? 0 : (Math.abs(r.value) / max) * 100}%"></span></span>
      <span class="bar-value">${formatValue(code, r.value)}${r.year ? ` <small>${r.year}</small>` : ''}</span>
    </div>`).join('')}</div>`;
}

// columns: [{year, parts:[value...]}], parts in the order of names; each column scaled to 100.
export function stackedColumns(columns, names) {
  const W = 640, H = 230, L = 36, B = 26, T = 8, gap = 6;
  const cw = (W - L) / columns.length - gap;
  const sy = (v) => (v / 100) * (H - T - B);
  const cols = columns.map((c, i) => {
    let y = H - B;
    const x = L + i * (cw + gap);
    const rects = c.parts.map((v, j) => {
      const h = sy(v ?? 0); y -= h;
      return `<rect x="${x}" y="${y}" width="${cw}" height="${h}" fill="${PALETTE[j]}"><title>${c.year} ${escapeHtml(names[j])}: ${v?.toFixed(1)}%</title></rect>`;
    }).join('');
    return rects + `<text x="${x + cw / 2}" y="${H - 8}" class="tick" text-anchor="middle">${c.year}</text>`;
  }).join('');
  const axis = [0, 50, 100].map((t) => `<text x="${L - 6}" y="${H - B - sy(t) + 4}" class="tick" text-anchor="end">${t}%</text>`).join('');
  const legend = `<ul class="legend">${names.map((n, j) => `<li><span style="background:${PALETTE[j]}"></span>${escapeHtml(n)}</li>`).join('')}</ul>`;
  return `<figure class="chart stacked"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(names.join(', '))} by year">${axis}${cols}</svg>${legend}</figure>`;
}

export function sparkline(pts, color = PALETTE[0]) {
  if (pts.length < 2) return '';
  const W = 120, H = 32;
  const vs = pts.map((p) => p.value);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * W).toFixed(1)},${(H - 3 - ((p.value - lo) / (hi - lo || 1)) * (H - 6)).toFixed(1)}`).join('');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2"/></svg>`;
}

export { NS };
