// Minimal Chrome DevTools Protocol driver (Node 22, no dependencies), used to check store pages, take the screenshots
// and test the site offline. It drives the Chrome for Testing that Playwright caches (override with CHROME=...).
//   node tools/cdp.mjs check <url>...                        load store pages; print title, JSON-LD offers, price text
//   node tools/cdp.mjs shots <baseUrl> <shots.json> <outDir> take the screenshots listed in shots.json
//   node tools/cdp.mjs offline <baseUrl> <hash>...           load the site with the network cut; report errors/requests
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'bfchrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\S+)/); if (m) resolve(m[1]); });
    setTimeout(() => reject(new Error('chrome did not start')), 45000);
  });
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) listeners.forEach((l) => l(msg));
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, { resolve, reject });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  const close = () => { try { ws.close(); } catch {} proc.kill(); };
  return { send, evaluate, on: (f) => listeners.push(f), close };
}

async function waitFor(b, expr, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await b.evaluate(expr).catch(() => false)) return true;
    await sleep(150);
  }
  return false;
}

const mode = process.argv[2];
const b = await launch();
try {
  if (mode === 'check') {
    await b.send('Page.enable');
    await b.send('Network.enable');
    let status = null;
    b.on((m) => {
      if (m.method === 'Network.responseReceived' && m.params.type === 'Document' && status == null) status = m.params.response.status;
    });
    await b.send('Network.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      acceptLanguage: 'en-GB,en;q=0.9',
    });
    for (const url of process.argv.slice(3)) {
      status = null;
      await b.send('Page.navigate', { url });
      await waitFor(b, 'document.readyState === "complete"', 25000);
      await sleep(3000);
      if (process.env.LINKS) {
        // Scroll down in steps so lazy-loaded product grids render.
        for (let i = 0; i < 8; i++) { await b.evaluate('window.scrollBy(0, window.innerHeight * 1.5)'); await sleep(500); }
        await sleep(1500);
      }
      const info = await b.evaluate(`(() => {
        const offers = [];
        const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk);
          if (o['@type'] === 'Product') [].concat(o.offers || []).forEach(f => offers.push({ name: o.name,
            price: f.price ?? f.lowPrice, currency: f.priceCurrency, availability: String(f.availability || '').split('/').pop(), url: f.url }));
          Object.values(o).forEach(walk); };
        document.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { walk(JSON.parse(s.textContent)); } catch {} });
        const lines = (document.body ? document.body.innerText : '').split('\\n').map(s => s.trim()).filter(Boolean);
        const priceLines = lines.filter(l => l.length < 200 && /£\\s?\\d|\\bwas\\b|\\bsave\\b|rrp|black friday|out of stock|add to (basket|trolley)/i.test(l));
        const links = ${process.env.LINKS ? 'true' : 'false'} ? [...new Map([...document.querySelectorAll('a[href]')].map(a => {
            let el = a; for (let i = 0; i < 6 && el.parentElement && !/£\\d/.test(el.innerText || ''); i++) el = el.parentElement;
            return [a.href.split('?')[0], (el.innerText || '').replace(/\\s+/g, ' ').slice(0, 220)];
          }).filter(([h, t]) => new RegExp(${JSON.stringify(process.env.LINKS || '.')}).test(h) && /£\\d/.test(t))).entries()].slice(0, 60) : undefined;
        return { title: document.title, h1: document.querySelector('h1')?.innerText, offers: offers.slice(0, 6), priceLines: priceLines.slice(0, 40), links };
      })()`);
      console.log(JSON.stringify({ url, checkedAt: new Date().toISOString(), status, ...info }, null, 1));
    }
  } else if (mode === 'shots') {
    const [base, shotsFile, outDir] = process.argv.slice(3);
    const shots = JSON.parse(readFileSync(shotsFile, 'utf8'));
    await b.send('Page.enable');
    for (const s of shots) {
      const { width, height } = s.viewport;
      await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: s.scale ?? 1, mobile: width < 600 });
      await b.send('Page.navigate', { url: 'about:blank' });
      await b.send('Page.navigate', { url: base + s.path });
      await waitFor(b, 'window.__shotReady === true');
      if (s.before) await b.evaluate(s.before);
      await sleep(600);
      await waitFor(b, 'window.__shotReady === true');
      const { data } = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: s.quality ?? 82 });
      const bytes = Buffer.from(data, 'base64');
      writeFileSync(join(outDir, s.file), bytes);
      console.log('wrote', s.file, bytes.length, 'bytes');
    }
  } else if (mode === 'offline') {
    const [base, ...hashes] = process.argv.slice(3);
    await b.send('Page.enable');
    await b.send('Runtime.enable');
    await b.send('Log.enable');
    await b.send('Network.enable');
    const requests = new Set();
    const failed = [];
    const errors = [];
    b.on((m) => {
      if (m.method === 'Network.requestWillBeSent') requests.add(m.params.request.url.split('#')[0]);
      if (m.method === 'Network.loadingFailed') failed.push(m.params.errorText);
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error ' + JSON.stringify(m.params.args.map((a) => a.value)));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log ' + m.params.entry.text);
    });
    await b.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    for (const h of hashes) {
      await b.send('Page.navigate', { url: base + h });
      const ok = await waitFor(b, 'window.__shotReady === true', 8000);
      const summary = await b.evaluate(`({ title: document.title, cards: document.querySelectorAll('.deal-card').length, h1: document.querySelector('h1')?.innerText })`);
      console.log(h, ok ? 'rendered' : 'NOT RENDERED', JSON.stringify(summary));
    }
    if (process.env.INTERACT) console.log('interaction:', JSON.stringify(await b.evaluate(process.env.INTERACT)));
    const external = [...requests].filter((u) => !/^(file|data|about):/.test(u));
    console.log('requests:', requests.size, 'external:', JSON.stringify(external));
    console.log('failed loads:', failed.length, JSON.stringify(failed));
    console.log('errors:', errors.length, JSON.stringify(errors));
  }
} finally {
  b.close();
}
