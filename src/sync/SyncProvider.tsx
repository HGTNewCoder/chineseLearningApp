import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppState } from '../lib/storage';
import { reportError } from '../lib/monitoring';
import { ProgressProvider, useProgress } from '../state/ProgressContext';
import { getSupabase, isCloudEnabled } from './client';
import { mergeStates } from './merge';
import { fetchRemote, pushChanges } from './remote';

export type SyncStatus = 'local-only' | 'signed-out' | 'syncing' | 'synced' | 'offline' | 'error';

interface SyncApi {
  enabled: boolean;
  email: string | null;
  /** The name chosen at sign-up, or the Google profile name. */
  displayName: string | null;
  status: SyncStatus;
  lastSyncedAt: number | null;
  /** True after opening a password-reset link, until a new password is set. */
  recovering: boolean;
  logIn: (email: string, password: string) => Promise<void>;
  /** Creates an account. `confirmEmail` is true when the user must click a link in their inbox first. */
  signUp: (email: string, password: string, displayName: string) => Promise<{ confirmEmail: boolean }>;
  /** Leaves for Google's sign-in page; Google sends the user back to /account signed in. */
  signInWithGoogle: () => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  /** Emails a link that opens the app ready to set a new password. */
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  /** Signs out on this device and returns to guest progress. */
  signOut: () => Promise<void>;
  syncNow: () => void;
}

const SyncContext = createContext<SyncApi | null>(null);

/** Where confirmation and password-reset emails send people back to. */
const accountUrl = () => `${window.location.origin}${import.meta.env.BASE_URL}account`;

/** Supabase keeps the name we set at sign-up as `display_name`; Google fills `full_name` and `name`. */
function displayNameOf(session: Session | null): string | null {
  const meta = session?.user.user_metadata ?? {};
  for (const key of ['display_name', 'full_name', 'name']) {
    const value = meta[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

const PUSH_DELAY_MS = 800;
const REFRESH_MIN_INTERVAL_MS = 30_000;

/** Restore the session before selecting the progress saved for this browser. */
export function SyncProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null | undefined>(isCloudEnabled ? undefined : null);
  const [recoveryUserId, setRecoveryUserId] = useState<string | null>(null);
  const finishRecovery = useCallback(() => setRecoveryUserId(null), []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void getSupabase().then((sb) => {
      if (!active) return;
      if (!sb) {
        setSession(null);
        return;
      }
      setClient(sb);
      const { data } = sb.auth.onAuthStateChange((event, next) => {
        setSession(next);
        if (event === 'PASSWORD_RECOVERY') setRecoveryUserId(next?.user.id ?? null);
        if (event === 'SIGNED_OUT') finishRecovery();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }).catch((err: unknown) => {
      if (!active) return;
      reportError(err);
      setSession(null);
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [finishRecovery]);

  if (session === undefined) return <main className="page" role="status">Loading your progress…</main>;

  const userId = session?.user.id ?? null;
  return (
    <ProgressProvider key={userId ?? 'guest'} userId={userId}>
      <AccountSync
        client={client}
        session={session}
        recovering={userId !== null && userId === recoveryUserId}
        finishRecovery={finishRecovery}
      >
        {children}
      </AccountSync>
    </ProgressProvider>
  );
}

interface SyncScope {
  /** Only changes from this last known cloud state need to be uploaded. */
  synced: AppState | null;
  busy: boolean;
  lastFullSync: number;
}

function AccountSync({
  client,
  session,
  recovering,
  finishRecovery,
  children,
}: {
  client: SupabaseClient | null;
  session: Session | null;
  recovering: boolean;
  finishRecovery: () => void;
  children: ReactNode;
}) {
  const userId = session?.user.id ?? null;
  const { state, replaceState } = useProgress();
  const [status, setStatus] = useState<SyncStatus>(userId ? 'syncing' : isCloudEnabled ? 'signed-out' : 'local-only');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const scopeRef = useRef<SyncScope | null>(null);

  const syncProgress = useCallback(async (mode: 'full' | 'push') => {
    const scope = scopeRef.current;
    if (!client || !userId || !scope || scope.busy) return;
    const base = scope.synced;
    if (mode === 'push' && (!base || base === stateRef.current)) return;
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }

    scope.busy = true;
    setStatus('syncing');
    try {
      const remote = mode === 'full' ? await fetchRemote(client, userId) : base!;
      if (scope !== scopeRef.current) return;
      const local = stateRef.current;
      const next = mode === 'full' ? mergeStates(local, remote) : local;
      if (mode === 'full') {
        // Keep changes made while the server was responding.
        replaceState((current) => current === local ? next : mergeStates(current, next));
      }
      await pushChanges(client, userId, remote, next);
      if (scope !== scopeRef.current) return;
      scope.synced = next;
      const now = Date.now();
      if (mode === 'full') scope.lastFullSync = now;
      setLastSyncedAt(now);
      setStatus('synced');
    } catch (err) {
      if (scope !== scopeRef.current) return;
      setStatus(navigator.onLine ? 'error' : 'offline');
      if (navigator.onLine) reportError(err);
    } finally {
      scope.busy = false;
    }
  }, [client, userId, replaceState]);

  const fullSync = useCallback(() => void syncProgress('full'), [syncProgress]);

  // One scope per active account. Late network results cannot update a replacement scope.
  useEffect(() => {
    if (!userId) return;
    const scope: SyncScope = { synced: null, busy: false, lastFullSync: 0 };
    scopeRef.current = scope;
    fullSync();

    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - scope.lastFullSync > REFRESH_MIN_INTERVAL_MS) {
        fullSync();
      }
    };
    window.addEventListener('online', fullSync);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      scopeRef.current = null;
      window.removeEventListener('online', fullSync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [userId, fullSync]);

  // A completed upload also reschedules this if the progress changed during the upload.
  useEffect(() => {
    if (status !== 'synced' || state === scopeRef.current?.synced) return;
    const timer = setTimeout(() => void syncProgress('push'), PUSH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state, status, syncProgress]);

  const requireClient = useCallback(() => {
    if (!client) throw new Error('Accounts aren’t available right now. Try again in a moment.');
    return client;
  }, [client]);

  const logIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await requireClient().auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    [requireClient],
  );

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const { data, error } = await requireClient().auth.signUp({
        email,
        password,
        options: { emailRedirectTo: accountUrl(), data: { display_name: displayName } },
      });
      if (error) throw error;
      // No session means the project requires email confirmation first.
      return { confirmEmail: !data.session };
    },
    [requireClient],
  );

  const signInWithGoogle = useCallback(async () => {
    const { error } = await requireClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: accountUrl(), queryParams: { prompt: 'select_account' } },
    });
    if (error) throw error;
  }, [requireClient]);

  const updateDisplayName = useCallback(
    async (displayName: string) => {
      const { error } = await requireClient().auth.updateUser({ data: { display_name: displayName } });
      if (error) throw error;
    },
    [requireClient],
  );

  const sendPasswordReset = useCallback(
    async (email: string) => {
      const { error } = await requireClient().auth.resetPasswordForEmail(email, { redirectTo: accountUrl() });
      if (error) throw error;
    },
    [requireClient],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      const { error } = await requireClient().auth.updateUser({ password });
      if (error) throw error;
      finishRecovery();
    },
    [requireClient, finishRecovery],
  );

  const signOut = useCallback(async () => {
    const sb = requireClient();
    const scope = scopeRef.current;
    // Pending changes remain saved for this account even if the final upload fails.
    await syncProgress('push');
    if (scope !== scopeRef.current) return;
    const { error } = await sb.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }, [requireClient, syncProgress]);

  const api = useMemo<SyncApi>(
    () => ({
      enabled: isCloudEnabled,
      email: session?.user.email ?? null,
      displayName: displayNameOf(session),
      status,
      lastSyncedAt,
      recovering,
      logIn,
      signUp,
      signInWithGoogle,
      updateDisplayName,
      sendPasswordReset,
      updatePassword,
      signOut,
      syncNow: fullSync,
    }),
    [
      session,
      status,
      lastSyncedAt,
      recovering,
      logIn,
      signUp,
      signInWithGoogle,
      updateDisplayName,
      sendPasswordReset,
      updatePassword,
      signOut,
      fullSync,
    ],
  );

  return <SyncContext.Provider value={api}>{children}</SyncContext.Provider>;
}

export function useSync(): SyncApi {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error('useSync must be used inside <SyncProvider>');
  return ctx;
}
