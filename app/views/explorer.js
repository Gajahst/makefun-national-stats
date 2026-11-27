// All data: search and filter every indicator, see its latest figure, and download one or all as CSV.
import { INDICATORS, TOPICS } from '../data/indicators.js';
import { latest, points, formatValue, escapeHtml } from '../format.js';
import { sparkline } from '../charts.js';
import { downloadCsv } from './parts.js';

const state = { q: '', topic: 'all' };

function matches(code) {
  const m = INDICATORS[code];
  if (state.topic !== 'all' && m.topic !== state.topic) return false;
  if (!state.q) return true;
  const hay = `${m.name} ${m.short} ${m.def} ${code}`.toLowerCase();
  return state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

function rowsHtml() {
  const codes = Object.keys(INDICATORS).filter(matches);
  if (!codes.length) return `<tr><td colspan="5" class="empty-note">No indicator matches “${escapeHtml(state.q)}”. Try a shorter word, such as “jobs” or “GDP”.</td></tr>`;
  return codes.map((c) => {
    const l = latest(c);
    const p = points(c);
    return `<tr>
      <td><a href="#/indicator/${c}">${escapeHtml(INDICATORS[c].name)}</a><small class="code">${c}</small></td>
      <td>${TOPICS.find((t) => t.id === INDICATORS[c].topic).name}</td>
      <td class="num">${formatValue(c, l.value)}<small>${escapeHtml(INDICATORS[c].unit)}</small></td>
      <td>${p[0].year}–${l.year}</td>
      <td>${sparkline(p)}</td></tr>`;
  }).join('');
}

export function render(view) {
  view.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a> › <span>All data</span></nav>
  <section class="page-head"><h1>All data</h1>
    <p class="lede">${Object.keys(INDICATORS).length} indicators for Indonesia, each with its latest figure, the years covered and a file you can download.</p></section>
  <div class="card filters">
    <label class="field"><span>Search</span><input type="search" id="q" placeholder="e.g. poverty, GDP, school" value="${escapeHtml(state.q)}"></label>
    <label class="field"><span>Topic</span><select id="topic"><option value="all">All topics</option>
      ${TOPICS.map((t) => `<option value="${t.id}"${t.id === state.topic ? ' selected' : ''}>${t.name}</option>`).join('')}</select></label>
    <button type="button" class="btn" id="csv-shown">Download shown as CSV</button>
    <p class="count" id="count" aria-live="polite"></p>
  </div>
  <div class="table-wrap card"><table class="explorer">
    <thead><tr><th scope="col">Indicator</th><th scope="col">Topic</th><th scope="col">Latest</th><th scope="col">Years</th><th scope="col">Trend</th></tr></thead>
    <tbody id="rows"></tbody></table></div>`;
  const body = view.querySelector('#rows');
  const count = view.querySelector('#count');
  const refresh = () => {
    body.innerHTML = rowsHtml();
    const n = Object.keys(INDICATORS).filter(matches).length;
    count.textContent = `${n} of ${Object.keys(INDICATORS).length} indicators shown`;
  };
  view.querySelector('#q').addEventListener('input', (ev) => { state.q = ev.target.value.trim(); refresh(); });
  view.querySelector('#topic').addEventListener('change', (ev) => { state.topic = ev.target.value; refresh(); });
  view.querySelector('#csv-shown').addEventListener('click', () => {
    const codes = Object.keys(INDICATORS).filter(matches);
    if (codes.length) downloadCsv(codes, state.topic === 'all' ? 'indonesia-indicators.csv' : `indonesia-${state.topic}.csv`);
  });
  refresh();
}
