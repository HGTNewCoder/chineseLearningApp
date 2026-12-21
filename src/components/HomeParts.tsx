import type { CSSProperties } from 'react';
import { Icon } from './Icon';

/** "Good morning" and friends, from the local hour. */
export function greeting(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** Daily goal as a ring, with the streak underneath. */
export function GoalCard({ today, goal, streak, best }: { today: number; goal: number; streak: number; best: number }) {
  const pct = Math.min(100, Math.round((today / goal) * 100));
  const left = Math.max(0, goal - today);
  return (
    <article className="card goal-card">
      <div
        className="ring"
        style={{ '--p': pct } as CSSProperties}
        role="progressbar"
        aria-label="Daily goal"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(today, goal)}
      >
        <span className="ring__inner">
          <b>{today}</b>/{goal}
        </span>
      </div>
      <div>
        <h2>{left === 0 ? 'Daily goal reached' : 'Daily goal'}</h2>
        <p className="muted small">{left === 0 ? 'Nice work. Anything more is a bonus.' : `${left} more to reach today’s goal`}</p>
        <p className="streak">
          <Icon name="flame" />
          {streak > 0 ? `${streak}-day streak` : 'Start a streak today'}
        </p>
        {best > streak && <p className="muted small">Best: {best} days</p>}
      </div>
    </article>
  );
}

/** Three tilted tiles showing characters from the next lesson. */
export function Tiles({ chars, lang }: { chars: string[]; lang: string }) {
  return (
    <div className="continue__art" aria-hidden="true">
      {chars.slice(0, 3).map((c, i) => (
        <span key={i} className={`tile tile--${i + 1}`} lang={lang}>
          {c}
        </span>
      ))}
    </div>
  );
}
