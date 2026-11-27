// Starts the deal finder: joins each deal to its latest price check, works out its verdict, and renders the page for
// the current hash route. Filter changes update the address in place and re-render only the facets and results, so
// the search box keeps its focus while typing.
//
// window.__shotReady is false while a page renders and true once it is on screen (used by the screenshot tool).

import { checks } from './data/checks.js';
import { deals as allDeals } from './data/deals.js';
import { listHash, parseRoute } from './lib/route.js';
import { assess } from './lib/verdict.js';
import { dealPage, notFound } from './views/detail.js';
import { facets } from './views/facets.js';
import { listPage, results } from './views/list.js';

// Only deals whose price was confirmed on the store page are shown.
const deals = allDeals.filter((d) => checks[d.id]).map((d) => ({ ...d, check: checks[d.id] }));
for (const d of deals) d.verdict = assess(d, deals);

const app = document.getElementById('app');
let filters = null;

function readForm(form) {
  const data = new FormData(form);
  return {
    q: String(data.get('q') || '').trim(),
    category: String(data.get('category') || ''),
    stores: data.getAll('stores').map(String),
    minOff: Number(data.get('minOff')) || 0,
    verdicts: data.getAll('verdicts').map(String),
    sort: String(data.get('sort') || 'best'),
  };
}

function refresh() {
  history.replaceState(null, '', listHash(filters));
  document.getElementById('facets').innerHTML = facets(deals, filters);
  document.getElementById('results').innerHTML = results(deals, filters);
}

function clearFilter(field, value) {
  if (field === 'q') filters.q = '';
  else if (field === 'category') filters.category = '';
  else if (field === 'minOff') filters.minOff = 0;
  else filters[field] = filters[field].filter((v) => v !== value);
  if (field === 'q') document.querySelector('#filters [name="q"]').value = '';
  refresh();
}

// One set of listeners on #app for the list page's controls. The sort menu sits in the results toolbar but belongs
// to the filter form (form="filters"), so the form is found through the control rather than by bubbling.
app.addEventListener('input', (event) => {
  const form = event.target.form;
  if (filters && form?.id === 'filters') {
    filters = readForm(form);
    refresh();
  }
});
app.addEventListener('submit', (event) => event.preventDefault());
app.addEventListener('click', (event) => {
  if (!filters) return;
  const chip = event.target.closest('[data-clear]');
  if (chip) clearFilter(chip.dataset.clear, chip.dataset.value);
  if (event.target.closest('#filters-toggle')) document.getElementById('sidebar').classList.toggle('open');
});

function render() {
  window.__shotReady = false;
  const route = parseRoute(location.hash);
  if (route.view === 'deal') {
    const deal = deals.find((d) => d.id === route.id);
    document.title = deal ? `${deal.product}: ${deal.store} | Deal Check UK` : 'Deal not found | Deal Check UK';
    app.innerHTML = deal ? dealPage(deal, deals) : notFound();
    filters = null;
  } else {
    filters = route.filters;
    document.title = 'Black Friday deals, checked at the store | Deal Check UK';
    app.innerHTML = listPage(deals, filters);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
