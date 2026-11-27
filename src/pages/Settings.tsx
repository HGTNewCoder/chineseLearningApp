import { useState } from 'react';
import { Link } from 'react-router-dom';
import { setPenOnly, usePenOnly } from '../lib/pen';
import { setThemeChoice, useThemeChoice, type ThemeChoice } from '../lib/theme';
import { useProgress } from '../state/ProgressContext';
import { useSync } from '../sync/SyncProvider';

const LENIENCY_LABELS: Record<string, string> = { '0.6': 'Strict', '1': 'Normal', '1.4': 'Relaxed' };
const THEME_LABELS: Record<ThemeChoice, string> = { system: 'Match device', light: 'Light', dark: 'Dark' };

export function SettingsPage() {
  const { state, updateSettings, resetProgress } = useProgress();
  const { settings } = state;
  const sync = useSync();
  const penOnly = usePenOnly();
  const themeChoice = useThemeChoice();
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <section className="page settings">
      <h1>
        Settings<span className="h-zh" lang="zh-Hans" aria-hidden="true">设置</span>
      </h1>

      <fieldset className="field">
        <legend>Stroke checking</legend>
        <div className="segmented" role="radiogroup" aria-label="Stroke checking strictness">
          {Object.entries(LENIENCY_LABELS).map(([value, label]) => (
            <button
              key={value}
              role="radio"
              aria-checked={settings.leniency === Number(value)}
              className={settings.leniency === Number(value) ? 'is-active' : ''}
              onClick={() => updateSettings({ leniency: Number(value) })}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="hint">How closely your strokes must match the real shape.</p>
      </fieldset>

      <fieldset className="field">
        <legend>Hints when writing from memory</legend>
        <select
          value={settings.hintAfterMisses === false ? 'off' : String(settings.hintAfterMisses)}
          onChange={(e) => updateSettings({ hintAfterMisses: e.target.value === 'off' ? false : Number(e.target.value) })}
        >
          <option value="1">After 1 miss</option>
          <option value="2">After 2 misses</option>
          <option value="3">After 3 misses</option>
          <option value="off">Never</option>
        </select>
      </fieldset>

      <fieldset className="field">
        <legend>Display</legend>
        <div className="segmented" role="radiogroup" aria-label="Appearance">
          {(Object.keys(THEME_LABELS) as ThemeChoice[]).map((value) => (
            <button
              key={value}
              role="radio"
              aria-checked={themeChoice === value}
              className={themeChoice === value ? 'is-active' : ''}
              onClick={() => setThemeChoice(value)}
            >
              {THEME_LABELS[value]}
            </button>
          ))}
        </div>
        <p className="hint">Light or dark colours. Also switch with the sun and moon button at the top.</p>
        <label className="checkbox">
          <input type="checkbox" checked={settings.showGrid} onChange={(e) => updateSettings({ showGrid: e.target.checked })} />
          Show practice grid (米字格)
        </label>
      </fieldset>

      <fieldset className="field">
        <legend>Apple Pencil</legend>
        <label className="checkbox">
          <input type="checkbox" checked={penOnly} onChange={(e) => setPenOnly(e.target.checked)} />
          Write with Apple Pencil only
        </label>
        <p className="hint">
          Ignores fingers and a resting palm on the writing box, so you can lean your hand on the screen. Turns on by
          itself the first time you write with a Pencil. Applies to this device only.
        </p>
      </fieldset>

      <fieldset className="field">
        <legend>Daily goal</legend>
        <select
          value={settings.dailyGoal}
          onChange={(e) => updateSettings({ dailyGoal: Number(e.target.value) })}
          aria-label="Words per day"
        >
          {[5, 10, 20, 30, 50].map((n) => (
            <option key={n} value={n}>
              {n} words a day
            </option>
          ))}
        </select>
        <p className="hint">Reviews and newly learned words both count.</p>
      </fieldset>

      <fieldset className="field">
        <legend>Progress</legend>
        <p className="hint">
          {sync.email ? (
            <>Synced to {sync.email}. Resetting erases progress on all your devices.</>
          ) : (
            <>
              Progress is saved in this browser only.
              {sync.enabled && (
                <>
                  {' '}
                  <Link to="/account">Log in</Link> to back it up.
                </>
              )}
            </>
          )}
        </p>
        {confirmingReset ? (
          <div className="button-row">
            <button
              className="btn btn-danger"
              onClick={() => {
                resetProgress();
                setConfirmingReset(false);
              }}
            >
              Yes, erase all progress
            </button>
            <button className="btn" onClick={() => setConfirmingReset(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="btn" onClick={() => setConfirmingReset(true)}>
            Reset progress…
          </button>
        )}
      </fieldset>
    </section>
  );
}
