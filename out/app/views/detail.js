// One deal's page: its price and usual price, the verdict and the evidence behind it, the same product at other
// stores, and the record of when and where its price was checked.

import { usualBases } from '../data/sources.js';
import { storePrices } from '../lib/compare.js';
import { checkedAt, escapeHtml as e, gbp, percentOff, saving } from '../lib/format.js';
import { dealHash } from '../lib/route.js';
import { storeClass, verdictBadge } from './card.js';

function evidence(verdict) {
  if (!verdict.evidence.length) return '';
  return `<ul class="quotes">${verdict.evidence.map((c) => `<li><blockquote>“${e(c.quote)}”</blockquote>
    <cite><a href="${e(c.source.url)}" target="_blank" rel="noopener noreferrer">${e(c.source.name)}: ${e(c.source.title)}</a>, read ${e(c.source.read)}</cite></li>`).join('')}</ul>`;
}

function comparison(deal, deals) {
  const rows = storePrices(deal, deals);
  if (rows.length < 2) return '';
  return `<section class="panel"><h2>Same product, other stores</h2><table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th>Verdict</th><th>Checked</th></tr></thead>
  <tbody>${rows.map((d, i) => `<tr${d === deal ? ' class="this"' : ''}>
    <td><a href="${dealHash(d.id)}">${e(d.store)}</a>${i === 0 ? ' <span class="cheapest">cheapest</span>' : ''}</td>
    <td><b>${gbp(d.price)}</b></td><td>${verdictBadge(d.verdict)}</td><td>${checkedAt(d.check.checked)}</td></tr>`).join('')}</tbody>
</table></section>`;
}

function related(deal, deals) {
  const others = deals.filter((d) => d.category === deal.category && d.group !== deal.group && d !== deal)
    .sort((a, b) => a.verdict.rank - b.verdict.rank).slice(0, 4);
  if (!others.length) return '';
  return `<section class="panel"><h2>More ${e(deal.category.toLowerCase())} deals</h2><ul class="related">${others.map((d) =>
    `<li><a href="${dealHash(d.id)}">${e(d.product)}</a> <span>${gbp(d.price)} at ${e(d.store)}</span> ${verdictBadge(d.verdict)}</li>`).join('')}</ul></section>`;
}

export function dealPage(deal, deals) {
  const v = deal.verdict;
  const basis = usualBases[deal.usualBasis];
  const usualSeen = deal.check.usual != null ? gbp(deal.check.usual) : 'none shown; the RRP is from the same product on Amazon';
  return `<nav class="crumbs"><a href="#/">← All deals</a> / <a href="#/?cat=${encodeURIComponent(deal.category)}">${e(deal.category)}</a></nav>
<div class="detail">
  <article class="main">
    <p class="meta"><span class="store ${storeClass(deal.store)}">${e(deal.store)}</span> · ${e(deal.brand)} · ${e(deal.category)}</p>
    <h1>${e(deal.product)}</h1>
    <div class="pricebox">
      <div><span class="label">Sale price</span><strong>${gbp(deal.price)}</strong></div>
      <div><span class="label">Usual price (${e(basis.label)})</span><s>${gbp(deal.usual)}</s></div>
      <div><span class="label">Discount</span><b class="off">−${percentOff(deal)}%</b></div>
      <div><span class="label">You save</span><b>${gbp(saving(deal))}</b></div>
    </div>
    <p class="basis-note">${e(basis.note)}</p>
    ${deal.condition ? `<p class="condition"><b>Good to know:</b> ${e(deal.condition)}</p>` : ''}
    <a class="cta" href="${e(deal.url)}" target="_blank" rel="noopener noreferrer">Go to the deal at ${e(deal.store)} ↗</a>
    <section class="panel verdict-panel tone-${v.tone}">
      <h2>Is it really a deal? ${verdictBadge(v)}</h2>
      <p>${e(v.reason)}</p>
      ${evidence(v)}
    </section>
  </article>
  <aside class="side">
    <section class="panel record"><h2>Price check</h2><dl>
      <dt>Checked</dt><dd>${checkedAt(deal.check.checked)}</dd>
      <dt>Price read on</dt><dd><a href="${e(deal.url)}" target="_blank" rel="noopener noreferrer">${e(deal.check.host)} product page</a></dd>
      <dt>Price shown</dt><dd>${gbp(deal.check.price)}</dd>
      <dt>Usual price shown</dt><dd>${usualSeen}</dd>
    </dl><p class="small">Prices change quickly over Black Friday weekend; the store's page has the final say.</p></section>
    ${comparison(deal, deals)}
    ${related(deal, deals)}
  </aside>
</div>`;
}

export function notFound() {
  return `<nav class="crumbs"><a href="#/">← All deals</a></nav><div class="empty"><h1>Deal not found</h1>
<p>That deal is not in the list, perhaps because its price changed. <a href="#/">See every checked deal</a>.</p></div>`;
}
