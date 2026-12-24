import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QuizRunner } from '../components/QuizRunner';
import { getHangulItem } from '../lib/hangul';
import type { Question } from '../lib/hangulQuiz';
import { getCourseLesson, KOREAN_COURSE } from '../lib/koreanCourse';
import { fill } from '../lib/koreanLesson';
import { exerciseQuestion, orderQuestion } from '../lib/courseQuiz';

const question = (id: string, options: string[]): Question => {
  const item = getHangulItem(id)!;
  return { kind: 'read', item, answer: item.roman, options };
};

function setup() {
  const onAnswer = vi.fn();
  const onFinish = vi.fn();
  const questions = [question('ko:ㅏ', ['a', 'eo', 'o', 'u']), question('ko:ㅓ', ['a', 'eo', 'o', 'u'])];
  render(
    <MemoryRouter>
      <QuizRunner questions={questions} label="Unit 1" exitTo="/ko" onAnswer={onAnswer} onFinish={onFinish} />
    </MemoryRouter>,
  );
  return { onAnswer, onFinish };
}

it('brings a missed question back once and finishes with the first-try score', () => {
  const { onAnswer, onFinish } = setup();

  fireEvent.click(screen.getByRole('button', { name: 'o' }));
  expect(screen.getByRole('status')).toHaveTextContent('Not quite');
  expect(screen.getByRole('status')).toHaveTextContent('come back at the end');
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  fireEvent.click(screen.getByRole('button', { name: 'eo' }));
  expect(screen.getByRole('status')).toHaveTextContent('Correct');
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  // ㅏ again, now third of three.
  expect(screen.getByText('3 / 3')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'a' }));
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  expect(onAnswer).toHaveBeenCalledTimes(2);
  expect(onAnswer.mock.calls.map(([q, right]) => [q.item.id, right])).toEqual([
    ['ko:ㅏ', false],
    ['ko:ㅓ', true],
  ]);
  expect(onFinish).toHaveBeenCalledWith({ correct: 1, total: 2 });
});

it('answers with the number keys', () => {
  const { onAnswer } = setup();
  fireEvent.keyDown(window, { key: '1' });
  expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ answer: 'a' }), true);
  expect(screen.getByRole('button', { name: 'a' })).toBeDisabled();
});

it('builds a word from syllable tiles and can take a tile back', () => {
  const item = getHangulItem('ko:ㅠ')!;
  const spell: Question = {
    kind: 'spell',
    item,
    answer: '우유',
    word: { word: '우유', roman: 'uyu', meaning: 'milk' },
    options: ['유', '나', '우', '라'],
  };
  const onAnswer = vi.fn();
  render(
    <MemoryRouter>
      <QuizRunner questions={[spell]} label="Unit 2" exitTo="/ko" onAnswer={onAnswer} onFinish={vi.fn()} />
    </MemoryRouter>,
  );
  expect(screen.getByRole('heading', { name: 'Build the word' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /나/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Take back' }));
  expect(screen.getByRole('button', { name: /나/ })).toBeEnabled();

  fireEvent.click(screen.getByRole('button', { name: /우/ }));
  fireEvent.click(screen.getByRole('button', { name: /유/ }));
  expect(onAnswer).toHaveBeenCalledWith(spell, true);
  expect(screen.getByRole('status')).toHaveTextContent('Correct');
  expect(screen.getByRole('status')).toHaveTextContent('means “milk”');
});

describe('beginner course questions', () => {
  const lesson = getCourseLesson('i-am')!;
  const render1 = (q: Question) => {
    const onAnswer = vi.fn();
    render(
      <MemoryRouter>
        <QuizRunner questions={[q]} label="Lesson" exitTo="/ko" onAnswer={onAnswer} onFinish={vi.fn()} />
      </MemoryRouter>,
    );
    return onAnswer;
  };

  it('fills a blank and shows the finished sentence', () => {
    const q = exerciseQuestion(lesson, fill('저는 학생___.', 'I am a student.', ['이에요', '예요']), () => 0.5);
    const onAnswer = render1(q);
    expect(screen.getByRole('heading', { name: 'Fill in the blank' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '이에요' }));
    expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ kind: 'fill' }), true);
    expect(screen.getByRole('status')).toHaveTextContent('저는 학생이에요.');
    expect(screen.getByRole('status')).toHaveTextContent('I am a student.');
  });

  it('puts words in order with tiles', () => {
    const q = { ...orderQuestion(KOREAN_COURSE, lesson, { text: '저는 베트남 사람이에요.', en: 'I am Vietnamese.' })!, options: ['사람이에요', '저는', '베트남'] };
    const onAnswer = render1(q);
    expect(screen.getByRole('heading', { name: 'Put the words in order' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /저는/ }));
    fireEvent.click(screen.getByRole('button', { name: /베트남/ }));
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.click(screen.getByRole('button', { name: /베트남/ }));
    fireEvent.click(screen.getByRole('button', { name: /사람이에요/ }));
    expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ kind: 'order' }), true);
    expect(screen.getByRole('status')).toHaveTextContent('Correct');
  });
});
