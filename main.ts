// Hands in the Deal Check UK entry (Node 22, standard library only). The site is app/: static files a browser opens
// at app/index.html, with its deals, price checks and sources in app/data/, loading nothing over the network. This
// program copies app/ and screenshots/ to the output folder and writes dossier.json there with the vendored make.fun
// library (vendor/makefun-frontend.ts, left unchanged so the dossier matches the scorer's own byte for byte).
//
// The output folder is /output in the grader; elsewhere set MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To look at the site itself: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits: text_max_bytes shapes the dossier text; the others make buildDossier refuse an entry the
// scorer would refuse (3 to 4 screenshots of at most 256 KiB each; at most 993 entries and 16 MiB in app/).
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyInto(name: string): void {
  const from = join(repo, name);
  mkdirSync(join(out, name), { recursive: true });
  if (existsSync(from)) cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyInto('app');
copyInto('screenshots');
writeFileSync(join(out, 'dossier.json'), buildDossier(out, LIMITS));

const shots = readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.'));
console.log(`Wrote ${join(out, 'dossier.json')} with app/ and ${shots.length} screenshots: ${shots.join(', ')}`);
