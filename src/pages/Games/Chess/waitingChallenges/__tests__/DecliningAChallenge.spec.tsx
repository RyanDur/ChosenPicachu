import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {sentChallenges} from '@components/lichess/__test_support';
import {waitingChallengeList} from '../WaitingChallengeList/__test_support/waitingChallengeList';
import {waitingChallenge} from '../WaitingChallengeList/WaitingChallenge/__test_support/waitingChallenge';
import {chessDashboard} from '../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {signIn} from '../../seat/__test_support/signIn';

const lichess = environment.lichessDomain;

const declined = 'You declined marco_egret’s challenge.';

const isChallenged = async (line = sentChallenges.waiting()) => {
  const streams = sentChallenges.streamsAt(lichess);
  const declining = sentChallenges.declinesAt(lichess);
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(Paths.games, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(line);
  return {streams, stream, declining, browser};
};

const declines = async () => {
  const challenged = await isChallenged();
  await waitingChallenge.presses('Decline');
  await challenged.declining.sentInAll(1);
  return challenged;
};

describe('declining a challenge', () => {
  test('should take the challenge away and say it was declined', async () => {
    const {declining} = await declines();

    await declining.takes();

    expect(await waitingChallengeList.announces(declined)).toBeVisible();
    expect(waitingChallengeList.areNone()).toBe(true);
    expect(declining.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should send no reason', async () => {
    const {declining} = await declines();

    await declining.takes();

    expect(declining.forms).toEqual(['']);
  });

  test('should say it was declined when Lichess takes the challenge back first', async () => {
    const {stream, declining} = await declines();

    stream.sends(sentChallenges.declined());
    await waitFor(() => expect(waitingChallengeList.areNone()).toBe(true));
    await declining.takes();

    expect(await waitingChallengeList.announces(declined)).toBeVisible();
  });

  test('should hold both answers while Lichess answers', async () => {
    await declines();

    expect(await waitingChallenge.button('Accept')).toHaveAttribute('aria-disabled', 'true');
    expect(await waitingChallenge.button('Decline')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should stay on the dashboard when the game starts somewhere else meanwhile', async () => {
    const {stream} = await declines();

    await waitingChallengeList.startsBeforeNextArrival(stream);

    expect(signIn.address()).not.toContain('games-board=Xe0KZgVJ');
  });

  test('should keep the challenge when Lichess does not answer', async () => {
    const {declining} = await declines();

    await declining.goesSilent();

    expect(await waitingChallenge.announces('Lichess did not answer. Try again.')).toBeVisible();
    expect(await waitingChallenge.button('Decline')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should say the challenge is gone when Lichess no longer has it', async () => {
    const {declining} = await declines();

    await declining.refuses(404);

    expect(await waitingChallengeList.announces('marco_egret’s challenge is no longer there.')).toBeVisible();
    expect(waitingChallengeList.areNone()).toBe(true);
  });

  test('should name a player without an account as another player', async () => {
    const {declining} = await isChallenged(sentChallenges.anonymous());
    await waitingChallenge.presses('Decline', 'Another player');

    await declining.takes();

    expect(await waitingChallengeList.announces('You declined another player’s challenge.')).toBeVisible();
  });

  test('should be offered for a game this site can’t play', async () => {
    const {declining} = await isChallenged(sentChallenges.waiting({speed: 'bullet'}));
    await waitingChallenge.presses('Decline');

    await declining.takes();

    expect(await waitingChallengeList.announces(declined)).toBeVisible();
  });
});

describe('an answer from Lichess for a player who has left', () => {
  test('should leave the next player’s challenges as they are', async () => {
    const {streams, declining, browser} = await declines();
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');
    const stream = await streams.opens(2);
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori', to: 'Grace'}));
    stream.sends(sentChallenges.waiting({id: 'cccccccc', from: 'tom_vale', to: 'Grace'}));
    await waitingChallenge.found('tom_vale');

    await declining.takes();

    await waitingChallenge.presses('Decline', 'iris_mori');
    await declining.sentInAll(2);
    await declining.takes();
    expect(await waitingChallengeList.announces('You declined iris_mori’s challenge.')).toBeVisible();
    expect(await waitingChallengeList.names()).toEqual(['tom_vale challenges you']);
  });
});

describe('declining a challenge with a reason', () => {
  const declinesSaying = async (reason: string) => {
    const challenged = await isChallenged();
    await waitingChallenge.declinesSaying(reason);
    await challenged.declining.sentInAll(1);
    return challenged.declining;
  };

  test('should tell the other player maybe later', async () => {
    const declining = await declinesSaying('Not now, maybe later');

    await declining.takes();

    expect(await waitingChallengeList.announces(
      'You declined marco_egret’s challenge, and they were told “maybe later”.')).toBeVisible();
    expect(declining.forms).toEqual(['reason=later']);
  });

  test('should tell the other player the clock is too fast', async () => {
    const declining = await declinesSaying('That clock is too fast for me');

    await declining.takes();

    expect(await waitingChallengeList.announces(
      'You declined marco_egret’s challenge, and they were told the clock is too fast for you.')).toBeVisible();
    expect(declining.forms).toEqual(['reason=tooFast']);
  });

  test('should tell the other player the clock is too slow', async () => {
    const declining = await declinesSaying('That clock is too slow for me');

    await declining.takes();

    expect(await waitingChallengeList.announces(
      'You declined marco_egret’s challenge, and they were told the clock is too slow for you.')).toBeVisible();
    expect(declining.forms).toEqual(['reason=tooSlow']);
  });

  test('should be held while Lichess answers', async () => {
    await declines();

    expect(await waitingChallenge.button('Decline with a reason')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('the focus after declining', () => {
  test('should go to Decline on the next challenge when that game can’t be played here', async () => {
    const {stream, declining} = await declines();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori', speed: 'bullet'}));
    await waitingChallenge.found('iris_mori');

    await declining.takes();

    await waitFor(async () => expect(await waitingChallenge.button('Decline', 'iris_mori')).toHaveFocus());
  });

  const threeWait = async () => {
    const challenged = await isChallenged();
    challenged.stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    challenged.stream.sends(sentChallenges.waiting({id: 'cccccccc', from: 'tom_vale'}));
    await waitingChallenge.found('tom_vale');
    return challenged;
  };

  test('should go on to the third challenge from the second', async () => {
    const {declining} = await threeWait();
    await waitingChallenge.presses('Decline', 'iris_mori');
    await declining.sentInAll(1);

    await declining.takes();

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'tom_vale')).toHaveFocus());
  });

  test('should go back to the second challenge from the third', async () => {
    const {declining} = await threeWait();
    await waitingChallenge.presses('Decline', 'tom_vale');
    await declining.sentInAll(1);

    await declining.takes();

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());
  });

  test('should go on to the next challenge after an earlier one is canceled', async () => {
    const {stream, declining} = await threeWait();
    stream.sends(sentChallenges.waiting({id: 'dddddddd', from: 'ana_lima'}));
    await waitingChallenge.found('ana_lima');
    await waitingChallenge.presses('Decline', 'iris_mori');
    await declining.sentInAll(1);
    stream.sends(sentChallenges.canceled());
    await waitFor(async () => expect(await waitingChallengeList.names()).toHaveLength(3));

    await declining.takes();

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'tom_vale')).toHaveFocus());
  });

  test('should go to the Play heading when there is no other', async () => {
    const {declining} = await declines();

    await declining.takes();

    await waitFor(() => expect(chessDashboard.playHeading()).toHaveFocus());
  });
});
