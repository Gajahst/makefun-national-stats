// Number formatting and series helpers shared by every page.
import { SERIES, FIRST_YEAR } from './data/indonesia.js';
import { INDICATORS } from './data/indicators.js';

const intFmt = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

export function formatValue(code, v, { compact = true } = {}) {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  const fmt = INDICATORS[code]?.fmt ?? 'num';
  if (fmt === 'pct') return `${v.toFixed(1)}%`;
  if (fmt === 'int') return compact && v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : intFmt.format(v);
  if (fmt === 'usd') return formatDollars(v, compact);
  return v.toFixed(v >= 100 ? 0 : 1);
}

export function formatDollars(v, compact = true) {
  if (!compact) return `$${intFmt.format(v)}`;
  if (Math.abs(v) >= 1e12) return `$${(v / 1e12).toFixed(2)} trillion`;
  if (Math.abs(v) >= 1e9) return `$${(v / 1e9).toFixed(1)} billion`;
  return `$${intFmt.format(v)}`;
}

// Short axis labels: 1.4T, 250B, 12k.
export function formatAxis(code, v) {
  const fmt = INDICATORS[code]?.fmt ?? 'num';
  const a = Math.abs(v);
  const suffix = fmt === 'pct' ? '%' : '';
  const pre = fmt === 'usd' ? '$' : '';
  if (a >= 1e12) return `${pre}${+(v / 1e12).toFixed(1)}T`;
  if (a >= 1e9) return `${pre}${+(v / 1e9).toFixed(0)}B`;
  if (a >= 1e6) return `${pre}${+(v / 1e6).toFixed(0)}M`;
  if (a >= 1e4) return `${pre}${+(v / 1e3).toFixed(0)}k`;
  return `${pre}${+v.toFixed(a < 10 ? 1 : 0)}${suffix}`;
}

// [{year, value}] for a code, nulls dropped; from optional series object (defaults to Indonesia).
export function points(code, series = SERIES) {
  const arr = series[code] ?? [];
  const out = [];
  arr.forEach((v, i) => { if (v !== null) out.push({ year: FIRST_YEAR + i, value: v }); });
  return out;
}

export function latest(code, series = SERIES) {
  const p = points(code, series);
  return p.length ? p[p.length - 1] : null;
}

// The point ten years before the latest one (or the closest earlier year that has a figure).
export function tenYearsBefore(code) {
  const p = points(code);
  const last = p[p.length - 1];
  if (!last) return null;
  const earlier = p.filter((q) => q.year <= last.year - 10);
  return earlier.length ? earlier[earlier.length - 1] : p[0];
}

export function sourceLine(code, year) {
  return `World Bank WDI, ${code}${year ? `, ${year}` : ''}`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
