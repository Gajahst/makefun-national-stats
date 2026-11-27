// Sources and methods: where every figure comes from and how to read it.
import { UPDATED } from '../data/indonesia.js';
import { INDICATORS } from '../data/indicators.js';

export function render(view) {
  const codes = Object.keys(INDICATORS);
  view.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a> › <span>Sources</span></nav>
  <section class="page-head"><h1>Sources and methods</h1>
    <p class="lede">Where the figures come from, how often they change and what to keep in mind when you use them.</p></section>
  <div class="prose card">
    <h2>One source, many original publishers</h2>
    <p>Every figure on this site is taken from the World Bank's <b>World Development Indicators</b> (WDI), database update of ${UPDATED}. The WDI gathers each series from the body that measures it: Statistics Indonesia (BPS) for national accounts, prices and poverty, the International Labour Organization for jobs, UN agencies for population, health and schools, and the FAO and IEA for forests and energy.</p>
    <h2>How each figure is labelled</h2>
    <p>Under every figure you will find its WDI indicator code and the year it describes, for example <code>SP.POP.TOTL, 2025</code>. Search the code on the World Bank's data site to read the full definition and the original publisher.</p>
    <h2>Things to keep in mind</h2>
    <ul>
      <li><b>Latest years differ.</b> Some series are published within months, others years later. Each chart stops at the last year with a published figure; gaps are left empty, never filled in.</li>
      <li><b>Modelled estimates.</b> Unemployment, labour force participation and jobs by sector are ILO modelled estimates, which can differ from the rates BPS publishes from its own August labour force survey (Sakernas).</li>
      <li><b>Poverty</b> uses Indonesia's national poverty line from the March round of BPS's household survey (Susenas); it is not comparable with the World Bank's international lines.</li>
      <li><b>Dollar figures</b> are in current US dollars at the official exchange rate, so they move with the rupiah as well as with output.</li>
      <li><b>Revisions.</b> Agencies revise past years; a later WDI update may change figures shown here.</li>
    </ul>
    <h2>The ${codes.length} indicators</h2>
    <p class="code-list">${codes.map((c) => `<a href="#/indicator/${c}">${c}</a>`).join(' ')}</p>
    <h2>About this site</h2>
    <p>Angka Nusantara is an independent site that presents published statistics on Indonesia. It is not run by Statistics Indonesia or the World Bank. It loads everything from its own files and works offline once opened.</p>
  </div>`;
}
