import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {tabKey} from '@__test_support/tabKey';
import {environment} from '@transport';
import {lichessGame, sentChallenges} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {waitingChallengeList} from '../WaitingChallengeList/__test_support/waitingChallengeList';
import {waitingChallenge} from '../WaitingChallengeList/WaitingChallenge/__test_support/waitingChallenge';
import {gameMenu} from '../../gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {playersTime} from '../../__test_support/playersTime';
import {signIn} from '../../seat/__test_support/signIn';
import {movesCard} from '../../ChessGame/MovesCard/__test_support/movesCard';

const lichess = environment.lichessDomain;

const marcosGame = 'games-board=Xe0KZgVJ';

const gone = 'marco_egret’s challenge is no longer there.';

const isChallenged = async (sent: Parameters<typeof sentChallenges.waiting>[0] = {}) => {
  const {time, passes} = playersTime.stepped();
  const streams = sentChallenges.streamsAt(lichess);
  const accepting = sentChallenges.acceptsAt(lichess);
  const games = lichessGame.streamsAt(lichess);
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const {page} = signIn.gamesAt(Paths.games, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(sentChallenges.waiting(sent));
  await waitingChallenge.found();
  return {streams, stream, accepting, games, browser, page, passes};
};

const accepts = async () => {
  const challenged = await isChallenged();
  await waitingChallenge.presses('Accept');
  await challenged.accepting.sentInAll(1);
  return challenged;
};

const isInGame = () => waitFor(() => expect(signIn.address()).toContain(marcosGame));

const goesBack = async () => {
  await gameMenu.follow('Back to the dashboard');
  await waitFor(() => expect(signIn.address()).not.toContain(marcosGame));
};

describe('accepting a challenge', () => {
  test('should open the game, with the color that was left to the player', async () => {
    const {accepting, games} = await accepts();

    await accepting.takes();

    await isInGame();
    (await games.live()).sends(lichessGame.full('', {
      side: 'black', opponent: {id: 'marco_egret', name: 'marco_egret'}
    }));
    expect(await movesCard.says(/You play black\.$/)).toBeVisible();
    expect(accepting.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should be asked only once while Lichess answers', async () => {
    const {accepting, games} = await accepts();

    await waitingChallenge.presses('Accept');

    expect(await waitingChallenge.button('Accept')).toHaveAttribute('aria-disabled', 'true');
    await accepting.takes();
    await games.live();
    expect(accepting.sent).toHaveLength(1);
  });

  test('should leave every other Accept unpressable while Lichess answers one', async () => {
    const {stream, accepting, games} = await accepts();
    stream.sends(sentChallenges.waiting({id: 'f1sT2aVr', from: 'iris_mori'}));
    expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveAttribute('aria-disabled', 'true');

    await waitingChallenge.presses('Accept', 'iris_mori');

    await accepting.takes();
    await games.live();
    expect(accepting.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should open the game as soon as it starts, and not again when Lichess answers', async () => {
    const {stream, accepting, games, passes} = await accepts();

    stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));
    await isInGame();
    (await games.live()).sends(lichessGame.full('', {side: 'black'}));
    await goesBack();
    await accepting.takes();
    await passes(1);

    expect(waitingChallengeList.areNone()).toBe(true);
    expect(signIn.address()).not.toContain(marcosGame);
  });

  test('should not open the game again when it starts after Lichess answered', async () => {
    const {stream, accepting, games} = await accepts();

    await accepting.takes();
    await isInGame();
    (await games.live()).sends(lichessGame.full('', {side: 'black'}));
    await goesBack();
    stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));

    expect(await waitingChallengeList.names()).toEqual(['iris_mori challenges you']);
    expect(signIn.address()).not.toContain(marcosGame);
  });

  test('should not open the game again when the player signs out and back in', async () => {
    const {streams, accepting, games, browser} = await accepts();
    await accepting.takes();
    await isInGame();
    (await games.live()).sends(lichessGame.full('', {side: 'black'}));
    await goesBack();

    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    await signIn.player('Ryan_D');

    (await streams.opens(2)).sends(sentChallenges.waiting({id: 'f1sT2aVr', from: 'iris_mori'}));
    expect(await waitingChallenge.found('iris_mori')).toBeVisible();
    expect(signIn.address()).not.toContain(marcosGame);
  });

  test('should stay on the dashboard when the player accepts it somewhere else', async () => {
    const {stream} = await isChallenged();

    await waitingChallengeList.startsBeforeNextArrival(stream);

    expect(signIn.address()).not.toContain(marcosGame);
  });

  test('should say the challenge is gone when Lichess no longer has it', async () => {
    const {accepting} = await accepts();

    await accepting.refuses(404);

    expect(await waitingChallengeList.announces(gone)).toBeVisible();
    expect(waitingChallengeList.areNone()).toBe(true);
  });

  test('should keep the challenge when Lichess is busy', async () => {
    const {accepting} = await accepts();

    await accepting.refuses(429);

    expect(await waitingChallenge.announces('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(await waitingChallenge.button('Accept')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should open the game that starts though Lichess did not answer', async () => {
    const {stream, accepting} = await accepts();
    await accepting.goesSilent();
    expect(await waitingChallenge.announces('Lichess did not answer. Try again.')).toBeVisible();

    stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));

    await isInGame();
  });

  test('should end the sign-in when Lichess refuses it', async () => {
    const {accepting} = await accepts();

    await accepting.refuses(401);

    expect(await banners.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(waitingChallengeList.areNone()).toBe(true);
  });
});

describe('a challenge this site can’t play', () => {
  test('should say a game too fast for this site can be accepted on Lichess', async () => {
    await isChallenged({speed: 'bullet'});

    expect(await waitingChallenge.says('This game is too fast to play here. You can accept it on Lichess.'))
      .toBeVisible();
    expect(await waitingChallenge.buttonNames()).not.toContain('Accept');
  });

  test('should say a game that is not standard chess can’t be played here', async () => {
    await isChallenged({variant: 'chess960'});

    expect(await waitingChallenge.says('This game is not standard chess, so it can’t be played here.'))
      .toBeVisible();
    expect(await waitingChallenge.buttonNames()).not.toContain('Accept');
  });
});

describe('the focus when a challenge leaves', () => {
  test('should go to the next challenge', async () => {
    const {stream, accepting} = await accepts();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    await waitingChallenge.found('iris_mori');

    await accepting.refuses(404);

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());
  });

  test('should go to the Play heading when there is no other', async () => {
    const {stream} = await accepts();

    stream.sends(sentChallenges.canceled());

    await waitFor(() => expect(chessDashboard.playHeading()).toHaveFocus());
  });

  test('should go to the next challenge when the one that has it is taken back', async () => {
    const {stream} = await isChallenged();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    await waitingChallenge.found('iris_mori');
    await tabKey.to(await waitingChallenge.button('Accept'));

    stream.sends(sentChallenges.canceled());

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());
    expect(await waitingChallengeList.names()).toEqual(['iris_mori challenges you']);
  });

  test('should go to the next challenge for a player who has gone to another window', async () => {
    const {stream, page} = await isChallenged();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    await waitingChallenge.found('iris_mori');
    await tabKey.to(await waitingChallenge.button('Accept'));
    page.losesReaderToAnotherWindow();

    stream.sends(sentChallenges.canceled());

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());
  });

  test('should go on again when the next challenge leaves too, for a player still in another window', async () => {
    const {stream, page} = await isChallenged();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    stream.sends(sentChallenges.waiting({id: 'cccccccc', from: 'tom_vale'}));
    await waitingChallenge.found('tom_vale');
    await tabKey.to(await waitingChallenge.button('Accept'));
    page.losesReaderToAnotherWindow();
    stream.sends(sentChallenges.canceled());
    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());

    stream.sends(sentChallenges.canceled({id: 'bbbbbbbb'}));

    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'tom_vale')).toHaveFocus());
  });

  test('should stay where the player took it when the next challenge leaves too', async () => {
    const {stream, accepting} = await accepts();
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    stream.sends(sentChallenges.waiting({id: 'cccccccc', from: 'tom_vale'}));
    await waitingChallenge.found('tom_vale');
    await accepting.refuses(404);
    await waitFor(async () => expect(await waitingChallenge.button('Accept', 'iris_mori')).toHaveFocus());
    await signIn.opensAccount();

    stream.sends(sentChallenges.canceled({id: 'bbbbbbbb'}));

    await waitFor(async () => expect(await waitingChallengeList.names()).toEqual(['tom_vale challenges you']));
    expect(await signIn.player('Ryan_D')).toHaveFocus();
  });

  test('should not be taken while nothing on the page has it', async () => {
    await isChallenged();

    expect(document.body).toHaveFocus();
  });

  test('should stay where it is once it has left the challenge', async () => {
    const {stream} = await accepts();
    await signIn.opensAccount();

    stream.sends(sentChallenges.canceled());

    await waitFor(() => expect(waitingChallengeList.areNone()).toBe(true));
    expect(await signIn.player('Ryan_D')).toHaveFocus();
  });
});
