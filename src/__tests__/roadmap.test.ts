import { describe, expect, it } from 'vitest';
import { CHINESE_COURSE } from '../data/chinese/source';
import { allStops, courseRoad, doneStops, laneX, levelToOpen } from '../lib/roadmap';

const road = (level: string, done: string[] = []) => courseRoad(CHINESE_COURSE, level, Object.fromEntries(done.map((id) => [id, {}])));
const levels = (done: string[] = []) => ['HSK 1', 'HSK 2'].map((name) => ({ name, units: road(name, done) }));
const lessonsOf = (level: string) => CHINESE_COURSE.units.filter((u) => u.level === level).flatMap((u) => u.lessons.map((l) => l.id));

describe('roadmap', () => {
  it('numbers units through the whole course', () => {
    expect(road('HSK 1')[0].label).toBe('Unit 1');
    expect(road('HSK 2')[0].label).toBe('Unit 8');
  });

  it('marks finished lessons and one lesson up next', () => {
    const [first, second, third] = lessonsOf('HSK 1');
    const stops = road('HSK 1', [first, third]).flatMap((u) => u.stops);
    expect(stops.slice(0, 4).map((s) => s.state)).toEqual(['done', 'next', 'done', 'open']);
    expect(stops.filter((s) => s.state === 'next').map((s) => s.id)).toEqual([second]);
  });

  it('mirrors the path in every other unit', () => {
    expect(laneX(0)).toBe(laneX(0, true));
    expect([laneX(2), laneX(2, true)]).toEqual([1, 0]);
  });

  it('opens the level being studied', () => {
    expect(levelToOpen(levels()).name).toBe('HSK 1');
    expect(levelToOpen(levels([lessonsOf('HSK 2')[0]])).name).toBe('HSK 2');
    expect(levelToOpen(levels(lessonsOf('HSK 1'))).name).toBe('HSK 2');
    const all = levels([...lessonsOf('HSK 1'), ...lessonsOf('HSK 2')]);
    expect(levelToOpen(all).name).toBe('HSK 2');
    expect(doneStops(all[0].units)).toBe(allStops(all[0].units));
  });
});
