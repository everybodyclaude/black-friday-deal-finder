// Deal research: reads store pages in headless Chrome and records what each one showed, with the time it was read.
//   node tools/research.mjs amazon-search <query>...   list Amazon.co.uk search results: ASIN, price, was/RRP, badge
//   node tools/research.mjs check <url>...             read product pages; append each reading to research/checks.jsonl
// Nothing here writes into app/: the site's data.js is written by hand from these readings.
import { appendFileSync, mkdirSync } from 'node:fs';
import { launchBrowser, sleep } from './browser.mjs';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';
const PAGE_TIMEOUT = 45000;

// Runs in the page: Amazon search result cards.
const AMAZON_SEARCH = `(() => [...document.querySelectorAll('div[data-component-type="s-search-result"][data-asin]')].map((c) => {
  const t = (sel) => c.querySelector(sel)?.textContent.trim() ?? '';
  const basis = c.querySelector('.a-price.a-text-price .a-offscreen');
  const basisLabel = basis ? (basis.closest('.a-section, .a-row')?.textContent.match(/(RRP|Was|Typical price|List)[^£]*/)?.[0] ?? '') : '';
  return { asin: c.dataset.asin, title: (t('[data-cy="title-recipe"]') || t('h2')).replace(/\\s+/g, ' ').slice(0, 110),
    price: t('.a-price:not(.a-text-price) .a-offscreen'), basis: basis?.textContent.trim() ?? '', basisLabel: basisLabel.trim(),
    badge: (c.innerText.match(/Black Friday[^\\n]*|Limited time deal|Lowest price in \\d+ days/) || [''])[0], sponsored: /Sponsored/.test(c.innerText) };
}))()`;

// Runs in the page: a product page, with store-specific readings where the store marks its prices up clearly.
const PRODUCT = `(() => {
  const q = (sel) => document.querySelector(sel);
  const txt = (sel) => q(sel)?.textContent.replace(/\\s+/g, ' ').trim() ?? '';
  const offers = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    if (o['@type'] === 'Product') [].concat(o.offers || []).forEach((f) => offers.push({ name: o.name, sku: o.sku,
      price: f.price ?? f.lowPrice, currency: f.priceCurrency, availability: String(f.availability || '').split('/').pop() }));
    Object.values(o).forEach(walk);
  };
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => { try { walk(JSON.parse(s.textContent)); } catch {} });
  const host = location.hostname;
  const out = { title: document.title, h1: txt('h1'), offers: offers.slice(0, 4) };
  if (host.includes('amazon.')) {
    const core = q('#corePriceDisplay_desktop_feature_div') || q('#corePrice_feature_div') || q('#apex_desktop');
    out.price = core?.querySelector('.priceToPay .a-offscreen, .apexPriceToPay .a-offscreen, .a-price .a-offscreen')?.textContent.trim();
    if (!out.price) out.price = core?.querySelector('.priceToPay')?.textContent.replace(/\\s+/g, '').trim();
    out.basis = core?.querySelector('.basisPrice')?.textContent.replace(/\\s+/g, ' ').trim()
      || core?.querySelector('.a-text-price')?.closest('.a-section')?.textContent.replace(/\\s+/g, ' ').trim();
    out.saving = txt('#corePriceDisplay_desktop_feature_div .savingsPercentage');
    out.badge = txt('#dealBadge_feature_div') || txt('#dealBadgeSupportingText');
    out.corePriceText = core?.innerText.replace(/\\s+/g, ' ').slice(0, 300);
    out.availability = txt('#availability');
    out.merchant = txt('#merchantInfoFeature_feature_div') || txt('#merchant-info') || txt('#tabular-buybox');
    out.coupon = txt('#promoPriceBlockMessage_feature_div') || txt('#vpcButton');
  }
  const lines = (document.body?.innerText ?? '').split('\\n').map((s) => s.trim()).filter(Boolean);
  out.priceLines = lines.filter((l) => l.length < 160 && /£\\s?\\d|\\bwas\\b|\\bnow\\b|\\bsave\\b|rrp|price|out of stock|black friday/i.test(l)).slice(0, 30);
  return out;
})()`;

async function open(b, url) {
  let status = null;
  const onResponse = (m) => {
    if (m.method === 'Network.responseReceived' && m.params.type === 'Document' && status == null) status = m.params.response.status;
  };
  b.on(onResponse);
  await b.send('Page.navigate', { url });
  await b.waitFor('document.readyState === "complete"', 25000);
  await sleep(2500);
  return () => status;
}

async function withTimeout(promise) {
  let timer;
  const t = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('page timed out')), PAGE_TIMEOUT); });
  try { return await Promise.race([promise, t]); } finally { clearTimeout(timer); }
}

const [mode, ...args] = process.argv.slice(2);
const b = await launchBrowser();
try {
  await b.send('Page.enable');
  await b.send('Network.enable');
  await b.send('Network.setUserAgentOverride', { userAgent: UA, acceptLanguage: 'en-GB,en;q=0.9' });
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  if (mode === 'amazon-search') {
    for (const query of args) {
      try {
        await withTimeout(open(b, `https://www.amazon.co.uk/s?k=${encodeURIComponent(query)}`));
        const cards = await b.evaluate(AMAZON_SEARCH);
        console.log(`## ${query}`);
        for (const c of cards.filter((c) => !c.sponsored).slice(0, 8)) {
          console.log(`${c.asin} | ${c.price} | ${c.basisLabel} ${c.basis} | ${c.badge} | ${c.title}`);
        }
      } catch (e) {
        console.log(`## ${query}: ${e.message}`);
      }
    }
  } else if (mode === 'check') {
    mkdirSync('research', { recursive: true });
    for (const url of args) {
      try {
        let status = () => null;
        const reading = await withTimeout((async () => {
          status = await open(b, url);
          return b.evaluate(PRODUCT);
        })());
        const record = { url, checkedAt: new Date().toISOString(), status: status(), ...reading };
        appendFileSync('research/checks.jsonl', JSON.stringify(record) + '\n');
        const { priceLines, offers, ...brief } = record;
        console.log(JSON.stringify({ ...brief, offers }));
        if (process.env.LINES) console.log('  lines:', priceLines.join(' / '));
      } catch (e) {
        console.log(JSON.stringify({ url, error: e.message }));
      }
    }
  }
} finally {
  b.close();
}
