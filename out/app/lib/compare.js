// The same product at different stores: deals that share a `group` are compared on price.

/** Every deal in this deal's group (itself included), cheapest first; just the deal when it has no group. */
export function storePrices(deal, deals) {
  if (!deal.group) return [deal];
  return deals.filter((d) => d.group === deal.group).sort((a, b) => a.price - b.price || a.store.localeCompare(b.store));
}

/** The cheapest other store for this product, when it is at least 50p cheaper than this deal. */
export function cheaperElsewhere(deal, deals) {
  const best = storePrices(deal, deals)[0];
  return best !== deal && deal.price - best.price >= 0.5 ? best : null;
}
