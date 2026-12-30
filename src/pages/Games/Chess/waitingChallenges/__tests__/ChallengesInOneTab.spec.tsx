import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {tabFromBeforeThePublish} from '@__test_support/tabFromBeforeThePublish';
import {environment} from '@transport';
import {sentChallenges} from '@components/lichess/__test_support';
import {waitingChallengeList} from '../WaitingChallengeList/__test_support/waitingChallengeList';
import {chessDashboard} from '../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {signIn} from '../../seat/__test_support/signIn';

// jsdom has no locks, and Node's are the same Web Locks a browser has
const {locks} = await vi.importActual<{locks: LockManager}>('node:worker_threads');

const elsewhere = 'Challenges arrive in the other tab where this site is open.';

const signedIn = () => {
  const streams = sentChallenges.streamsAt(environment.lichessDomain);
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const opensATab = () => signIn.gamesAt(Paths.games, page => ({...page, navigator: {locks}}), browser);
  return {streams, opensATab};
};

describe('challenges with this site open in two tabs', () => {
  test('should say in the second tab that they arrive in the other', async () => {
    const {streams, opensATab} = signedIn();
    const first = opensATab();
    await streams.live();
    expect(chessDashboard.saysIfAny(elsewhere)).not.toBeInTheDocument();
    first.goesToTheBackground();

    opensATab();

    expect(await chessDashboard.says(elsewhere)).toBeVisible();
    expect(streams.timesOpened()).toBe(1);
  });

  test('should leave them to a tab open since before the site was published', async () => {
    await tabFromBeforeThePublish.holds(locks, 'chess-challenges:ryan_d');
    const {streams, opensATab} = signedIn();

    opensATab();

    expect(await chessDashboard.says(elsewhere)).toBeVisible();
    expect(streams.timesOpened()).toBe(0);
  });

  test('should arrive in the second tab once the first closes', async () => {
    const {streams, opensATab} = signedIn();
    const first = opensATab();
    const heard = await streams.live();
    first.goesToTheBackground();
    opensATab();
    await chessDashboard.says(elsewhere);

    first.closes();

    await waitFor(async () => expect(await streams.live()).not.toBe(heard));
    (await streams.live()).sends(sentChallenges.waiting());
    expect(await waitingChallengeList.names()).toEqual(['marco_egret challenges you']);
    expect(chessDashboard.saysIfAny(elsewhere)).not.toBeInTheDocument();
  });
});
