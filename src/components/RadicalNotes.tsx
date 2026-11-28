import { wordRadicals } from '../lib/radicals';

export function RadicalNotes({ hanzi }: { hanzi: string }) {
  const entries = wordRadicals(hanzi);
  if (!entries.length) return null;

  return (
    <details key={hanzi} className="radical-notes">
      <summary>Character radicals</summary>
      <p className="muted" lang="vi">Bộ thủ giúp tra chữ trong từ điển. Bên cạnh mỗi chữ là bộ thủ chính và nghĩa tiếng Việt của bộ.</p>
      <dl className="radical-list">
        {entries.map(({ character, radical, gloss }) => (
          <div key={character}>
            <dt lang="zh-Hans">{character}</dt>
            <dd>
              <span className="radical-glyph" lang="zh">{radical}</span>
              {' '}
              <span lang="vi">{gloss}</span>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
