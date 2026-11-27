// One deal as a card in the list: verdict, product, store, prices, why the verdict, and when the price was checked.

import { usualBases } from '../data/sources.js';
import { cheaperElsewhere, storePrices } from '../lib/compare.js';
import { checkedAt, escapeHtml as e, gbp, percentOff, saving } from '../lib/format.js';
import { dealHash } from '../lib/route.js';

export const storeClass = (store) => `store-${store.toLowerCase().replace(/[^a-z]+/g, '-')}`;

export function verdictBadge(verdict) {
  return `<span class="verdict tone-${verdict.tone}" title="${e(verdict.help)}">${e(verdict.label)}</span>`;
}

function otherStores(deal, deals) {
  const others = storePrices(deal, deals).filter((d) => d !== deal);
  if (!others.length) return '';
  const cheaper = cheaperElsewhere(deal, deals);
  const items = others.map((d) => `${e(d.store)} ${gbp(d.price)}`).join(', ');
  return `<p class="also${cheaper ? ' also-cheaper' : ''}">${cheaper ? 'Cheaper at' : 'Also at'} ${items}</p>`;
}

export function dealCard(deal, deals) {
  const v = deal.verdict;
  return `<article class="card tone-${v.tone}">
  <div class="card-top">${verdictBadge(v)}<span class="off">−${percentOff(deal)}%</span></div>
  <h2><a href="${dealHash(deal.id)}">${e(deal.product)}</a></h2>
  <p class="meta"><span class="store ${storeClass(deal.store)}">${e(deal.store)}</span> · ${e(deal.category)}</p>
  <p class="prices"><strong>${gbp(deal.price)}</strong> <s>${gbp(deal.usual)}</s> <span class="basis">${e(usualBases[deal.usualBasis].label)}</span><span class="save">Save ${gbp(saving(deal))}</span></p>
  <p class="why">${e(v.reason)}</p>
  ${otherStores(deal, deals)}
  <footer>
    <span class="checked">Checked ${checkedAt(deal.check.checked)}<br>on ${e(deal.check.host)}</span>
    <a class="go" href="${e(deal.url)}" target="_blank" rel="noopener noreferrer">${e(deal.store)} ↗</a>
  </footer>
</article>`;
}
