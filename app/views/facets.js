// The filter sidebar's choices (category, store, discount, verdict), each with how many deals it would show.

import { applyFilters, DISCOUNT_STEPS, facetCounts } from '../lib/filters.js';
import { escapeHtml as e, percentOff } from '../lib/format.js';
import { VERDICTS } from '../lib/verdict.js';

const count = (n) => `<span class="n">${n || 0}</span>`;

function categoryGroup(deals, state) {
  const counts = facetCounts(deals, state, 'category', (d) => d.category);
  const all = [...new Set(deals.map((d) => d.category))].sort();
  const option = (value, label, n) => `<label class="opt${state.category === value ? ' on' : ''}">
    <input type="radio" name="category" value="${e(value)}"${state.category === value ? ' checked' : ''}> ${e(label)} ${count(n)}</label>`;
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return `<fieldset><legend>Category</legend>${option('', 'All categories', total)}${all.map((c) => option(c, c, counts.get(c))).join('')}</fieldset>`;
}

function storeGroup(deals, state) {
  const counts = facetCounts(deals, state, 'stores', (d) => d.store);
  const all = [...new Set(deals.map((d) => d.store))].sort();
  return `<fieldset><legend>Store</legend>${all.map((s) => `<label class="opt${state.stores.includes(s) ? ' on' : ''}">
    <input type="checkbox" name="stores" value="${e(s)}"${state.stores.includes(s) ? ' checked' : ''}> ${e(s)} ${count(counts.get(s))}</label>`).join('')}</fieldset>`;
}

function discountGroup(deals, state) {
  const pool = applyFilters(deals, state, 'minOff');
  return `<fieldset><legend>Discount</legend><div class="steps">${DISCOUNT_STEPS.map((step) => {
    const n = pool.filter((d) => percentOff(d) >= step).length;
    return `<label class="step${state.minOff === step ? ' on' : ''}"><input type="radio" name="minOff" value="${step}"${state.minOff === step ? ' checked' : ''}>${step ? `${step}%+` : 'Any'}<span class="n">${n}</span></label>`;
  }).join('')}</div></fieldset>`;
}

function verdictGroup(deals, state) {
  const counts = facetCounts(deals, state, 'verdicts', (d) => d.verdict.key);
  return `<fieldset><legend>Is it really a deal?</legend>${Object.entries(VERDICTS).map(([key, v]) => `<label class="opt${state.verdicts.includes(key) ? ' on' : ''}" title="${e(v.help)}">
    <input type="checkbox" name="verdicts" value="${key}"${state.verdicts.includes(key) ? ' checked' : ''}> <i class="dot tone-${v.tone}"></i>${e(v.label)} ${count(counts.get(key))}</label>`).join('')}</fieldset>`;
}

export function facets(deals, state) {
  return verdictGroup(deals, state) + discountGroup(deals, state) + storeGroup(deals, state) + categoryGroup(deals, state);
}
