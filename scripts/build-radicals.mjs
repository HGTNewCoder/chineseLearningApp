// Refresh the offline HSK subset from Unicode 17.0.0:
// https://www.unicode.org/Public/17.0.0/ucd/{Unihan.zip,CJKRadicals.txt}
// node scripts/build-radicals.mjs path/to/Unihan_IRGSources.txt path/to/CJKRadicals.txt
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [unihanFile, radicalsFile] = process.argv.slice(2);
if (!unihanFile || !radicalsFile) throw new Error('Supply Unihan_IRGSources.txt and CJKRadicals.txt from Unicode 17.');

const vocabDir = fileURLToPath(new URL('../public/vocab/', import.meta.url));
const characters = new Set();
for (const file of readdirSync(vocabDir).filter((name) => /^hsk\d+\.json$/.test(name))) {
  for (const word of JSON.parse(readFileSync(join(vocabDir, file), 'utf8'))) {
    for (const character of word.hanzi) characters.add(character);
  }
}

const radicalForms = new Map();
for (const line of readFileSync(radicalsFile, 'utf8').split(/\r?\n/)) {
  if (!/^\d/.test(line)) continue;
  const [id, , ideograph] = line.split(';').map((field) => field.trim());
  radicalForms.set(id, String.fromCodePoint(parseInt(ideograph, 16)));
}

const groups = new Map();
const matched = new Set();
for (const line of readFileSync(unihanFile, 'utf8').split(/\r?\n/)) {
  if (!line.startsWith('U+')) continue;
  const [codePoint, property, value] = line.split('\t');
  if (property !== 'kRSUnicode') continue;
  const character = String.fromCodePoint(parseInt(codePoint.slice(2), 16));
  if (!characters.has(character)) continue;
  // The first value is the primary index. Keep the apostrophe that marks a simplified radical.
  const id = value.split('.')[0];
  const radical = radicalForms.get(id);
  if (!radical) throw new Error(`Missing radical ${id} for ${character}`);
  groups.set(radical, (groups.get(radical) ?? '') + character);
  matched.add(character);
}
if (matched.size !== characters.size) throw new Error('Incomplete HSK radical coverage.');
const ordered = Object.fromEntries([...radicalForms.values()].filter((form) => groups.has(form)).map((form) => [form, groups.get(form)]));
writeFileSync(new URL('../src/data/radical-groups.json', import.meta.url), JSON.stringify(ordered, null, 2) + '\n');
console.log(`Indexed ${matched.size} characters in ${groups.size} radical groups.`);
