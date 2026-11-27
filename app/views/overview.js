// Overview page: the headline figures, a short account of how the country has changed, and a door to every topic.
import { TOPICS, INDICATORS } from '../data/indicators.js';
import { UPDATED } from '../data/indonesia.js';
import { latest, points, formatValue, sourceLine } from '../format.js';
import { statTile, chartCard, wireCards } from './parts.js';
import { PALETTE } from '../charts.js';

const HEADLINE = ['SP.POP.TOTL', 'NY.GDP.MKTP.CD', 'NY.GDP.MKTP.KD.ZG', 'FP.CPI.TOTL.ZG',
  'SL.UEM.TOTL.ZS', 'SI.POV.NAHC', 'SP.DYN.LE00.IN', 'IT.NET.USER.ZS'];

const GLANCE = ['NY.GDP.PCAP.PP.CD', 'SP.URB.TOTL.IN.ZS', 'SP.POP.65UP.TO.ZS', 'SL.SRV.EMPL.ZS', 'AG.LND.FRST.ZS'];

const TOPIC_LEAD = {
  people: 'SP.URB.TOTL.IN.ZS', economy: 'NY.GDP.PCAP.CD', work: 'SL.SRV.EMPL.ZS', living: 'SH.DYN.MORT',
  education: 'SE.TER.ENRR', environment: 'AG.LND.FRST.ZS', trade: 'NE.EXP.GNFS.ZS',
};

function at(code, year) {
  return points(code).find((p) => p.year === year) ?? null;
}

// "x in 2000, y in 2025" sentences built from the figures themselves.
function changeLine(code, verb) {
  const first = points(code)[0];
  const last = latest(code);
  return `<li><b>${INDICATORS[code].name}</b> ${verb} from ${formatValue(code, first.value)} in ${first.year} to <b>${formatValue(code, last.value)}</b> in ${last.year}. <span class="src">${sourceLine(code)}</span></li>`;
}

export function render(view) {
  const pop = latest('SP.POP.TOTL');
  const covid = at('NY.GDP.MKTP.KD.ZG', 2020);
  view.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">Indonesia · national statistics</p>
      <h1>${(pop.value / 1e6).toFixed(1)} million people, and how they live</h1>
      <p class="src">Population ${pop.year}: ${sourceLine('SP.POP.TOTL', pop.year)}</p>
      <p class="lede">The country's population, economy, jobs, living standards, schools, forests and trade, in charts and tables you can open, compare and download. Every figure names its source and the year it describes.</p>
      <p class="hero-links"><a class="btn" href="#/topic/economy">Explore the economy</a><a class="btn ghost" href="#/compare">Compare with neighbours</a></p>
    </div>
    <div>
      <ul class="glance" aria-label="At a glance">${GLANCE.map((c) => {
        const l = latest(c);
        return `<li><span>${INDICATORS[c].short}<small>${sourceLine(c, l.year)}</small></span><b>${formatValue(c, l.value)}</b></li>`;
      }).join('')}</ul>
      <p class="updated">Figures as published in the World Bank's World Development Indicators, database updated ${UPDATED}.</p>
    </div>
  </section>

  <section aria-labelledby="h-head">
    <h2 id="h-head">Headline figures</h2>
    <div class="tiles">${HEADLINE.map((c, i) => statTile(c, { color: PALETTE[i % 3] })).join('')}</div>
  </section>

  <section class="two-col">
    ${chartCard(['NY.GDP.MKTP.KD.ZG'], { title: 'Economic growth, year by year', zero: true,
      note: `Growth has held near 5% a year for most of the period; the one contraction was ${formatValue('NY.GDP.MKTP.KD.ZG', covid.value)} in 2020.` })}
    <article class="card">
      <h3>Since 2000</h3>
      <ul class="changes">
        ${changeLine('SP.POP.TOTL', 'grew')}
        ${changeLine('NY.GDP.PCAP.CD', 'rose')}
        ${changeLine('SI.POV.NAHC', 'fell')}
        ${changeLine('SH.DYN.MORT', 'fell')}
        ${changeLine('SL.AGR.EMPL.ZS', 'fell')}
      </ul>
    </article>
  </section>

  <section aria-labelledby="h-topics">
    <h2 id="h-topics">Topics</h2>
    <div class="topic-grid">${TOPICS.map((t) => {
      const c = TOPIC_LEAD[t.id];
      const l = latest(c);
      return `<a class="topic-card" href="#/topic/${t.id}">
        <span class="topic-name">${t.name}</span>
        <span class="topic-blurb">${t.blurb}</span>
        <span class="topic-fig"><b>${formatValue(c, l.value)}</b> ${INDICATORS[c].short.toLowerCase()}, ${l.year}</span>
      </a>`;
    }).join('')}</div>
  </section>`;
  wireCards(view);
}
