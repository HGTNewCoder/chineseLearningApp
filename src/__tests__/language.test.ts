import { courseCards, forLanguage, writingCards } from '../lib/language';

it('keeps writing cards, Chinese course cards and Korean cards apart', () => {
  const cards = { 学生: 1, 'zh:学生': 2, 'zh:lesson:to-be': 3, 'ko:학생': 4 };
  expect(writingCards(cards)).toEqual({ 学生: 1 });
  expect(courseCards(cards)).toEqual({ 'zh:学生': 2, 'zh:lesson:to-be': 3 });
  expect(forLanguage(cards, 'ko')).toEqual({ 'ko:학생': 4 });
});
