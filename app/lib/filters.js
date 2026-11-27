// Search, filters and sorting for the deal list. A filter state is a plain object:
//   { q, category, stores: [], minOff, verdicts: [], sort }

import { percentOff, saving } from './format.js';

export const DISCOUNT_STEPS = [0, 20, 30, 40, 50];

export const SORTS = {
  best: { label: 'Best verdict first', compare: (a, b) => a.verdict.rank - b.verdict.rank || percentOff(b) - percentOff(a) },
  off: { label: 'Biggest % off', compare: (a, b) => percentOff(b) - percentOff(a) },
  saving: { label: 'Biggest £ saving', compare: (a, b) => saving(b) - saving(a) },
  'price-asc': { label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', compare: (a, b) => b.price - a.price },
  recent: { label: 'Most recently checked', compare: (a, b) => b.check.checked.localeCompare(a.check.checked) },
};

const searchText = (d) => `${d.product} ${d.brand} ${d.store} ${d.category}`.toLowerCase();

/** Deals matching the search words and every filter except `skip` (so facet counts can leave their own out). */
export function applyFilters(deals, state, skip = '') {
  const words = (state.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  return deals.filter((d) => {
    if (words.length && !words.every((w) => searchText(d).includes(w))) return false;
    if (skip !== 'category' && state.category && d.category !== state.category) return false;
    if (skip !== 'stores' && state.stores.length && !state.stores.includes(d.store)) return false;
    if (skip !== 'minOff' && state.minOff && percentOff(d) < state.minOff) return false;
    if (skip !== 'verdicts' && state.verdicts.length && !state.verdicts.includes(d.verdict.key)) return false;
    return true;
  });
}

export function sortDeals(deals, sort) {
  return [...deals].sort((SORTS[sort] || SORTS.best).compare);
}

/** How many deals each value of a field would show, given the other filters. */
export function facetCounts(deals, state, field, valueOf) {
  const counts = new Map();
  for (const d of applyFilters(deals, state, field)) counts.set(valueOf(d), (counts.get(valueOf(d)) || 0) + 1);
  return counts;
}
