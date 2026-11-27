// Runs the site in headless Chrome, served by serve.ts on a local port, with every request to any other address
// failed as if offline.
//   node tools/site.mjs offline              load each route, use search and filters, report errors and any
//                                            request that left the local server
//   node tools/site.mjs shots [shots.json] [dir]   take the screenshots listed in shots.json (into screenshots/)
import { spawn } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, sleep } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 8123;
const BASE = `http://127.0.0.1:${PORT}/`;

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve) => server.stdout.once('data', resolve));

const b = await launchBrowser();
const blocked = [];
const errors = [];
const loaded = new Set();
b.on((m) => {
  if (m.method === 'Fetch.requestPaused') {
    const { requestId, request } = m.params;
    if (request.url.startsWith(BASE)) {
      loaded.add(request.url.slice(BASE.length - 1).split('#')[0]);
      b.send('Fetch.continueRequest', { requestId }).catch(() => {});
    } else {
      blocked.push(request.url);
      b.send('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' }).catch(() => {});
    }
  }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(`console.${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`log: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
});

async function visit(path, viewport = { width: 1280, height: 800 }) {
  await b.send('Emulation.setDeviceMetricsOverride', { ...viewport, deviceScaleFactor: 1, mobile: viewport.width < 600 });
  await b.send('Page.navigate', { url: 'about:blank' });
  await b.send('Page.navigate', { url: BASE + path });
  if (!(await b.waitFor('window.__shotReady === true', 10000))) throw new Error(`${path} did not render`);
  await sleep(300);
}

const summary = () => b.evaluate(`({ title: document.title, h1: document.querySelector('h1')?.innerText,
  cards: document.querySelectorAll('.card').length, count: document.querySelector('.count')?.innerText })`);

try {
  await b.send('Page.enable');
  await b.send('Runtime.enable');
  await b.send('Log.enable');
  await b.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  const mode = process.argv[2];

  if (mode === 'offline') {
    for (const path of ['', '#/?cat=Headphones&sort=off', '#/deal/sony-wh-1000xm6-amazon', '#/deal/airpods-pro-3-john-lewis', '#/deal/nope']) {
      await visit(path);
      console.log(`route ${path || '/'}:`, JSON.stringify(await summary()));
    }
    // Use the controls as a shopper would and check the results follow.
    await visit('');
    const steps = [
      ['type "sony" in search', `(() => { const i = document.querySelector('[name=q]'); i.value = 'sony'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`],
      ['tick store John Lewis', `document.querySelector('[name=stores][value="John Lewis"]').click()`],
      ['untick it, pick 30%+ off', `(() => { document.querySelector('[name=stores][value="John Lewis"]').click(); document.querySelector('[name=minOff][value="30"]').click(); })()`],
      ['tick verdict New low', `document.querySelector('[name=verdicts][value="new-low"]').click()`],
      ['clear search chip', `document.querySelector('[data-clear=q]').click()`],
      ['sort price low to high', `(() => { const s = document.querySelector('[name=sort]'); s.value = 'price-asc'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`],
      ['pick category Kitchen', `document.querySelector('[name=category][value="Kitchen"]').click()`],
    ];
    for (const [label, script] of steps) {
      await b.evaluate(script);
      await sleep(150);
      const state = await b.evaluate(`({ hash: location.hash, count: document.querySelector('.count').innerText,
        first: [...document.querySelectorAll('.card h2')].slice(0, 3).map((h) => h.innerText).join(' | '),
        prices: [...document.querySelectorAll('.card .prices strong')].map((p) => p.innerText).join(' ') })`);
      console.log(`${label}: ${state.count} | ${state.hash}\n    ${state.first}\n    ${state.prices.slice(0, 120)}`);
    }
    await visit('#/', { width: 390, height: 844 });
    await b.evaluate(`document.getElementById('filters-toggle').click()`);
    console.log('phone filters toggle opens sidebar:', await b.evaluate(`getComputedStyle(document.getElementById('sidebar')).display !== 'none'`));
    console.log('phone page wider than screen:', await b.evaluate('document.documentElement.scrollWidth > innerWidth'));
    console.log('files loaded:', [...loaded].sort().join(' '));
    console.log('requests outside the local server:', blocked.length, JSON.stringify(blocked));
    console.log('errors:', errors.length, JSON.stringify(errors));
    if (blocked.length || errors.length) process.exitCode = 1;
  } else if (mode === 'shots') {
    const shots = JSON.parse(readFileSync(process.argv[3] || join(root, 'shots.json'), 'utf8'));
    for (const s of shots) {
      await visit(s.path, s.viewport);
      if (s.before) { await b.evaluate(s.before); await sleep(400); }
      let quality = s.quality ?? 88;
      let bytes;
      do {
        const { data } = await b.send('Page.captureScreenshot', { format: 'jpeg', quality });
        bytes = Buffer.from(data, 'base64');
        quality -= 4;
      } while (bytes.length > 250 * 1024 && quality > 40);
      const file = join(process.argv[4] || join(root, 'screenshots'), s.file);
      writeFileSync(file, bytes);
      console.log('wrote', s.file, statSync(file).size, 'bytes, quality', quality + 4);
    }
    if (blocked.length || errors.length) {
      console.log('blocked:', JSON.stringify(blocked), 'errors:', JSON.stringify(errors));
      process.exitCode = 1;
    }
  }
} finally {
  b.close();
  server.kill();
}
