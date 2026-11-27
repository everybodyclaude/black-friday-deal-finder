// "Is it really a deal?" Each deal gets one verdict, worked out from the evidence it carries: what a deals source
// said about the price, whether another store sells the same product for less, and whether its usual price is a
// real previous price or only a list price (RRP).

import { sources, usualBases } from '../data/sources.js';
import { cheaperElsewhere, storePrices } from './compare.js';
import { gbp, percentOff } from './format.js';

export const VERDICTS = {
  'new-low': { label: 'New low', tone: 'best', rank: 0, help: 'A deals source reports this price as the lowest it has been.' },
  strong: { label: 'Strong price', tone: 'good', rank: 1, help: "15% or more below the product's real previous price." },
  modest: { label: 'Modest saving', tone: 'fair', rank: 2, help: 'Below its previous price, but by less than 15%.' },
  'rrp-only': { label: 'RRP discount only', tone: 'caution', rank: 3, help: 'Measured against a list price; the usual selling price may be lower.' },
  'cheaper-elsewhere': { label: 'Cheaper elsewhere', tone: 'warn', rank: 4, help: 'Another store we checked sells the same product for less.' },
  'been-cheaper': { label: 'Been cheaper', tone: 'warn', rank: 4, help: 'A deals source says it has sold for less before.' },
};

const cite = (claim) => ({ ...claim, source: sources[claim.source] });

/** The verdict for one deal: { key, label, tone, rank, help, reason, evidence: [{ quote, source }] }. */
export function assess(deal, deals) {
  const claims = (deal.claims || []).map(cite);
  const basis = usualBases[deal.usualBasis];
  const off = percentOff(deal);
  const verdict = (key, reason, evidence = []) => ({ key, ...VERDICTS[key], reason, evidence });

  const cheaper = cheaperElsewhere(deal, deals);
  const beenCheaper = claims.filter((c) => c.kind === 'been-cheaper');
  if (beenCheaper.length) {
    return verdict('been-cheaper', `${beenCheaper[0].source.name} notes it has sold for less before; ${off}% off its RRP is a routine saving.`, beenCheaper);
  }
  if (cheaper) {
    return verdict('cheaper-elsewhere', `${gbp(deal.price - cheaper.price)} cheaper at ${cheaper.store} (${gbp(cheaper.price)}), checked the same day.`);
  }
  const lows = claims.filter((c) => c.kind === 'record-low');
  if (lows.length) {
    return verdict('new-low', `${lows.map((c) => c.source.name).filter((n, i, a) => a.indexOf(n) === i).join(' and ')} report${lows.length > 1 ? '' : 's'} this as a record-low price.`, lows);
  }
  const matched = storePrices(deal, deals).find((d) => d !== deal && d.claims?.some((c) => c.kind === 'record-low') && deal.price <= d.price + 0.005);
  if (matched) {
    const evidence = matched.claims.filter((c) => c.kind === 'record-low').map(cite);
    return verdict('new-low', `Matches the record-low price reported for ${matched.store} (${gbp(matched.price)}).`, evidence);
  }
  if (basis.strength === 'history') {
    return off >= 15
      ? verdict('strong', `${off}% below the ${deal.store === 'Amazon' ? 'recent Amazon' : `${deal.store}`} was price of ${gbp(deal.usual)}.`)
      : verdict('modest', `Only ${off}% below the was price of ${gbp(deal.usual)}.`);
  }
  return verdict('rrp-only', `${off}% off the ${gbp(deal.usual)} RRP. We found no price history for it, so the real saving may be smaller.`);
}
