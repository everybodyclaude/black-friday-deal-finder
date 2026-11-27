// The deal list page: a summary of what was checked, the filter sidebar, and the sorted, filtered deal cards.

import { applyFilters, SORTS, sortDeals } from '../lib/filters.js';
import { checkedTime, escapeHtml as e, longDay } from '../lib/format.js';
import { VERDICTS } from '../lib/verdict.js';
import { dealCard } from './card.js';
import { facets } from './facets.js';

function checkWindow(deals) {
  const times = deals.map((d) => d.check.checked).sort();
  return `${longDay(times[0])}, ${checkedTime(times[0]).replace(/ \w+$/, '')}–${checkedTime(times[times.length - 1])}`;
}

/** "Amazon, John Lewis and Currys" */
const storeList = (stores) => (stores.length < 2 ? stores.join('') : `${stores.slice(0, -1).join(', ')} and ${stores.at(-1)}`);

export function listPage(deals, state) {
  const stores = [...new Set(deals.map((d) => d.store))];
  return `<section class="intro">
  <div>
    <h1>Black Friday deals, checked at the store</h1>
    <p>${deals.length} deals at ${e(storeList(stores))}. Every price was read on the store's own product page on ${checkWindow(deals)}, and each deal says whether its discount is real.</p>
  </div>
  <div class="tally">${Object.entries(VERDICTS).map(([key, v]) => {
    const n = deals.filter((d) => d.verdict.key === key).length;
    return n ? `<a class="tally-item tone-${v.tone}" href="#/?v=${key}"><b>${n}</b>${e(v.label)}</a>` : '';
  }).join('')}</div>
</section>
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <form id="filters" autocomplete="off">
      <label class="search"><span>Search deals</span>
        <input type="search" name="q" value="${e(state.q)}" placeholder="Product, brand or store"></label>
      <div id="facets">${facets(deals, state)}</div>
      <a class="reset" href="#/">Clear all filters</a>
    </form>
  </aside>
  <section class="results" id="results">${results(deals, state)}</section>
</div>`;
}

function activeChips(state) {
  const chips = [];
  if (state.q) chips.push(['q', `“${state.q}”`]);
  if (state.category) chips.push(['category', state.category]);
  state.stores.forEach((s) => chips.push(['stores', s, s]));
  if (state.minOff) chips.push(['minOff', `${state.minOff}%+ off`]);
  state.verdicts.forEach((v) => chips.push(['verdicts', VERDICTS[v]?.label ?? v, v]));
  return chips.map(([field, label, value = '']) =>
    `<button type="button" class="chip" data-clear="${field}" data-value="${e(value)}">${e(label)} <span aria-hidden="true">×</span></button>`).join('');
}

export function results(deals, state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  const active = activeChips(state);
  return `<div class="toolbar">
  <button type="button" class="filters-toggle" id="filters-toggle">Filters${active ? ` (${active.split('class="chip"').length - 1})` : ''}</button>
  <p class="count"><b>${shown.length}</b> of ${deals.length} deals</p>
  <div class="chips">${active}</div>
  <label class="sort">Sort <select name="sort" form="filters">${Object.entries(SORTS).map(([key, s]) =>
    `<option value="${key}"${state.sort === key ? ' selected' : ''}>${e(s.label)}</option>`).join('')}</select></label>
</div>
${shown.length
    ? `<div class="grid">${shown.map((d) => dealCard(d, deals)).join('')}</div>`
    : `<div class="empty"><h2>No deals match</h2><p>Try fewer filters, or <a href="#/">clear them all</a>.</p></div>`}`;
}
