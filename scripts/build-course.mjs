// Turns the Chinese course in src/data/chinese/ into the files the app loads: one per unit in public/course/,
// words.json (which unit teaches a word) and the outline in src/data/. Runs before `npm run dev` and `npm run build`.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const vite = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-course', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
try {
  const { unitFiles, outlineFile } = await vite.ssrLoadModule('/src/data/chinese/source.ts');
  const out = join(root, 'public/course');
  mkdirSync(out, { recursive: true });
  const files = unitFiles();
  const teaches = {};
  files.forEach((file, i) => {
    writeFileSync(join(out, `u${i + 1}.json`), JSON.stringify(file));
    for (const lesson of file.unit.lessons) for (const word of lesson.words) teaches[word.text] = i + 1;
  });
  writeFileSync(join(out, 'words.json'), JSON.stringify(teaches));
  for (const name of readdirSync(out)) if (/^u\d+\.json$/.test(name) && Number(name.slice(1, -5)) > files.length) rmSync(join(out, name));

  const outline = `[\n${outlineFile().map((u) => JSON.stringify(u)).join(',\n')}\n]\n`;
  const path = join(root, 'src/data/chinese-outline.json');
  let old = '';
  try {
    old = readFileSync(path, 'utf8');
  } catch {
    // First run.
  }
  if (old !== outline) writeFileSync(path, outline);
  console.log(`Built the Chinese course: ${files.length} units, ${files.reduce((n, f) => n + f.unit.lessons.length, 0)} lessons, ${Object.keys(teaches).length} words`);
} finally {
  await vite.close();
}
