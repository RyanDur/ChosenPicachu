import {oneTab} from '../oneTab';

// jsdom has no locks, and Node's are the same Web Locks a browser has
const {locks} = await vi.importActual<{locks: LockManager}>('node:worker_threads');

const aTab = (game: string, browser: {locks?: LockManager} = {locks}) => {
  const heard: string[] = [];
  const leaves = oneTab.follows({locks: browser.locks, game}, () => {
    heard.push('follows');
    return () => void heard.push('stops');
  });
  onTestFinished(leaves);
  return {heard, leaves};
};

describe('one tab following a game', () => {
  test('should follow in the only tab', async () => {
    const {heard} = aTab('alone');

    await vi.waitFor(() => expect(heard).toEqual(['follows']));
  });

  test('should stop when the tab leaves the game', async () => {
    const {heard, leaves} = aTab('left');
    await vi.waitFor(() => expect(heard).toEqual(['follows']));

    leaves();

    expect(heard).toEqual(['follows', 'stops']);
  });

  test('should wait in a second tab on the same game', async () => {
    const first = aTab('shared');
    const second = aTab('shared');
    const other = aTab('another');

    await vi.waitFor(() => expect([first.heard, other.heard]).toEqual([['follows'], ['follows']]));

    expect(second.heard).toEqual([]);
  });

  test('should follow in the second tab once the first leaves', async () => {
    const first = aTab('handed on');
    const second = aTab('handed on');
    await vi.waitFor(() => expect(first.heard).toEqual(['follows']));

    first.leaves();

    await vi.waitFor(() => expect(second.heard).toEqual(['follows']));
  });

  test('should pass over a tab that left while it waited', async () => {
    const first = aTab('given up');
    const second = aTab('given up');
    const third = aTab('given up');
    await vi.waitFor(() => expect(first.heard).toEqual(['follows']));
    second.leaves();

    first.leaves();

    await vi.waitFor(() => expect(third.heard).toEqual(['follows']));
    expect(second.heard).toEqual([]);
  });

  test('should follow in every tab of a browser without locks', () => {
    const tabs = [aTab('unlocked', {}), aTab('unlocked', {})];

    expect(tabs.map(({heard}) => heard)).toEqual([['follows'], ['follows']]);
  });
});
