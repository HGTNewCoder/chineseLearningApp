import groups from '../data/radical-groups.json';
import glosses from '../data/radical-glosses.json';

const byCharacter = new Map<string, { radical: string; gloss: string }>();
for (const [radical, characters] of Object.entries(groups)) {
  const gloss = glosses[radical as keyof typeof glosses];
  for (const character of characters) byCharacter.set(character, { radical, gloss });
}

/** Primary Unihan dictionary radical for each distinct character, in reading order. */
export function wordRadicals(hanzi: string) {
  return [...new Set(hanzi)].flatMap((character) => {
    const entry = byCharacter.get(character);
    return entry ? [{ character, ...entry }] : [];
  });
}
