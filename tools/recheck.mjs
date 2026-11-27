// Re-reads every deal in app/data/deals.js on its store page and writes app/data/checks.js: for each deal, the time
// its page was read and the price and usual price it showed. A deal whose page shows a different price, or that the
// page could not be read for, is reported and left out of checks.js, so it can be fixed or dropped by hand.
//   node tools/recheck.mjs            check every deal
//   node tools/recheck.mjs <id>...    check some deals, keeping the other entries already in checks.js
import { existsSync, writeFileSync } from 'node:fs';
import { deals } from '../app/data/deals.js';
import { launchBrowser, sleep } from './browser.mjs';

const OUT = new URL('../app/data/checks.js', import.meta.url);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';
const money = (s) => (s == null ? null : Number(String(s).replace(/[£,\s]/g, '')));

// Runs in the page: the selected product's price and the usual price beside it.
const READ_PRICE = `(() => {
  const text = (el) => el?.textContent.replace(/\\s+/g, ' ').trim() ?? '';
  if (location.hostname.includes('amazon.')) {
    const core = document.querySelector('#corePriceDisplay_desktop_feature_div') || document.querySelector('#corePrice_feature_div');
    let price = text(core?.querySelector('.priceToPay .a-offscreen, .apexPriceToPay .a-offscreen, .a-price .a-offscreen'));
    if (!price) price = (text(core?.querySelector('.priceToPay, .apexPriceToPay')).replace(/\\s+/g, '').match(/£[\\d,]+(\\.\\d\\d)?/) || [''])[0];
    // The basis price element first: a page may also show a per-unit price (".a-text-price") before it.
    const basis = text(core?.querySelector('.basisPrice .a-offscreen')) || text(core?.querySelector('.a-text-price .a-offscreen'));
    const label = (text(core?.querySelector('.basisPrice')).match(/^(RRP|Was)/) || [''])[0];
    return { price, usual: basis, label, title: text(document.querySelector('#productTitle')) };
  }
  if (location.hostname.includes('currys.')) {
    // Currys shows "£1,699.00 Save£500.00" and, below it, "Was £2,199.00 (from 19/08/26 to 06/10/26)".
    const all = document.body.innerText.split('\\n').map((s) => s.trim());
    const now = all.find((l) => /^£[\\d,.]+\\s*Save\\s*£[\\d,.]+$/.test(l)) || '';
    const was = all.find((l) => /^Was £[\\d,.]+/.test(l)) || '';
    return { price: (now.match(/^£[\\d,.]+/) || [''])[0], usual: (was.match(/£[\\d,.]+/) || [''])[0], label: was ? 'Was' : '',
      title: document.querySelector('h1')?.innerText.replace(/\\s+/g, ' ').trim() };
  }
  const lines = document.body.innerText.split('\\n').map((s) => s.trim()).filter(Boolean);
  const at = lines.indexOf('Price');
  const price = at >= 0 ? lines[at + 1] : '';
  const head = lines.slice(Math.max(0, lines.indexOf('Black Friday')), at).filter((l) => /^£[\\d,.]+$/.test(l));
  const save = lines.slice(0, at).find((l) => /^Save £[\\d,.]+$/.test(l));
  let usual = head.find((l) => l !== price) || '';
  if (!usual && save) usual = '£' + (Number(price.replace(/[£,]/g, '')) + Number(save.replace(/[^\\d.]/g, ''))).toFixed(2);
  return { price, usual, label: usual ? 'Was' : '', title: document.querySelector('h1')?.innerText.replace(/\\s+/g, ' ').trim() };
})()`;

async function read(b, url) {
  await b.send('Page.navigate', { url });
  await b.waitFor('document.readyState === "complete"', 25000);
  await sleep(2500);
  // Currys sits behind a Cloudflare check that clears itself after a few seconds in a real browser.
  await b.waitFor('!/just a moment/i.test(document.title)', 30000);
  await sleep(2500);
  return b.evaluate(READ_PRICE);
}

const only = process.argv.slice(2);
const previous = only.length && existsSync(OUT) ? (await import(OUT.href + '?' + Date.now())).checks : {};
const checks = { ...previous };
const problems = [];

const b = await launchBrowser();
try {
  await b.send('Page.enable');
  await b.send('Network.setUserAgentOverride', { userAgent: UA, acceptLanguage: 'en-GB,en;q=0.9' });
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const deal of deals.filter((d) => !only.length || only.includes(d.id))) {
    let seen = null;
    for (let attempt = 0; attempt < 2 && !seen?.price; attempt++) {
      seen = await Promise.race([read(b, deal.url), sleep(75000).then(() => null)]).catch(() => null);
    }
    const checked = new Date().toISOString();
    const price = money(seen?.price);
    const usual = money(seen?.usual);
    let status = 'ok';
    if (!price) status = 'unread';
    else if (Math.abs(price - deal.price) > 0.005) status = 'price-changed';
    else if (deal.usualBasis !== 'rrp' || deal.store === 'Amazon') {
      if (usual != null && Math.abs(usual - deal.usual) > 0.005) status = 'usual-changed';
    }
    console.log(`${status.padEnd(13)} ${deal.id.padEnd(38)} £${deal.price} -> ${seen?.price ?? '?'}  usual £${deal.usual} -> ${seen?.label ?? ''} ${seen?.usual ?? ''}`);
    if (status === 'ok') {
      checks[deal.id] = { checked, price, usual: usual ?? null, host: new URL(deal.url).hostname.replace(/^www\./, '') };
    } else {
      delete checks[deal.id];
      problems.push(`${deal.id}: ${status}`);
    }
  }
} finally {
  b.close();
}

const ordered = Object.fromEntries(deals.filter((d) => checks[d.id]).map((d) => [d.id, checks[d.id]]));
writeFileSync(OUT, `// Written by tools/recheck.mjs: when each deal's store page was last read, and the price and usual price it
// showed then (null where the page showed no usual price and the deal's usual price comes from elsewhere).
export const checks = ${JSON.stringify(ordered, null, 2)};\n`);
console.log(`\n${Object.keys(ordered).length} of ${deals.length} deals checked; ${problems.length} problems`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exitCode = 1;
}
