import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {playersAccess, sentChallenges} from '@components/lichess/__test_support';
import {waitingChallengeList} from '../WaitingChallengeList/__test_support/waitingChallengeList';
import {waitingChallenge} from '../WaitingChallengeList/WaitingChallenge/__test_support/waitingChallenge';
import {challengeArrival} from '../__test_support/challengeArrival';
import {playersTime} from '../../__test_support/playersTime';
import {signIn} from '../../seat/__test_support/signIn';

const {millisecondsInSecond} = timeLengths;

const behind = 'Lichess did not answer, so challenges may be missing here. This page keeps asking.';

const opens = async (at: string = Paths.games) => {
  const {time, ...steps} = playersTime.stepped();
  const streams = sentChallenges.streamsAt(environment.lichessDomain);
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const visit = signIn.gamesAt(at, signIn.asItIs, browser, time);
  return {streams, stream: await streams.live(), visit, ...steps};
};

type Opened = Awaited<ReturnType<typeof opens>>;

const openedAgain = async ({streams, passes, waitStarts}: Opened, after: number) => {
  const timesOpened = streams.timesOpened();
  await waitStarts(after);
  await passes(after - 1);
  expect(streams.timesOpened()).toBe(timesOpened);
  await passes(1);
  await waitFor(() => expect(streams.timesOpened()).toBe(timesOpened + 1));
  return streams.live();
};

const graceTakesSeat = async ({streams, visit}: Pick<Opened, 'streams' | 'visit'>): Promise<void> => {
  signIn.keptByAnotherTab(visit, 'Grace', 'lio_another');
  await signIn.player('Grace');
  (await streams.opens(2)).sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori', to: 'Grace'}));
};

describe('a challenge waiting for the player', () => {
  test('should say who sent it and the game they propose', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.waiting());

    expect(await waitingChallenge.tags('marco_egret'))
      .toEqual(['online', 'you play black', '10 minutes each, plus 5 seconds a move']);
    expect(await waitingChallenge.board()).toBe('A board set up for a new game, with your color at the bottom');
  });

  test('should be counted on the Games tab', async () => {
    const {stream} = await opens(`${Paths.games}?games-tab=friends`);

    stream.sends(sentChallenges.waiting());

    expect(await waitingChallengeList.gamesTab('Games, 1 challenge waiting')).toBeVisible();
  });

  test('should stand with the others in the order they came', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.waiting());
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));

    expect(await waitingChallengeList.gamesTab('Games, 2 challenges waiting')).toBeVisible();
    expect(await waitingChallengeList.names()).toEqual(['marco_egret challenges you', 'iris_mori challenges you']);
  });

  test('should say a rated game is rated', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.waiting({isRated: true}));

    expect(await waitingChallenge.tags()).toContain('rated');
  });

  test('should not give away the color Lichess drew', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.waiting({isDrawn: true}));

    expect(await waitingChallenge.tags()).toContain('you play either');
    expect(await waitingChallenge.board()).toBe('A board set up for a new game');
  });

  test('should be from another player when they have no account', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.anonymous());

    expect(await waitingChallengeList.names()).toEqual(['Another player challenges you']);
  });

  test('should leave when the other player cancels it', async () => {
    const {stream} = await opens();
    stream.sends(sentChallenges.waiting());
    await waitingChallenge.found();

    stream.sends(sentChallenges.canceled());

    await waitFor(() => expect(waitingChallengeList.areNone()).toBe(true));
    expect(await waitingChallengeList.gamesTab('Games')).toBeVisible();
  });

  test('should leave when the player signs out', async () => {
    const {stream} = await opens();
    stream.sends(sentChallenges.waiting());
    await waitingChallenge.found();
    playersAccess.taken();

    await signIn.opensAccount();
    await signIn.signsOut();

    await waitFor(() => expect(waitingChallengeList.areNone()).toBe(true));
  });

  test('should be the new player’s when someone else takes the seat', async () => {
    const {streams, stream, visit} = await opens();
    stream.sends(sentChallenges.waiting());
    await waitingChallenge.found();

    await graceTakesSeat({streams, visit});

    expect(await waitingChallengeList.names()).toEqual(['iris_mori challenges you']);
    expect(streams.tokens).toEqual(['Bearer lio_madeUp', 'Bearer lio_another']);
  });

  test('should not be shown to the next player who signs in, whose challenges are listened for once', async () => {
    const {stream, streams, visit} = await opens();
    stream.sends(sentChallenges.waiting());
    await waitingChallenge.found();
    signIn.signsOutInAnotherTab(visit);
    await signIn.opener();

    await graceTakesSeat({streams, visit});

    expect(await waitingChallengeList.names()).toEqual(['iris_mori challenges you']);
    expect(streams.tokens).toEqual(['Bearer lio_madeUp', 'Bearer lio_another']);
  });
});

describe('hearing that a challenge arrives', () => {
  test('should be said when it arrives while the page is open', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.arriving());

    expect(await challengeArrival.announces('marco_egret challenges you.')).toBeInTheDocument();
  });

  test('should be said again when the same player sends another', async () => {
    const {stream} = await opens();
    stream.sends(sentChallenges.arriving());
    const firstSaid = await challengeArrival.announces('marco_egret challenges you.');

    stream.sends(sentChallenges.arriving({id: 'bbbbbbbb'}));

    expect(await waitingChallengeList.gamesTab('Games, 2 challenges waiting')).toBeVisible();
    expect(await challengeArrival.announces('marco_egret challenges you.')).not.toBe(firstSaid);
  });

  test('should not be said of one that was waiting already', async () => {
    const {stream} = await opens();

    stream.sends(sentChallenges.waiting());

    await waitingChallenge.found();
    expect(await challengeArrival.saysIfAny('marco_egret challenges you.')).not.toBeInTheDocument();
  });
});

describe('challenges when Lichess stops answering', () => {
  const losesStreamTwice = async () => {
    const opened = await opens();
    opened.stream.sends(sentChallenges.waiting());
    await waitingChallenge.found();
    opened.stream.breaks();
    const second = await openedAgain(opened, millisecondsInSecond);
    expect(await waitingChallengeList.saysIfAny(behind)).not.toBeInTheDocument();
    second.breaks();
    await waitingChallengeList.says(behind);
    return opened;
  };

  test('should stay, and the page say some may be missing, once a second try fails', async () => {
    await losesStreamTwice();

    expect(await waitingChallenge.found()).toBeVisible();
  });

  test('should no longer say so once Lichess answers', async () => {
    const opened = await losesStreamTwice();

    (await openedAgain(opened, 2 * millisecondsInSecond)).staysOpen();

    await waitFor(async () => expect(await waitingChallengeList.saysIfAny(behind)).not.toBeInTheDocument());
  });
});
