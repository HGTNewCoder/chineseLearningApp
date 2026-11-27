import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { createInitialState, type AppState } from '../lib/storage';
import { useProgress } from '../state/ProgressContext';
import { getSupabase } from '../sync/client';
import { fetchRemote, pushChanges } from '../sync/remote';
import { SyncProvider, useSync } from '../sync/SyncProvider';

vi.mock('../lib/monitoring', () => ({ reportError: vi.fn() }));
vi.mock('../sync/client', () => ({ getSupabase: vi.fn(), isCloudEnabled: true }));
vi.mock('../sync/remote', () => ({ fetchRemote: vi.fn(), pushChanges: vi.fn() }));

const listeners = new Set<(event: AuthChangeEvent, session: Session | null) => void>();
const sessionFor = (id: string) => ({ user: { id, email: id + '@example.test', user_metadata: {} } }) as Session;
const emitAuth = (event: AuthChangeEvent, session: Session | null) => {
  for (const listener of listeners) listener(event, session);
};
const client = {
  auth: {
    onAuthStateChange: (listener: (event: AuthChangeEvent, session: Session | null) => void) => {
      listeners.add(listener);
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
    },
    signOut: vi.fn(async () => {
      emitAuth('SIGNED_OUT', null);
      return { error: null };
    }),
  },
} as unknown as SupabaseClient;

function ProgressView() {
  const progress = useProgress();
  const sync = useSync();
  return (
    <>
      <p>{sync.email ?? 'Guest'}</p>
      <p data-testid="sync-status">{sync.status}</p>
      <p data-testid="words">{Object.keys(progress.state.srs).join(', ')}</p>
      <button onClick={() => progress.completeLessonWord('lesson', sync.email ?? 'guest')}>Learn a word</button>
      <button onClick={() => void sync.signOut()}>Log out</button>
    </>
  );
}

async function start() {
  render(<StrictMode><SyncProvider><ProgressView /></SyncProvider></StrictMode>);
  await waitFor(() => expect(listeners.size).toBe(1));
  act(() => emitAuth('INITIAL_SESSION', null));
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.mocked(getSupabase).mockResolvedValue(client);
  vi.mocked(fetchRemote).mockImplementation(async () => createInitialState());
  vi.mocked(pushChanges).mockResolvedValue(undefined);
});

it('restores each account and guest save after switching, even if uploads fail', async () => {
  await start();
  fireEvent.click(screen.getByText('Learn a word'));
  expect(screen.getByTestId('words')).toHaveTextContent('guest');

  act(() => emitAuth('SIGNED_IN', sessionFor('first')));
  await waitFor(() => expect(screen.getByTestId('sync-status')).toHaveTextContent('synced'));
  expect(screen.getByTestId('words')).toBeEmptyDOMElement();
  fireEvent.click(screen.getByText('Learn a word'));
  vi.mocked(pushChanges).mockRejectedValueOnce(new Error('Upload failed'));
  fireEvent.click(screen.getByText('Log out'));
  expect(await screen.findByText('Guest')).toBeVisible();
  expect(screen.getByTestId('words')).toHaveTextContent(/^guest$/);

  act(() => emitAuth('SIGNED_IN', sessionFor('second')));
  expect(screen.getByTestId('words')).toBeEmptyDOMElement();
  fireEvent.click(screen.getByText('Learn a word'));
  expect(screen.getByTestId('words')).toHaveTextContent(/^second@example.test$/);

  act(() => emitAuth('SIGNED_IN', sessionFor('first')));
  expect(screen.getByTestId('words')).toHaveTextContent(/^first@example.test$/);
  await waitFor(() => expect(screen.getByTestId('sync-status')).toHaveTextContent('synced'));
  expect(pushChanges).toHaveBeenCalledWith(
    client,
    'first',
    expect.anything(),
    expect.objectContaining({ srs: { 'first@example.test': expect.anything() } }),
  );
});

it('discards a cloud response from a previously active account', async () => {
  let finishFirst!: (state: AppState) => void;
  const pendingFirst = new Promise<AppState>((resolve) => { finishFirst = resolve; });
  vi.mocked(fetchRemote).mockImplementation(async (_client, id) =>
    id === 'first' ? pendingFirst : createInitialState(),
  );
  await start();
  act(() => emitAuth('SIGNED_IN', sessionFor('first')));
  await waitFor(() => expect(fetchRemote).toHaveBeenCalledWith(client, 'first'));

  act(() => emitAuth('SIGNED_IN', sessionFor('second')));
  await waitFor(() => expect(screen.getByTestId('sync-status')).toHaveTextContent('synced'));
  const late = createInitialState();
  late.srs.previous = { box: 1, nextDue: 0, lastReviewed: null, reviews: 0, lapses: 0 };
  await act(async () => finishFirst(late));

  expect(screen.getByText('second@example.test')).toBeVisible();
  expect(screen.getByTestId('words')).toBeEmptyDOMElement();
  expect(vi.mocked(pushChanges).mock.calls.every(([, id]) => id === 'second')).toBe(true);
});
