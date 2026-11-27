// Hash router: maps #/... to a page module loaded on demand, keeps the navigation in step, and runs the phone menu.
const ROUTES = [
  { re: /^#?\/?$/, load: () => import('./views/overview.js'), nav: '#/' },
  { re: /^#\/topic\/([a-z]+)$/, load: () => import('./views/topic.js'), nav: (m) => `#/topic/${m[1]}` },
  { re: /^#\/indicator\/([A-Z0-9.]+)$/, load: () => import('./views/indicator.js'), nav: null },
  { re: /^#\/compare(?:\/([A-Z0-9.]+))?$/, load: () => import('./views/compare.js'), nav: '#/compare' },
  { re: /^#\/data$/, load: () => import('./views/explorer.js'), nav: '#/data' },
  { re: /^#\/about$/, load: () => import('./views/about.js'), nav: '#/about' },
];

const view = document.getElementById('view');
const nav = document.getElementById('site-nav');
const toggle = document.getElementById('menu-toggle');

function setActive(href) {
  nav.querySelectorAll('a').forEach((a) => {
    if (a.getAttribute('href') === href) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

async function render() {
  const hash = location.hash || '#/';
  const route = ROUTES.find((r) => r.re.test(hash));
  if (!route) { view.innerHTML = notFound(); setActive(null); return; }
  const match = hash.match(route.re);
  const mod = await route.load();
  const ok = mod.render(view, match.slice(1));
  if (ok === false) { view.innerHTML = notFound(); }
  const navHref = typeof route.nav === 'function' ? route.nav(match) : route.nav ?? mod.navFor?.(match.slice(1));
  setActive(navHref ?? null);
  closeMenu();
  window.scrollTo(0, 0);
}

function notFound() {
  return `<section class="page-head"><h1>Page not found</h1><p>That address does not match a page. <a href="#/">Go to the overview</a>.</p></section>`;
}

function closeMenu() {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', render);
render();
