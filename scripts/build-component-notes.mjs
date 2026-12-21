// Extract the HSK characters with an explicit two-part semantic/phonetic analysis.
// Usage: node scripts/build-component-notes.mjs path/to/makemeahanzi/dictionary.txt
import { readFileSync, writeFileSync } from 'node:fs';
const lessons = JSON.parse(readFileSync(new URL('../src/data/lessons.json', import.meta.url)));
const hsk = new Set(lessons.flatMap(lesson => lesson.wordIds.flatMap(word => [...word])));
const entries = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
const sounds = new Map(entries.map(entry => [entry.character, entry.pinyin?.[0] ?? '']));
const result = {};
for (const {character, decomposition, etymology, definition, pinyin} of entries) {
  if (!hsk.has(character) || etymology?.type !== 'pictophonetic' || !definition || !pinyin.length) continue;
  const [layout, ...parts] = [...decomposition];
  const {semantic, phonetic, hint} = etymology;
  if (!hint || !['⿰','⿱','⿸','⿺','⿵','⿴','⿹'].includes(layout) || parts.length !== 2 ||
      semantic === phonetic || !parts.includes(semantic) || !parts.includes(phonetic)) continue;
  result[character] = [pinyin.join(' / '), definition, layout, parts.indexOf(semantic), semantic, hint, phonetic, sounds.get(phonetic) ?? ''];
}
writeFileSync(new URL('../src/data/component-notes.json', import.meta.url), JSON.stringify(result, null, 1)+'\n');
console.log(Object.keys(result).length+' entries');
