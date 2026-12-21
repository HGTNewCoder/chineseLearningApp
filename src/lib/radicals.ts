import groups from '../data/radical-groups.json';
import glosses from '../data/radical-glosses.json';
import omissions from '../data/radical-note-omissions.json';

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

/** Reserve lesson notes for larger glyphs with a distinct, annotated radical in the drawing. */
export function lessonRadicals(hanzi: string) {
  return wordRadicals(hanzi).filter(({ character, radical }) =>
    character !== radical && !omissions.includes(character));
}
