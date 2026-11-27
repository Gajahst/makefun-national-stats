// Angka Nusantara hand-in (Node 22, standard library only).
// Copies the static site in app/ and its screenshots/ to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the kit's unchanged buildDossier, so the file is byte for byte what the gate builds.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(join(root, 'app'), join(outDir, 'app'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const limits = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 };
if (!existsSync(join(root, 'app', 'index.html'))) throw new Error('app/index.html is missing: nothing to hand in');
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, limits));
