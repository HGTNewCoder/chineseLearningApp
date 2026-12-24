import { fireEvent, render, screen } from '@testing-library/react';
import { MandarinRecording } from '../components/MandarinRecording';
import { WordContextNotes } from '../components/WordContextNotes';
import glosses from '../data/context-glosses.json';
import contexts from '../data/word-contexts.json';
import { LEVELS, levelOf } from '../lib/vocab';

afterEach(() => vi.unstubAllGlobals());

it('links every example to its bundled audio, HSK words and Vietnamese glosses', () => {
  const clips = Object.keys(import.meta.glob('../assets/audio/context/*.mp3'));
  const ids = contexts.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(clips.sort()).toEqual(ids.map((id) => `../assets/audio/context/${id}.mp3`).sort());

  const words = [...new Set(contexts.flatMap((example) => example.words))];
  expect(Object.keys(glosses).sort()).toEqual(words.sort());
  for (const level of LEVELS.filter((l) => l <= 6)) expect(words.map(levelOf)).toContain(level);
  expect(new Set(contexts.map(({ kind }) => kind))).toEqual(new Set(['Sentence', 'Dialogue', 'Passage']));
  for (const example of contexts) {
    expect(example.wordStarts).toHaveLength(example.pinyin.split(/\s+/).length);
    expect(example.wordStarts.every((time, i, times) => time >= 0 && (!i || time > times[i - 1]))).toBe(true);
    expect(example.translation[0].from).toBe(0);
    expect(example.translation.every(({ from, text }, i, phrases) =>
      text.trim() && from < example.wordStarts.length && (!i || from > phrases[i - 1].from))).toBe(true);
    expect(example.note.trim()).not.toBe('');
    expect(example.pinyin.trim()).not.toBe('');
    for (const word of example.words) expect(example.chinese).toContain(word);
  }
});

it('opens and switches examples for a headword without loading audio while collapsed', async () => {
  const fetchAudio = vi.fn().mockRejectedValue(new Error('Offline'));
  vi.stubGlobal('fetch', fetchAudio);
  render(<WordContextNotes word="的" />);
  expect(fetchAudio).not.toHaveBeenCalled();

  const details = screen.getByText('Words in context').closest('details')!;
  details.open = true;
  fireEvent(details, new Event('toggle'));
  expect(await screen.findByText(glosses['的'])).toHaveAttribute('lang', 'vi');
  expect(details.querySelector('[lang="vi"].context-notes__translation')).toHaveTextContent('Đây là sách của tôi, kia là sách của bạn.');
  fireEvent.change(screen.getByRole('combobox', { name: 'Example' }), { target: { value: '1' } });
  expect(details.querySelector('.context-notes__pinyin')).toHaveTextContent(contexts[1].pinyin.replace('\n', ' '));
  expect(details.querySelector('.context-notes__translation')).toHaveTextContent('Bạn có trà không? Có, đây là trà của bạn.');
  expect(await screen.findByRole('button', { name: 'Retry audio' })).toBeVisible();
  expect(fetchAudio).toHaveBeenCalledTimes(2);
});

it('retries a failed recording and releases its audio URL on unmount', async () => {
  const createObjectURL = vi.fn(() => 'blob:lesson-recording');
  const revokeObjectURL = vi.fn();
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  });
  const fetchAudio = vi.fn()
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, blob: async () => new Blob(['clip'], { type: 'audio/mpeg' }) });
  vi.stubGlobal('fetch', fetchAudio);

  const { unmount } = render(<MandarinRecording src="/clip.mp3" label="Mandarin example" />);
  fireEvent.click(await screen.findByRole('button', { name: 'Retry audio' }));
  expect(await screen.findByLabelText('Mandarin example')).toHaveAttribute('src', 'blob:lesson-recording');
  expect(fetchAudio.mock.calls[0][1].signal.aborted).toBe(true);
  unmount();
  expect(fetchAudio.mock.calls[1][1].signal.aborted).toBe(true);
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:lesson-recording');
});
