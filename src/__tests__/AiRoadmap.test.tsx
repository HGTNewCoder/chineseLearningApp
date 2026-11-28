import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import topics from '../data/ai-roadmap.json';
import { loadState } from '../lib/storage';
import { AiRoadmapPage } from '../pages/AiRoadmap';
import { ProgressProvider } from '../state/ProgressContext';

vi.mock('../components/WordWriter', () => ({
  WordWriter: ({ hanzi }: { hanzi: string }) => <div aria-label="Tracing characters">{hanzi}</div>,
}));
vi.mock('../components/MandarinRecording', () => ({
  MandarinRecording: ({ label }: { label: string }) => <audio aria-label={label} />,
}));

function open(path = '/roadmap/ai') {
  render(<MemoryRouter initialEntries={[path]}><ProgressProvider><AiRoadmapPage /></ProgressProvider></MemoryRouter>);
}

beforeEach(() => localStorage.clear());

it('opens a topic, shows Vietnamese explanations and traces just the Chinese characters', () => {
  open();
  fireEvent.click(screen.getByRole('link', { name: /Transformers and attention/ }));
  expect(screen.getByText(/Kiến trúc Transformer dùng/)).toHaveAttribute('lang', 'vi');
  fireEvent.click(screen.getByRole('button', { name: 'Trace characters' }));
  expect(screen.getByLabelText('Tracing characters')).toHaveTextContent(/^架构$/);
  fireEvent.change(screen.getByLabelText('Study term'), { target: { value: '1' } });
  expect(screen.getByRole('heading', { name: '自注意力' })).toBeVisible();
  expect(screen.getByLabelText('Mandarin pronunciation of Self-attention')).toBeVisible();
  expect(screen.queryByLabelText('Tracing characters')).not.toBeInTheDocument();
});

it('repeats a missed term and persists correctly recalled terms without changing HSK progress', () => {
  const topic = topics[1];
  open('/roadmap/ai?topic=' + topic.id);
  fireEvent.click(screen.getByRole('button', { name: 'Practice recall' }));
  const first = screen.getByRole('heading', { level: 2 }).textContent;
  const wrong = topic.terms.find((term) => term.english !== first)!;
  fireEvent.click(screen.getByRole('button', { name: wrong.hanzi }));
  expect(screen.getByRole('status')).toHaveTextContent('another try');
  expect(loadState().lessons[topic.id]).toBeUndefined();
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  for (let index = 0; index < topic.terms.length; index++) {
    const prompt = screen.getByRole('heading', { level: 2 }).textContent;
    if (index === topic.terms.length - 1) expect(prompt).toBe(first);
    const word = topic.terms.find((term) => term.english === prompt)!;
    fireEvent.click(screen.getByRole('button', { name: word.hanzi }));
    expect(screen.getByRole('status')).toHaveTextContent('Correct.');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  }
  expect(screen.getByRole('heading', { name: 'Topic complete' })).toBeVisible();
  const state = loadState();
  expect(state.lessons[topic.id].completedWordIds.sort()).toEqual(topic.terms.map((t) => t.hanzi).sort());
  expect(state.srs).toEqual({});
  expect(state.activity).toEqual({});
  fireEvent.click(screen.getByRole('link', { name: 'Next topic' }));
  expect(screen.getByRole('heading', { name: /Transformers and attention/ })).toBeVisible();
});
