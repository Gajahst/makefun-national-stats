// Fetches the World Bank World Development Indicators this site shows and writes them as two plain ES modules:
// app/data/indonesia.js (every series for Indonesia, 2000 onward) and app/data/neighbours.js (the same series for
// four neighbours, used by the comparison page). Run it by hand to refresh the figures: node tools/fetch-wdi.mjs
// The site itself never fetches anything; it only imports these files.
import { writeFileSync, mkdirSync } from 'node:fs';

const FIRST_YEAR = 2000;
const LAST_YEAR = 2025;
const CODES = [
  'SP.POP.TOTL', 'SP.POP.GROW', 'SP.URB.TOTL.IN.ZS', 'SP.DYN.LE00.IN', 'SP.DYN.TFRT.IN',
  'SP.POP.0014.TO.ZS', 'SP.POP.1564.TO.ZS', 'SP.POP.65UP.TO.ZS',
  'NY.GDP.MKTP.CD', 'NY.GDP.MKTP.KD.ZG', 'NY.GDP.PCAP.CD', 'NY.GDP.PCAP.PP.CD', 'FP.CPI.TOTL.ZG',
  'NV.AGR.TOTL.ZS', 'NV.IND.TOTL.ZS', 'NV.SRV.TOTL.ZS',
  'SL.UEM.TOTL.ZS', 'SL.UEM.1524.ZS', 'SL.TLF.CACT.MA.ZS', 'SL.TLF.CACT.FE.ZS',
  'SL.AGR.EMPL.ZS', 'SL.IND.EMPL.ZS', 'SL.SRV.EMPL.ZS',
  'SI.POV.NAHC', 'SI.POV.GINI', 'EG.ELC.ACCS.ZS', 'IT.NET.USER.ZS', 'SH.H2O.BASW.ZS',
  'SH.DYN.MORT', 'SH.STA.MMRT', 'SH.XPD.CHEX.GD.ZS',
  'SE.PRM.NENR', 'SE.SEC.ENRR', 'SE.TER.ENRR', 'SE.ADT.LITR.ZS', 'SE.XPD.TOTL.GD.ZS',
  'AG.LND.FRST.ZS', 'EG.FEC.RNEW.ZS', 'EN.GHG.CO2.PC.CE.AR5',
  'NE.EXP.GNFS.ZS', 'NE.IMP.GNFS.ZS', 'BX.KLT.DINV.WD.GD.ZS', 'BX.TRF.PWKR.CD.DT',
];
const NEIGHBOURS = ['MYS', 'PHL', 'THA', 'VNM'];

async function fetchSeries(countries, code) {
  const url = `https://api.worldbank.org/v2/country/${countries.join(';')}/indicator/${code}` +
    `?format=json&date=${FIRST_YEAR}:${LAST_YEAR}&per_page=1000`;
  const res = await fetch(url);
  const body = await res.json();
  const rows = Array.isArray(body) && Array.isArray(body[1]) ? body[1] : [];
  const byCountry = {};
  for (const row of rows) {
    const iso = row.countryiso3code;
    byCountry[iso] ??= {};
    if (row.value !== null) byCountry[iso][row.date] = row.value;
  }
  return { updated: body?.[0]?.lastupdated ?? null, byCountry };
}

// One compact array per series: index 0 is FIRST_YEAR, null where the World Bank has no figure.
function toArray(points) {
  const out = [];
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
    const v = points?.[y];
    out.push(v === undefined ? null : Number(v.toPrecision(5)));
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

const idn = {};
const nbr = {};
let updated = null;
const missing = [];
for (const code of CODES) {
  const { updated: u, byCountry } = await fetchSeries(['IDN', ...NEIGHBOURS], code);
  updated = u ?? updated;
  const arr = toArray(byCountry.IDN);
  if (!arr.some((v) => v !== null)) missing.push(code);
  idn[code] = arr;
  nbr[code] = Object.fromEntries(NEIGHBOURS.map((c) => [c, toArray(byCountry[c])]));
}

const head = (what) => `// ${what}\n// Source: World Bank, World Development Indicators (api.worldbank.org), database updated ${updated}.\n` +
  `// Each array starts at ${FIRST_YEAR}; null marks a year with no published figure.\n`;
let a = head('Indonesia: every series the site shows, by indicator code.');
a += `export const FIRST_YEAR = ${FIRST_YEAR};\nexport const UPDATED = '${updated}';\nexport const SERIES = {\n`;
for (const code of CODES) a += `  '${code}': ${JSON.stringify(idn[code])},\n`;
a += '};\n';
let b = head('Malaysia, Philippines, Thailand and Viet Nam: the same series, for the comparison page.');
b += 'export const NEIGHBOUR_SERIES = {\n';
for (const code of CODES) b += `  '${code}': ${JSON.stringify(nbr[code])},\n`;
b += '};\n';
mkdirSync('app/data', { recursive: true });
writeFileSync('app/data/indonesia.js', a);
writeFileSync('app/data/neighbours.js', b);
console.log(`updated ${updated}; ${CODES.length} series; empty for Indonesia: ${missing.join(', ') || 'none'}`);
