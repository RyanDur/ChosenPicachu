import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import type {PageTime} from '@page/pageTime';
import {GameFields, lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../../__test_support/chessGame';
import {chessBoard} from '../../ChessBoard/__test_support/chessBoard';
import {gameMenu} from '../../../gameMenu/GameMenu/__test_support/gameMenu';
import {drawOffer} from '../__test_support/drawOffer';
import {lichessWaitMilliseconds} from '../../../__test_support/lichessWaitMilliseconds';
import {playersTime} from '../../../__test_support/playersTime';
import {signIn} from '../../../seat/__test_support/signIn';

const {millisecondsInSecond} = timeLengths;

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const boardWithNoDetails = `${Paths.games}?games-board=Xe0KZgVJ&games-details=hidden#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const movesAfterKnight = `${oneMoveEach} g1f3`;

const opensBoard = async (seated: GameFields = {}, at = board, time?: PageTime) => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const streams = lichessGame.streamsAt(lichess);
  const moving = lichessGame.movesAt(lichess);
  const answering = lichessGame.drawAnswersAt(lichess);
  signIn.gamesAt(at, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(lichessGame.full(oneMoveEach, {opponent: lichessGame.person, ...seated}));
  await chessGame.found();
  return {streams, stream, moving, answering};
};

const receivesDrawOffer = async (seated: GameFields = {}, at = board, time?: PageTime) => {
  const opened = await opensBoard(seated, at, time);
  opened.stream.sends(lichessGame.offersDraw(oneMoveEach, 'black'));
  await waitFor(async () => expect(await drawOffer.saidOnCard()).not.toHaveLength(0));
  return opened;
};

const noOfferIsShown = (): Promise<void> =>
  waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual([]));

describe('a draw the other player offers', () => {
  test('should be said on the Moves card at once', async () => {
    const {stream} = await opensBoard();

    stream.sends(lichessGame.offersDraw(oneMoveEach, 'black'));

    await waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']));
  });

  test('should be said when the game is opened after it was offered', async () => {
    await opensBoard({drawOfferedBy: 'black'});

    await waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']));
  });

  test('should be the opponent’s when they have no name', async () => {
    await receivesDrawOffer({opponent: lichessGame.anonymousOpponent});

    expect(await drawOffer.saidOnCard()).toEqual(['Your opponent offers a draw.']);
  });

  test('should be said under the board when the details are hidden', async () => {
    await receivesDrawOffer({}, boardWithNoDetails);

    expect(await drawOffer.saidUnderBoard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should be said only on the card when the details are shown', async () => {
    await receivesDrawOffer();

    expect(await drawOffer.saidUnderBoard()).toEqual([]);
  });

  test('should be gone, and said to be declined, when the player declines it in another place', async () => {
    const {stream} = await receivesDrawOffer();

    stream.sends(lichessGame.declinesDraw('white'));

    await noOfferIsShown();
    expect(await chessGame.said('You declined the draw. Your move. You play white.')).toBeVisible();
  });

  test('should be gone once the game has ended', async () => {
    const {stream} = await receivesDrawOffer();

    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'white'));

    expect(await chessGame.said('iris_mori resigned. You win.')).toBeVisible();
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });
});

describe('accepting a draw', () => {
  test('should tell Lichess yes', async () => {
    const {answering} = await receivesDrawOffer();

    await drawOffer.accepts();

    await waitFor(() => expect(answering.sent).toEqual(['yes']));
  });

  test('should tell Lichess yes from under the board', async () => {
    const {answering} = await receivesDrawOffer({}, boardWithNoDetails);

    await drawOffer.answersUnderBoard('Accept');

    await waitFor(() => expect(answering.sent).toEqual(['yes']));
  });

  test('should take the offer off the page while Lichess is asked', async () => {
    await receivesDrawOffer();

    await drawOffer.accepts();

    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should leave the focus in the game', async () => {
    await receivesDrawOffer();

    await drawOffer.accepts();

    expect(await chessGame.found()).toHaveFocus();
  });

  test('should end the game as a draw agreed', async () => {
    const {stream, answering} = await receivesDrawOffer();
    await drawOffer.accepts();
    await answering.takes();

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.said('Draw agreed.')).toBeVisible();
    await waitFor(async () => expect(await chessGame.heard()).toBe('Draw agreed.'));
  });

  test('should leave no piece that can be picked up', async () => {
    const {stream} = await receivesDrawOffer();
    await drawOffer.accepts();
    stream.sends(lichessGame.state(oneMoveEach, 'draw'));
    await chessGame.said('Draw agreed.');

    await chessBoard.press('g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white knight');
  });

  test('should say so, and show the offer again, when Lichess does not take the answer', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.accepts();

    await answering.refuses();

    expect(await chessGame.said(
      'Lichess did not take your answer on the draw. The board will show how the game stands.')).toBeVisible();
    expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should say the answer may not have been sent when Lichess is silent', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.accepts();

    await answering.goesSilent();

    expect(await chessGame.said('Lichess did not answer, so your answer may not have been sent.')).toBeVisible();
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.accepts();

    await answering.refuses(429);

    expect(await chessGame.said('Lichess is busy. Try again in a minute.')).toBeVisible();
  });
});

describe('an accepted draw that Lichess took and has not ended the game for', () => {
  const notTaken = 'Lichess may not have taken your answer on the draw. Answer again.';

  const isAccepted = async () => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const opened = await receivesDrawOffer({}, board, time);
    await drawOffer.accepts();
    await opened.answering.takes();
    await waitStarts(lichessWaitMilliseconds);
    return {...opened, passes};
  };

  test('should leave the offer off the page before that', async () => {
    const {passes} = await isAccepted();

    await passes(3 * millisecondsInSecond);

    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should show the offer again after five seconds, and say why', async () => {
    const {passes} = await isAccepted();

    await passes(lichessWaitMilliseconds);

    expect(await chessGame.said(notTaken)).toBeVisible();
    expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should take the answer when the player accepts again', async () => {
    const {answering, passes} = await isAccepted();
    await passes(lichessWaitMilliseconds);
    await chessGame.said(notTaken);

    await drawOffer.accepts();

    expect(await answering.sentInAll(2)).toEqual(['yes', 'yes']);
  });

  test('should say nothing of it when the game ends in time', async () => {
    const {stream, passes} = await isAccepted();
    await passes(3 * millisecondsInSecond);
    stream.sends(lichessGame.state(oneMoveEach, 'draw'));
    await chessGame.said('Draw agreed.');

    await passes(6 * millisecondsInSecond);

    expect(await chessGame.said('Draw agreed.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should say nothing of it when the player has declined the offer in another place', async () => {
    const {stream, passes} = await isAccepted();
    stream.sends(lichessGame.declinesDraw('white'));
    await waitFor(async () => expect(await gameMenu.offers()).toContain('Offer a draw'));

    await passes(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should say nothing of it when the player has moved instead', async () => {
    const {passes} = await isAccepted();
    await chessBoard.pressInTurn('g1', 'f3');

    await passes(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should say nothing of it while the connection is down', async () => {
    const {stream, passes} = await isAccepted();
    stream.breaks();
    await chessGame.said(behind);

    await passes(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
  });
});

describe('an accepted draw on a board that has been open a while', () => {
  test('should show the offer again after five seconds too, and say why', async () => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const {stream, answering} = await opensBoard({}, board, time);
    await passes(6 * millisecondsInSecond);
    stream.sends(lichessGame.offersDraw(oneMoveEach, 'black'));
    await drawOffer.accepts();
    await answering.takes();
    await waitStarts(lichessWaitMilliseconds);

    await passes(lichessWaitMilliseconds);

    expect(await chessGame.said('Lichess may not have taken your answer on the draw. Answer again.'))
      .toBeVisible();
    expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']);
  });
});

describe('declining a draw', () => {
  const notSent = 'Lichess did not answer, so your answer may not have been sent.';

  test('should tell Lichess no', async () => {
    const {answering} = await receivesDrawOffer();

    await drawOffer.declines();

    await waitFor(() => expect(answering.sent).toEqual(['no']));
  });

  test('should leave the focus in the game', async () => {
    await receivesDrawOffer();

    await drawOffer.declines();

    expect(await chessGame.found()).toHaveFocus();
  });

  test('should say the player declined, and that the game goes on', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.declines();

    await answering.takes();

    expect(await chessGame.said('You declined the draw. Your move. You play white.')).toBeVisible();
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should tell a screen reader only that, and not the last move again', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.declines();

    await answering.takes();

    await waitFor(async () => expect(await chessGame.heard()).toBe('You declined the draw. Your move.'));
  });

  test('should say so when Lichess tells of it before it answers', async () => {
    const {stream} = await receivesDrawOffer();
    await drawOffer.declines();

    stream.sends(lichessGame.declinesDraw('white'));

    expect(await chessGame.said('You declined the draw. Your move. You play white.')).toBeVisible();
  });

  test('should say so when Lichess tells of it after it did not answer', async () => {
    const {stream, answering} = await receivesDrawOffer();
    await drawOffer.declines();
    await answering.goesSilent();
    await chessGame.said(notSent);

    stream.sends(lichessGame.declinesDraw('white'));

    expect(await chessGame.said('You declined the draw. Your move. You play white.')).toBeVisible();
    expect(chessGame.saidIfAny(notSent)).not.toBeInTheDocument();
  });

  test('should no longer be said after the player’s next move', async () => {
    const {answering} = await receivesDrawOffer();
    await drawOffer.declines();
    await answering.takes();
    await chessGame.said('You declined the draw. Your move. You play white.');

    await chessBoard.pressInTurn('g1', 'f3');

    expect(await chessGame.said('iris_mori to move. You play white.')).toBeVisible();
  });
});

describe('moving instead of answering a draw', () => {
  test('should take the offer off the page', async () => {
    await receivesDrawOffer();

    await chessBoard.pressInTurn('g1', 'f3');

    await waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual([]));
  });

  test('should not bring the offer back with the line for that move', async () => {
    const {stream} = await receivesDrawOffer();
    await chessBoard.pressInTurn('g1', 'f3');

    stream.sends(lichessGame.offersDraw(movesAfterKnight, 'black'));
    stream.sends({type: 'opponentGone', gone: false});
    stream.sends(lichessGame.offersDraw(`${movesAfterKnight} b8c6`, 'black'));

    await waitFor(async () => expect(await chessBoard.nameOf('c6')).toBe('c6, black knight'));
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should not bring the offer back when the connection drops in between', async () => {
    const {time, passes} = playersTime.stepped();
    const {streams, stream} = await receivesDrawOffer({}, board, time);
    await chessBoard.pressInTurn('g1', 'f3');
    stream.breaks();
    await chessGame.said('Lichess stopped answering, so this board may be behind. Trying again.');

    await passes(millisecondsInSecond);
    (await streams.live()).sends(
      lichessGame.full(movesAfterKnight, {opponent: lichessGame.person, drawOfferedBy: 'black'}));

    await waitFor(() => expect(chessGame.saidIfAny(
      'Lichess stopped answering, so this board may be behind. Trying again.')).not.toBeInTheDocument());
    expect(await drawOffer.saidOnCard()).toEqual([]);
  });

  test('should show the offer again when Lichess sends the move back', async () => {
    const {moving} = await receivesDrawOffer();
    await chessBoard.pressInTurn('g1', 'f3');
    await noOfferIsShown();

    await moving.refuses();

    await waitFor(async () => expect(await drawOffer.saidOnCard()).toEqual(['iris_mori offers a draw.']));
  });
});

describe('a draw offer left unanswered until the player’s time runs out', () => {
  // Lichess counts it as accepted (outOfTime in Finisher.scala, lichess-org/lila)
  test('should be said to be agreed', async () => {
    const {stream} = await receivesDrawOffer({
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0},
      timeLeft: {white: 600_000, black: 600_000}
    });

    stream.sends({...lichessGame.state(oneMoveEach, 'draw'), ...lichessGame.timesSent({white: 0, black: 600_000})});

    expect(await chessGame.said('Draw agreed.')).toBeVisible();
  });
});

describe('a draw that nobody agreed', () => {
  test('should not be said to be agreed when a move brought it, with an offer standing', async () => {
    const {stream} = await receivesDrawOffer();

    stream.sends(lichessGame.state(movesAfterKnight, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when the move of the player who offered brought it', async () => {
    const {stream} = await opensBoard();
    stream.sends(lichessGame.offersDraw(oneMoveEach, 'white'));
    await chessGame.said('You offered a draw. Waiting for them. Your move. You play white.');

    stream.sends(lichessGame.state(movesAfterKnight, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when a move had already turned the offer down', async () => {
    const {stream} = await receivesDrawOffer();
    stream.sends(lichessGame.offersDraw(movesAfterKnight, 'black'));
    await chessGame.said('iris_mori to move. You play white.');

    stream.sends(lichessGame.state(movesAfterKnight, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when the player who offered repeated the position a third time', async () => {
    const seenTwice = `${oneMoveEach} d2d4 b8c6 f1e2 c6b8 e2f1 b8c6 f1e2 c6b8`;
    const {stream} = await opensBoard();
    stream.sends(lichessGame.offersDraw(seenTwice, 'white'));
    await chessGame.said('You offered a draw. Waiting for them. Your move. You play white.');
    stream.sends(lichessGame.offersDraw(`${seenTwice} e2f1`, 'white'));
    await chessGame.said('You offered a draw. Waiting for them. iris_mori to move. You play white.');

    stream.sends(lichessGame.state(`${seenTwice} e2f1`, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when the page is opened after the end', async () => {
    await opensBoard({status: 'draw'});

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when no offer stood', async () => {
    const {stream} = await opensBoard();

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });
});
