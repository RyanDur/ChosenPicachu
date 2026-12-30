import {maybe} from '@ryandur/sand';
import {streamTab} from '../streamTab';

// jsdom has no locks, and Node's are the same Web Locks a browser has
const {locks} = await vi.importActual<{locks: LockManager}>('node:worker_threads');

// a browser gives a lock in a task of its own, so a tab can leave after the lock is its and before it hears so
const heardLater = (beforeItHears: () => void = () => undefined) => new Proxy(locks, {
  get: (held, name) => (lockName: string, options: LockOptions, given: LockGrantedCallback<unknown>) =>
    Reflect.apply(Reflect.get(held, name), held, [lockName, options, async (lock: Lock | null) => {
      maybe(lock).map(beforeItHears);
      await Promise.resolve();
      return given(lock);
    }])
});

const aTab = (name: string, browser: {locks?: LockManager} = {locks}) => {
  const heard: string[] = [];
  const givingUp: (() => void)[] = [];
  const leaves = streamTab.follows({locks: browser.locks, name}, {
    follow: givesUpTheTurn => {
      givingUp.push(givesUpTheTurn);
      heard.push('follows');
      return () => void heard.push('stops');
    },
    waits: () => void heard.push('waits')
  });
  onTestFinished(leaves);
  return {heard, leaves, givesUpTheTurn: () => givingUp.forEach(givesUp => givesUp())};
};

describe('one tab following what Lichess sends', () => {
  test('should follow in the only tab', async () => {
    const {heard} = aTab('alone');

    await vi.waitFor(() => expect(heard).toEqual(['follows']));
  });

  test('should stop when the tab leaves', async () => {
    const {heard, leaves} = aTab('left');
    await vi.waitFor(() => expect(heard).toEqual(['follows']));

    leaves();

    expect(heard).toEqual(['follows', 'stops']);
  });

  test('should wait in a second tab following the same', async () => {
    const first = aTab('shared');
    const second = aTab('shared');
    const other = aTab('another');

    await vi.waitFor(() =>
      expect([first.heard, second.heard, other.heard]).toEqual([['follows'], ['waits'], ['follows']]));
  });

  test('should follow in the second tab once the first leaves', async () => {
    const first = aTab('handed on');
    const second = aTab('handed on');
    await vi.waitFor(() => expect([first.heard, second.heard]).toEqual([['follows'], ['waits']]));

    first.leaves();

    await vi.waitFor(() => expect(second.heard).toEqual(['waits', 'follows']));
  });

  test('should follow in the second tab once the first gives up its turn, and let the first leave later', async () => {
    const first = aTab('given away');
    const second = aTab('given away');
    await vi.waitFor(() => expect([first.heard, second.heard]).toEqual([['follows'], ['waits']]));

    first.givesUpTheTurn();

    await vi.waitFor(() => expect(second.heard).toEqual(['waits', 'follows']));
    first.leaves();
    expect(first.heard).toEqual(['follows', 'stops']);
  });

  test('should pass over a tab that left while it waited', async () => {
    const first = aTab('given up');
    const second = aTab('given up');
    const third = aTab('given up');
    await vi.waitFor(() =>
      expect([first.heard, second.heard, third.heard]).toEqual([['follows'], ['waits'], ['waits']]));
    second.leaves();

    first.leaves();

    await vi.waitFor(() => expect(third.heard).toEqual(['waits', 'follows']));
    expect(second.heard).toEqual(['waits']);
  });

  test('should not follow in a tab that left before the browser gave it the turn', async () => {
    const {heard, leaves} = aTab('left at once', {locks: heardLater()});
    leaves();

    const next = aTab('left at once', {locks: heardLater()});

    await vi.waitFor(() => expect(next.heard).toContain('follows'));
    expect(heard).toEqual([]);
  });

  test('should not follow in a tab that waited its turn and left before it heard the turn was its', async () => {
    const leaving: (() => void)[] = [];
    const first = aTab('left in the gap');
    const second = aTab('left in the gap', {locks: heardLater(() => leaving.forEach(leaves => leaves()))});
    leaving.push(second.leaves);
    await vi.waitFor(() => expect([first.heard, second.heard]).toEqual([['follows'], ['waits']]));
    const third = aTab('left in the gap');

    first.leaves();

    await vi.waitFor(() => expect(third.heard).toEqual(['waits', 'follows']));
    expect(second.heard).toEqual(['waits']);
  });

  test('should follow in every tab of a browser without locks', () => {
    const tabs = [aTab('unlocked', {}), aTab('unlocked', {})];

    expect(tabs.map(({heard}) => heard)).toEqual([['follows'], ['follows']]);
  });
});
