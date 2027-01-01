import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {outdatedTab} from '@__test_support/outdatedTab';
import type {PageTime} from '@page/pageTime';
import {GameFields, lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {sideClock} from '../Chess/ChessGame/ChessSides/SideClock/__test_support/sideClock';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {drawOffer} from '../Chess/ChessGame/DrawOffer/__test_support/drawOffer';
import {lichessWaitMilliseconds} from '../Chess/__test_support/lichessWaitMilliseconds';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/keptGames';

const {millisecondsInSecond} = timeLengths;

// jsdom has no locks, and Node's are the same Web Locks a browser has
const {locks} = await vi.importActual<{locks: LockManager}>('node:worker_threads');

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const knightsOutAndBack = 'g1f3 g8f6 f3g1 f6g8';

const tenMovesEach = Array.from({length: 5}, () => knightsOutAndBack).join(' ');

const waiting = 'You offered a draw. Waiting for them. Your move. You play white.';

const notPassedOn = 'Lichess may not have passed on your draw offer. It takes one every ten moves.';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const keptAfterOneMoveEach: KeptGame = {
  type: 'online', opponent: {type: 'person', name: 'iris_mori'}, side: 'white', id: 'Xe0KZgVJ', lastPlayed: 1,
  owner: 'Ryan_D', moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]
};

const opensBoard = async (moves = oneMoveEach, seated: GameFields = {}, time?: PageTime) => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const streams = lichessGame.streamsAt(lichess);
  lichessGame.movesAt(lichess);
  const answering = lichessGame.drawAnswersAt(lichess);
  signIn.gamesAt(board, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves, {opponent: lichessGame.person, ...seated}));
  await chessGame.found();
  return {streams, stream, answering};
};

const offersDraw = async (seated: GameFields = {}, time?: PageTime) => {
  const opened = await opensBoard(oneMoveEach, seated, time);
  await gameMenu.choose('Offer a draw');
  return opened;
};

const waitsForThem = async (seated: GameFields = {}, time?: PageTime) => {
  const opened = await offersDraw(seated, time);
  await opened.answering.takes();
  opened.stream.sends(lichessGame.offersDraw(oneMoveEach, 'white'));
  await chessGame.said(waiting);
  return opened;
};

describe('the menu of a game against a person', () => {
  test('should offer a draw before it offers to resign', async () => {
    await opensBoard();

    expect(await gameMenu.offers()).toEqual(['Offer a draw', 'Resign', 'Back to the dashboard']);
  });

  test('should offer no draw until both sides have moved', async () => {
    await opensBoard('e2e4');

    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer no draw against the computer', async () => {
    await opensBoard(oneMoveEach, {opponent: {aiLevel: 3}});

    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer no draw while the other player offers one', async () => {
    await opensBoard(oneMoveEach, {drawOfferedBy: 'black'});

    await waitFor(async () => expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']));
  });

  test('should offer no draw in a second tab, which would not hear the answer', async () => {
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    keptGames.writeTo(browser.tab(), keptAfterOneMoveEach);
    const opensTab = () => signIn.gamesAt(board, page => ({...page, navigator: {locks}}), browser);
    const streams = lichessGame.streamsAt(lichess);
    const first = opensTab();
    (await streams.live()).sends(lichessGame.full(oneMoveEach, {opponent: lichessGame.person}));
    await waitFor(async () => expect(await gameMenu.offers()).toContain('Offer a draw'));
    first.goesToBackground();

    opensTab();

    await waitFor(async () =>
      expect(await chessBoard.found()).toHaveAccessibleDescription(/Enter picks up a piece/));
    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should let the player move while a tab open since before the site was published follows the game', async () => {
    await outdatedTab.holds(locks, 'chess-game:Xe0KZgVJ');
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    keptGames.writeTo(browser.tab(), keptAfterOneMoveEach);

    signIn.gamesAt(board, page => ({...page, navigator: {locks}}), browser);

    await waitFor(async () =>
      expect(await chessBoard.found()).toHaveAccessibleDescription(/Enter picks up a piece/));
  });

  test('should offer no draw while the player waits for an answer', async () => {
    await waitsForThem();

    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer no draw ten moves each after the player’s last offer', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.state(`${oneMoveEach} ${tenMovesEach}`));

    await waitFor(async () => expect(await moveList.heard()).toHaveLength(11));
    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer a draw again after one more move', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.state(`${oneMoveEach} ${tenMovesEach} g1f3`));

    await waitFor(async () =>
      expect(await gameMenu.offers()).toEqual(['Offer a draw', 'Resign', 'Back to the dashboard']));
  });
});

describe('offering a draw', () => {
  test('should tell Lichess yes', async () => {
    const {answering} = await offersDraw();

    await waitFor(() => expect(answering.sent).toEqual(['yes']));
  });

  test('should say the player waits once Lichess shows the offer', async () => {
    const {stream, answering} = await offersDraw();
    await answering.takes();

    stream.sends(lichessGame.offersDraw(oneMoveEach, 'white'));

    expect(await chessGame.said(waiting)).toBeVisible();
    await waitFor(async () =>
      expect(await chessGame.heard()).toBe('You offered a draw. Waiting for them. Your move.'));
  });

  test('should show the player no offer to accept', async () => {
    await waitsForThem();

    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should say the player still waits when the game is opened again', async () => {
    await opensBoard(oneMoveEach, {drawOfferedBy: 'white'});

    expect(await chessGame.said(waiting)).toBeVisible();
  });

  test('should say Lichess did not take the offer when it refuses', async () => {
    const {answering} = await offersDraw();

    await answering.refuses();

    expect(await chessGame.said(
      'Lichess did not take your draw offer. The board will show how the game stands.')).toBeVisible();
  });

  test('should say the offer may not have been sent when Lichess is silent', async () => {
    const {answering} = await offersDraw();

    await answering.goesSilent();

    expect(await chessGame.said('Lichess did not answer, so your draw offer may not have been sent.'))
      .toBeVisible();
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {answering} = await offersDraw();

    await answering.refuses(429);

    expect(await chessGame.said('Lichess is busy. Try again in a minute.')).toBeVisible();
  });
});

describe('a draw offer Lichess took and does not show', () => {
  const isTaken = async () => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const opened = await offersDraw({}, time);
    await opened.answering.takes();
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await waitStarts(lichessWaitMilliseconds);
    return {...opened, passes, waitStarts};
  };

  test('should say after five seconds that it may not have been passed on', async () => {
    const {passes} = await isTaken();

    await passes(lichessWaitMilliseconds);

    expect(await chessGame.said(notPassedOn)).toBeVisible();
  });

  test('should say so on a board that has been open a while', async () => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const {answering} = await opensBoard(oneMoveEach, {}, time);
    await passes(6 * millisecondsInSecond);
    await gameMenu.choose('Offer a draw');
    await answering.takes();
    await waitStarts(lichessWaitMilliseconds);

    await passes(lichessWaitMilliseconds);

    expect(await chessGame.said(notPassedOn)).toBeVisible();
  });

  test('should say nothing of it before that', async () => {
    const {passes} = await isTaken();

    await passes(3 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notPassedOn)).not.toBeInTheDocument();
  });

  test('should say the player waits when Lichess shows the offer after all', async () => {
    const {stream, passes} = await isTaken();
    await passes(lichessWaitMilliseconds);
    await chessGame.said(notPassedOn);

    stream.sends(lichessGame.offersDraw(oneMoveEach, 'white'));

    expect(await chessGame.said(waiting)).toBeVisible();
    expect(chessGame.saidIfAny(notPassedOn)).not.toBeInTheDocument();
  });

  test('should say nothing of it once Lichess has shown the offer', async () => {
    const {stream, passes} = await isTaken();
    stream.sends(lichessGame.offersDraw(oneMoveEach, 'white'));
    await chessGame.said(waiting);

    await passes(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notPassedOn)).not.toBeInTheDocument();
  });

  test('should not keep the other player’s own offer from the player', async () => {
    const {stream} = await isTaken();

    stream.sends(lichessGame.offersDraw(oneMoveEach, 'black'));

    await waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']));
  });

  test('should say nothing of it while the connection is down', async () => {
    const {stream, passes} = await isTaken();
    stream.breaks();
    await chessGame.said(behind);

    await passes(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notPassedOn)).not.toBeInTheDocument();
  });

  test('should say so five seconds after the connection is back', async () => {
    const {streams, stream, passes, waitStarts} = await isTaken();
    stream.breaks();
    await chessGame.said(behind);
    await passes(millisecondsInSecond);
    (await streams.live()).sends(lichessGame.full(oneMoveEach, {opponent: lichessGame.person}));
    await waitFor(() => expect(chessGame.saidIfAny(behind)).not.toBeInTheDocument());
    await waitStarts(lichessWaitMilliseconds);

    await passes(lichessWaitMilliseconds);

    expect(await chessGame.said(notPassedOn)).toBeVisible();
  });
});

describe('the other player’s answer to a draw', () => {
  const theyDeclined = 'iris_mori declined the draw. Your move. You play white.';

  test('should be that they declined, and that the game goes on', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.declinesDraw('black'));

    expect(await chessGame.said(theyDeclined)).toBeVisible();
    await waitFor(async () => expect(await chessGame.heard()).toBe('iris_mori declined the draw. Your move.'));
  });

  test('should be that the opponent declined when they have no name', async () => {
    const {stream} = await waitsForThem({opponent: lichessGame.anonymousOpponent});

    stream.sends(lichessGame.declinesDraw('black'));

    expect(await chessGame.said('Your opponent declined the draw. Your move. You play white.')).toBeVisible();
  });

  test('should be that they declined when they move instead', async () => {
    const {stream} = await waitsForThem();
    stream.sends(lichessGame.offersDraw(`${oneMoveEach} g1f3`, 'white'));
    await chessGame.said('You offered a draw. Waiting for them. iris_mori to move. You play white.');

    stream.sends(lichessGame.offersDraw(`${oneMoveEach} g1f3 b8c6`, 'white'));

    expect(await chessGame.said(theyDeclined)).toBeVisible();
  });

  test('should be said to a screen reader after the move that gave it', async () => {
    const {stream} = await waitsForThem();
    stream.sends(lichessGame.offersDraw(`${oneMoveEach} g1f3`, 'white'));

    stream.sends(lichessGame.offersDraw(`${oneMoveEach} g1f3 b8c6`, 'white'));

    await waitFor(async () => expect(await chessGame.heard())
      .toBe('iris_mori, knight, b8 to c6. iris_mori declined the draw. Your move.'));
  });

  test('should be said once when Lichess tells where the game stands again', async () => {
    const {stream} = await waitsForThem({
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0},
      timeLeft: {white: 600_000, black: 600_000}
    });
    stream.sends(lichessGame.declinesDraw('black'));
    await chessGame.said(theyDeclined);
    await chessBoard.press('g1');
    expect(await chessGame.heard()).toBe('White knight, g1, picked up');

    stream.sends({...lichessGame.state(oneMoveEach), ...lichessGame.timesSent({white: 500_000, black: 42_000})});

    await waitFor(async () => expect(await sideClock.named('iris_mori’s clock')).toHaveTextContent('00:42'));
    expect(await chessGame.heard()).toBe('White knight, g1, picked up');
  });

  test('should no longer be said after the next move', async () => {
    const {stream} = await waitsForThem();
    stream.sends(lichessGame.declinesDraw('black'));
    await chessGame.said(theyDeclined);

    stream.sends(lichessGame.state(`${oneMoveEach} g1f3`));

    expect(await chessGame.said('iris_mori to move. You play white.')).toBeVisible();
  });

  test('should be that they declined when the connection was down as they did', async () => {
    const {time, passes} = playersTime.stepped();
    const {streams, stream} = await waitsForThem({}, time);
    stream.breaks();
    await chessGame.said(behind);

    await passes(millisecondsInSecond);
    (await streams.live()).sends(lichessGame.full(oneMoveEach, {opponent: lichessGame.person}));

    expect(await chessGame.said(theyDeclined)).toBeVisible();
  });

  test('should not be a draw agreed when they leave without answering and the player claims a draw', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.state(oneMoveEach, 'timeout'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be a draw agreed when the player then resigns to someone who cannot win', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.state(oneMoveEach, 'insufficientMaterialClaim'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should be a draw agreed when they accept', async () => {
    const {stream} = await waitsForThem();

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.said('Draw agreed.')).toBeVisible();
  });
});
