import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useSync, type SyncStatus } from '../sync/SyncProvider';

const STATUS_TEXT: Record<SyncStatus, string> = {
  'local-only': 'Saved in this browser',
  'signed-out': 'Not logged in',
  syncing: 'Syncing…',
  synced: 'All progress synced',
  offline: 'Offline. Changes will sync when you’re back online.',
  error: 'Sync failed. We’ll retry automatically.',
};

export const MIN_PASSWORD = 8;
export const MAX_NAME = 40;

/** Checks a display name; returns an error sentence, or null when it's fine. */
export function nameProblem(name: string): string | null {
  if (!name.trim()) return 'Enter a display name.';
  if (name.trim().length > MAX_NAME) return `Keep your display name under ${MAX_NAME} characters.`;
  return null;
}

/** An error Supabase or Google put in the address after a failed Google sign-in, if any. */
function redirectError(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
  const description = params.get('error_description');
  return description ? authMessage(new Error(description)) : null;
}

/** Turns Supabase auth errors into plain sentences. */
export function authMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  const message = raw.toLowerCase();
  if (message.includes('invalid login credentials')) return 'Wrong email or password.';
  if (message.includes('email not confirmed')) return 'Confirm your email first: open the link we sent you, then log in.';
  if (message.includes('already registered')) return 'An account with this email already exists. Log in instead.';
  if (message.includes('rate limit') || message.includes('too many')) return 'Too many attempts. Wait a minute and try again.';
  if (message.includes('provider is not enabled') || message.includes('unsupported provider'))
    return 'Google sign-in isn’t turned on for this site yet. Use your email and password instead.';
  if (message.includes('access_denied') || message.includes('access denied')) return 'Google sign-in was cancelled.';
  if (message.includes('should be different')) return 'Choose a password different from your current one.';
  if (message.includes('password')) return raw;
  if (message.includes('fetch') || message.includes('network')) return 'Couldn’t reach the server. Check your connection.';
  return raw || 'Something went wrong. Please try again.';
}

type Mode = 'login' | 'signup' | 'forgot';

export function AccountPage() {
  const sync = useSync();

  if (!sync.enabled) {
    return (
      <section className="page account">
        <h1>Account</h1>
        <p className="muted">
          Accounts aren’t set up on this site, so your progress is saved in this browser only. Clearing site data or
          switching devices starts you over.
        </p>
      </section>
    );
  }

  if (sync.recovering) return <NewPasswordPage />;
  if (sync.email) return <SignedInPage />;
  return <AuthPage />;
}

/** Runs an async form action with a busy flag and a friendly error. */
function useAction(initialError?: () => string | null) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(authMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

function AuthPanel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="page account auth-page" aria-labelledby="auth-heading">
      <div className="auth-panel">
        <header className="auth-panel__heading">
          <div className="auth-panel__seal" aria-hidden="true">
            <span className="brand__seal" lang="zh-Hans">字</span>
          </div>
          <h1 id="auth-heading">{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

function AuthPage() {
  const sync = useSync();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<ReactNode>(null);
  const { busy, error, setError, run } = useAction(redirectError);

  const switchTo = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const moveTab = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: 'login' | 'signup';
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight':
        next = mode === 'login' ? 'signup' : 'login';
        break;
      case 'Home':
        next = 'login';
        break;
      case 'End':
        next = 'signup';
        break;
      default:
        return;
    }
    event.preventDefault();
    switchTo(next);
    event.currentTarget.querySelector<HTMLButtonElement>('#auth-tab-' + next)?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (mode === 'signup') {
      const problem =
        nameProblem(name) ??
        (password.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters for your password.` : null);
      if (problem) {
        setError(problem);
        return;
      }
    }
    run(async () => {
      if (mode === 'login') {
        await sync.logIn(address, password);
      } else if (mode === 'signup') {
        const { confirmEmail } = await sync.signUp(address, password, name.trim());
        if (confirmEmail) {
          setNotice(
            <>
              Almost done. We sent a confirmation link to <strong>{address}</strong>. Open it, then log in here.
            </>,
          );
          setPassword('');
          setMode('login');
        }
      } else {
        await sync.sendPasswordReset(address);
        setNotice(
          <>
            If an account exists for <strong>{address}</strong>, we’ve emailed a link to reset the password.
          </>,
        );
      }
    });
  };

  const title = mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create an account' : 'Reset your password';
  const description = mode === 'forgot'
    ? 'Enter your email to get a link to reset your password.'
    : 'Save your progress and continue on any device.';

  return (
    <AuthPanel title={title} description={description}>
      {mode !== 'forgot' && (
        <div className="auth-tabs" role="tablist" aria-label="Account" onKeyDown={moveTab}>
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={'auth-tab-' + tab}
              aria-controls="auth-panel-content"
              aria-selected={mode === tab}
              tabIndex={mode === tab ? 0 : -1}
              onClick={() => switchTo(tab)}
            >
              {tab === 'login' ? 'Log in' : 'Sign up'}
            </button>
          ))}
        </div>
      )}

      <div
        id="auth-panel-content"
        role={mode === 'forgot' ? undefined : 'tabpanel'}
        aria-labelledby={mode === 'forgot' ? undefined : 'auth-tab-' + mode}
      >
        {notice && (
          <p className="auth-notice" role="status">
            {notice}
          </p>
        )}

        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
            <label className="auth-form__field">
              <span>Display name</span>
              <input
                type="text"
                required
                maxLength={MAX_NAME}
                autoComplete="nickname"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}

          <label className="auth-form__field">
            <span>Email</span>
            <input
              type="email"
              required
              autoComplete={mode === 'login' ? 'username' : 'email'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          {mode !== 'forgot' && (
            <PasswordField
              label="Password"
              value={password}
              onChange={setPassword}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              hint={mode === 'signup' ? 'At least ' + MIN_PASSWORD + ' characters.' : undefined}
            />
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary auth-form__submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
          </button>

          {mode === 'login' && (
            <button type="button" className="link-button" onClick={() => switchTo('forgot')}>
              Forgot your password?
            </button>
          )}
          {mode === 'forgot' && (
            <button type="button" className="link-button" onClick={() => switchTo('login')}>
              ← Back to log in
            </button>
          )}
        </form>
      </div>
    </AuthPanel>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="auth-form__field">
      <span>{label}</span>
      <span className="password-input">
        <input
          type={visible ? 'text' : 'password'}
          required
          minLength={autoComplete === 'new-password' ? MIN_PASSWORD : undefined}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="password-input__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </span>
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

/** Shown after opening a password-reset email link. */
function NewPasswordPage() {
  const sync = useSync();
  const [password, setPassword] = useState('');
  const { busy, error, setError, run } = useAction();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
      return;
    }
    run(() => sync.updatePassword(password));
  };

  return (
    <AuthPanel title="Choose a new password">
      <form className="auth-form" onSubmit={submit}>
        <PasswordField
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD} characters.`}
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary auth-form__submit" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </AuthPanel>
  );
}

function SignedInPage() {
  const sync = useSync();
  const { busy, error, run } = useAction();
  return (
    <section className="page account">
      <h1>Account</h1>
      <div className="field">
        <p>
          Logged in as <strong>{sync.displayName ?? sync.email}</strong>
          {sync.displayName && <span className="muted"> · {sync.email}</span>}
        </p>
        <p className={`sync-status is-${sync.status}`} aria-live="polite">
          {STATUS_TEXT[sync.status]}
          {sync.lastSyncedAt && sync.status === 'synced' && (
            <span className="muted"> · {new Date(sync.lastSyncedAt).toLocaleTimeString()}</span>
          )}
        </p>
        <div className="button-row">
          <button className="btn" onClick={sync.syncNow} disabled={busy || sync.status === 'syncing'}>
            Sync now
          </button>
          <button className="btn btn-ghost" onClick={() => run(sync.signOut)} disabled={busy}>
            {busy ? 'Logging out…' : 'Log out'}
          </button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="hint">You’ll return to guest progress when you log out. Log back in to pick up where you left off.</p>
      </div>
      <DisplayNameSection />
      <PasswordSection />
    </section>
  );
}

function DisplayNameSection() {
  const sync = useSync();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const { busy, error, setError, run } = useAction();

  const save = (e: FormEvent) => {
    e.preventDefault();
    const problem = nameProblem(name);
    if (problem) {
      setError(problem);
      return;
    }
    run(async () => {
      await sync.updateDisplayName(name.trim());
      setEditing(false);
      setSaved(true);
    });
  };

  return (
    <div className="field">
      <h2>Display name</h2>
      {saved && !editing && (
        <p className="auth-notice" role="status">
          Display name updated.
        </p>
      )}
      {editing ? (
        <form className="auth-form" onSubmit={save}>
          <label className="auth-form__field">
            <span>Display name</span>
            <input
              type="text"
              required
              maxLength={MAX_NAME}
              autoComplete="nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="button-row auth-form__actions">
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save name'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p>{sync.displayName ?? <span className="muted">Not set</span>}</p>
          <button
            className="btn"
            onClick={() => {
              setName(sync.displayName ?? '');
              setEditing(true);
              setSaved(false);
              setError(null);
            }}
          >
            {sync.displayName ? 'Change display name' : 'Add a display name'}
          </button>
        </>
      )}
    </div>
  );
}

function PasswordSection() {
  const sync = useSync();
  const [changing, setChanging] = useState(false);
  const [password, setPassword] = useState('');
  const [saved, setSaved] = useState(false);
  const { busy, error, setError, run } = useAction();

  const changePassword = (e: FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
      return;
    }
    run(async () => {
      await sync.updatePassword(password);
      setPassword('');
      setChanging(false);
      setSaved(true);
    });
  };

  return (
    <div className="field">
      <h2>Password</h2>
      {saved && !changing && (
        <p className="auth-notice" role="status">
          Password updated.
        </p>
      )}
      {changing ? (
        <form className="auth-form" onSubmit={changePassword}>
          <PasswordField
            label="New password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            hint={`At least ${MIN_PASSWORD} characters.`}
          />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="button-row auth-form__actions">
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save password'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setChanging(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          className="btn"
          onClick={() => {
            setChanging(true);
            setSaved(false);
          }}
        >
          Change password
        </button>
      )}
    </div>
  );
}
