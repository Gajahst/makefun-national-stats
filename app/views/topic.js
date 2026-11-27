// Topic pages: each topic's headline tiles, its main charts and a list of every indicator it covers.
import { TOPICS, INDICATORS } from '../data/indicators.js';
import { points, latest, formatValue, escapeHtml } from '../format.js';
import { stackedColumns } from '../charts.js';
import { statTile, chartCard, wireCards } from './parts.js';

const LAYOUT = {
  people: {
    tiles: ['SP.POP.TOTL', 'SP.URB.TOTL.IN.ZS', 'SP.DYN.LE00.IN', 'SP.DYN.TFRT.IN'],
    charts: [[['SP.POP.TOTL'], 'Population since 2000'], [['SP.DYN.LE00.IN'], 'Life expectancy at birth'],
      [['SP.URB.TOTL.IN.ZS'], 'Share living in towns and cities'], [['SP.DYN.TFRT.IN'], 'Births per woman']],
    stack: { codes: ['SP.POP.0014.TO.ZS', 'SP.POP.1564.TO.ZS', 'SP.POP.65UP.TO.ZS'], title: 'Age structure' },
  },
  economy: {
    tiles: ['NY.GDP.MKTP.CD', 'NY.GDP.PCAP.CD', 'NY.GDP.MKTP.KD.ZG', 'FP.CPI.TOTL.ZG'],
    charts: [[['NY.GDP.MKTP.CD'], 'GDP in current US dollars'], [['NY.GDP.MKTP.KD.ZG'], 'Real GDP growth', true],
      [['FP.CPI.TOTL.ZG'], 'Consumer price inflation', true], [['NY.GDP.PCAP.CD'], 'GDP per person']],
    stack: { codes: ['NV.AGR.TOTL.ZS', 'NV.IND.TOTL.ZS', 'NV.SRV.TOTL.ZS'], title: 'What the economy produces, share of GDP',
      note: 'Shares do not reach 100%: the rest is net taxes on products, which the World Bank does not assign to a sector.' },
  },
  work: {
    tiles: ['SL.UEM.TOTL.ZS', 'SL.UEM.1524.ZS', 'SL.TLF.CACT.FE.ZS', 'SL.SRV.EMPL.ZS'],
    charts: [[['SL.UEM.TOTL.ZS', 'SL.UEM.1524.ZS'], 'Unemployment, all ages and young people', true],
      [['SL.TLF.CACT.MA.ZS', 'SL.TLF.CACT.FE.ZS'], 'Labour force participation, men and women']],
    stack: { codes: ['SL.AGR.EMPL.ZS', 'SL.IND.EMPL.ZS', 'SL.SRV.EMPL.ZS'], title: 'Where people work, share of jobs' },
  },
  living: {
    tiles: ['SI.POV.NAHC', 'SI.POV.GINI', 'EG.ELC.ACCS.ZS', 'SH.DYN.MORT'],
    charts: [[['SI.POV.NAHC'], 'Share of people below the national poverty line', true], [['SI.POV.GINI'], 'Inequality (Gini index)'],
      [['SH.DYN.MORT'], 'Children dying before age five', true], [['IT.NET.USER.ZS', 'EG.ELC.ACCS.ZS', 'SH.H2O.BASW.ZS'], 'Internet, electricity and drinking water', true]],
  },
  education: {
    tiles: ['SE.SEC.ENRR', 'SE.TER.ENRR', 'SE.ADT.LITR.ZS', 'SE.XPD.TOTL.GD.ZS'],
    charts: [[['SE.SEC.ENRR', 'SE.TER.ENRR'], 'Secondary and tertiary enrolment', true], [['SE.PRM.NENR'], 'Primary enrolment (net)'],
      [['SE.ADT.LITR.ZS'], 'Adult literacy'], [['SE.XPD.TOTL.GD.ZS'], 'Public spending on education', true]],
  },
  environment: {
    tiles: ['AG.LND.FRST.ZS', 'EG.FEC.RNEW.ZS', 'EN.GHG.CO2.PC.CE.AR5'],
    charts: [[['AG.LND.FRST.ZS'], 'Forest area, share of land'], [['EG.FEC.RNEW.ZS'], 'Renewable share of final energy use', true],
      [['EN.GHG.CO2.PC.CE.AR5'], 'CO\u2082 emitted per person', true]],
  },
  trade: {
    tiles: ['NE.EXP.GNFS.ZS', 'NE.IMP.GNFS.ZS', 'BX.KLT.DINV.WD.GD.ZS', 'BX.TRF.PWKR.CD.DT'],
    charts: [[['NE.EXP.GNFS.ZS', 'NE.IMP.GNFS.ZS'], 'Exports and imports, share of GDP', true],
      [['BX.KLT.DINV.WD.GD.ZS'], 'Foreign direct investment, net inflows', true], [['BX.TRF.PWKR.CD.DT'], 'Remittances received', true]],
  },
};

export function navFor([id]) { return `#/topic/${id}`; }

function stackCard({ codes, title, note }) {
  const years = points(codes[0]).map((p) => p.year).filter((y) => y % 5 === 0 || y === latest(codes[0]).year);
  const cols = years.map((y) => ({ year: y, parts: codes.map((c) => points(c).find((p) => p.year === y)?.value ?? null) }));
  const names = codes.map((c) => INDICATORS[c].short);
  const y = latest(codes[0]).year;
  return `<article class="card wide"><header class="card-head"><div><h3>${escapeHtml(title)}</h3><p class="unit">% · every fifth year and ${y}</p></div></header>
    ${stackedColumns(cols, names)}
    ${note ? `<p class="note">${note}</p>` : ''}
    <p class="src">Source: World Bank WDI, ${codes.join(', ')}, 2000–${y}</p></article>`;
}

export function render(view, [id]) {
  const topic = TOPICS.find((t) => t.id === id);
  const layout = LAYOUT[id];
  if (!topic || !layout) return false;
  const codes = Object.keys(INDICATORS).filter((c) => INDICATORS[c].topic === id);
  view.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a> › <span>${topic.name}</span></nav>
  <section class="page-head"><h1>${topic.name}</h1><p class="lede">${topic.blurb}</p></section>
  <div class="tiles">${layout.tiles.map((c) => statTile(c)).join('')}</div>
  <div class="grid-charts">
    ${layout.charts.map(([cs, title, zero]) => chartCard(cs, { title, zero: !!zero })).join('')}
    ${layout.stack ? stackCard(layout.stack) : ''}
  </div>
  <section class="card"><h2>Every ${topic.name.toLowerCase()} indicator</h2>
    <ul class="ind-list">${codes.map((c) => {
      const l = latest(c);
      return `<li><a href="#/indicator/${c}">${escapeHtml(INDICATORS[c].name)}</a><span>${formatValue(c, l?.value)} <small>${l?.year ?? ''}</small></span></li>`;
    }).join('')}</ul></section>`;
  wireCards(view);
  return true;
}
