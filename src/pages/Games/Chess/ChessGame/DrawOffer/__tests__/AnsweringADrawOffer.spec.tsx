import {waitFor} from '@testing-library/react';
import {millisecondsInSecond} from 'date-fns/constants';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {heldClock} from '@__test_support/heldClock';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../../__test_support/chessGame';
import {drawOffer} from '../__test_support/drawOffer';
import {signIn} from '../../../seat/__test_support/signIn';

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const boardWithNoDetails = `${Paths.games}?games-board=Xe0KZgVJ&games-details=hidden#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const afterTheKnight = `${oneMoveEach} g1f3`;

type Seated = Parameters<typeof lichessGame.full>[1];

const opensTheBoard = async (seated: Seated = {}, at = board) => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const streams = lichessGame.streamsAt(lichess);
  const moving = lichessGame.movesAt(lichess);
  const answering = lichessGame.drawAnswersAt(lichess);
  signIn.gamesAt(at, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full(oneMoveEach, {opponent: lichessGame.person, ...seated}));
  await chessGame.gameFound();
  return {streams, stream, moving, answering};
};

const isOfferedADraw = async (seated: Seated = {}, at = board) => {
  const opened = await opensTheBoard(seated, at);
  opened.stream.sends(lichessGame.offersADraw(oneMoveEach, 'black'));
  await waitFor(async () => expect(await drawOffer.saidOnTheCard()).not.toHaveLength(0));
  return opened;
};

const noOfferIsShown = (): Promise<void> =>
  waitFor(async () => expect(await drawOffer.saidOnTheCard()).toEqual([]));

describe('a draw the other player offers', () => {
  test('should be said on the Moves card at once', async () => {
    const {stream} = await opensTheBoard();

    stream.sends(lichessGame.offersADraw(oneMoveEach, 'black'));

    await waitFor(async () => expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']));
  });

  test('should be said when the game is opened after it was offered', async () => {
    await opensTheBoard({drawOfferedBy: 'black'});

    await waitFor(async () => expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']));
  });

  test('should be the opponent’s when they have no name', async () => {
    await isOfferedADraw({opponent: lichessGame.someoneWithoutAnAccount});

    expect(await drawOffer.saidOnTheCard()).toEqual(['Your opponent offers a draw.']);
  });

  test('should be said under the board when the details are hidden', async () => {
    await isOfferedADraw({}, boardWithNoDetails);

    expect(await drawOffer.saidUnderTheBoard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should be said only on the card when the details are shown', async () => {
    await isOfferedADraw();

    expect(await drawOffer.saidUnderTheBoard()).toEqual([]);
  });

  test('should be gone, and said to be declined, when the player declines it in another place', async () => {
    const {stream} = await isOfferedADraw();

    stream.sends(lichessGame.declinesTheDraw('white'));

    await noOfferIsShown();
    expect(await chessGame.resultSaid('You declined the draw. Your move. You play white.')).toBeVisible();
  });

  test('should be gone once the game has ended', async () => {
    const {stream} = await isOfferedADraw();

    stream.sends({...lichessGame.offersADraw(oneMoveEach, 'black', 'resign'), winner: 'white'});

    expect(await chessGame.resultSaid('iris_mori resigned. You win.')).toBeVisible();
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });
});

describe('accepting a draw', () => {
  test('should tell Lichess yes', async () => {
    const {answering} = await isOfferedADraw();

    await drawOffer.accepts();

    await waitFor(() => expect(answering.sent).toEqual(['yes']));
  });

  test('should tell Lichess yes from under the board', async () => {
    const {answering} = await isOfferedADraw({}, boardWithNoDetails);

    await drawOffer.answersUnderTheBoard('Accept');

    await waitFor(() => expect(answering.sent).toEqual(['yes']));
  });

  test('should take the offer off the page while Lichess is asked', async () => {
    await isOfferedADraw();

    await drawOffer.accepts();

    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should leave the focus in the game', async () => {
    await isOfferedADraw();

    await drawOffer.accepts();

    expect(await chessGame.gameFound()).toHaveFocus();
  });

  test('should end the game as a draw agreed', async () => {
    const {stream, answering} = await isOfferedADraw();
    await drawOffer.accepts();
    await answering.takes();

    stream.sends(lichessGame.offersADraw(oneMoveEach, 'black', 'draw'));

    expect(await chessGame.resultSaid('Draw agreed.')).toBeVisible();
    await waitFor(async () => expect(await chessGame.heard()).toBe('Draw agreed.'));
  });

  test('should leave no piece that can be picked up', async () => {
    const {stream} = await isOfferedADraw();
    await drawOffer.accepts();
    stream.sends(lichessGame.offersADraw(oneMoveEach, 'black', 'draw'));
    await chessGame.resultSaid('Draw agreed.');

    await chessGame.press('g1');

    expect(await chessGame.nameOf('g1')).toBe('g1, white knight');
  });

  test('should say so, and show the offer again, when Lichess does not take the answer', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.accepts();

    await answering.refuses();

    expect(await chessGame.resultSaid(
      'Lichess did not take your answer on the draw. The board will show how the game stands.')).toBeVisible();
    expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should say the answer may not have been sent when Lichess is silent', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.accepts();

    await answering.goesSilent();

    expect(await chessGame.resultSaid('Lichess did not answer, so your answer may not have been sent.')).toBeVisible();
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.accepts();

    await answering.refuses(429);

    expect(await chessGame.resultSaid('Lichess is busy. Try again in a minute.')).toBeVisible();
  });
});

describe('an accepted draw that Lichess took and has not ended the game for', () => {
  const notTaken = 'Lichess may not have taken your answer on the draw. Answer again.';

  const isAccepted = async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const opened = await isOfferedADraw();
    await drawOffer.accepts();
    await opened.answering.takes();
    return opened;
  };

  test('should leave the offer off the page before that', async () => {
    await isAccepted();

    await heldClock.moves(3 * millisecondsInSecond);

    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should show the offer again after five seconds, and say why', async () => {
    await isAccepted();

    await heldClock.moves(5 * millisecondsInSecond);

    expect(await chessGame.resultSaid(notTaken)).toBeVisible();
    expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']);
  });

  test('should take the answer when the player accepts again', async () => {
    const {answering} = await isAccepted();
    await heldClock.moves(5 * millisecondsInSecond);
    await chessGame.resultSaid(notTaken);

    await drawOffer.accepts();

    expect(await answering.sentInAll(2)).toEqual(['yes', 'yes']);
  });

  test('should say nothing of it when the game ends in time', async () => {
    const {stream} = await isAccepted();
    await heldClock.moves(3 * millisecondsInSecond);
    stream.sends(lichessGame.offersADraw(oneMoveEach, 'black', 'draw'));
    await chessGame.resultSaid('Draw agreed.');

    await heldClock.moves(6 * millisecondsInSecond);

    expect(await chessGame.resultSaid('Draw agreed.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should say nothing of it when the player has declined the offer in another place', async () => {
    const {stream} = await isAccepted();
    stream.sends(lichessGame.declinesTheDraw('white'));
    await waitFor(async () => expect(await chessGame.menuOffers()).toContain('Offer a draw'));

    await heldClock.moves(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should say nothing of it when the player has moved instead', async () => {
    await isAccepted();
    await chessGame.pressInTurn('g1', 'f3');

    await heldClock.moves(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should say nothing of it while the connection is down', async () => {
    const {stream} = await isAccepted();
    stream.breaks();
    await chessGame.resultSaid(behind);

    await heldClock.moves(6 * millisecondsInSecond);

    expect(chessGame.saidIfAny(notTaken)).not.toBeInTheDocument();
  });
});

describe('an accepted draw on a board that has been open a while', () => {
  test('should show the offer again after five seconds too, and say why', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const {stream, answering} = await opensTheBoard();
    await heldClock.moves(6 * millisecondsInSecond);
    stream.sends(lichessGame.offersADraw(oneMoveEach, 'black'));
    await drawOffer.accepts();
    await answering.takes();

    await heldClock.moves(5 * millisecondsInSecond);

    expect(await chessGame.resultSaid('Lichess may not have taken your answer on the draw. Answer again.'))
      .toBeVisible();
    expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']);
  });
});

describe('declining a draw', () => {
  const notSent = 'Lichess did not answer, so your answer may not have been sent.';

  test('should tell Lichess no', async () => {
    const {answering} = await isOfferedADraw();

    await drawOffer.declines();

    await waitFor(() => expect(answering.sent).toEqual(['no']));
  });

  test('should leave the focus in the game', async () => {
    await isOfferedADraw();

    await drawOffer.declines();

    expect(await chessGame.gameFound()).toHaveFocus();
  });

  test('should say the player declined, and that the game goes on', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.declines();

    await answering.takes();

    expect(await chessGame.resultSaid('You declined the draw. Your move. You play white.')).toBeVisible();
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should tell a screen reader only that, and not the last move again', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.declines();

    await answering.takes();

    await waitFor(async () => expect(await chessGame.heard()).toBe('You declined the draw. Your move.'));
  });

  test('should say so when Lichess tells of it before it answers', async () => {
    const {stream} = await isOfferedADraw();
    await drawOffer.declines();

    stream.sends(lichessGame.declinesTheDraw('white'));

    expect(await chessGame.resultSaid('You declined the draw. Your move. You play white.')).toBeVisible();
  });

  test('should say so when Lichess tells of it after it did not answer', async () => {
    const {stream, answering} = await isOfferedADraw();
    await drawOffer.declines();
    await answering.goesSilent();
    await chessGame.resultSaid(notSent);

    stream.sends(lichessGame.declinesTheDraw('white'));

    expect(await chessGame.resultSaid('You declined the draw. Your move. You play white.')).toBeVisible();
    expect(chessGame.saidIfAny(notSent)).not.toBeInTheDocument();
  });

  test('should no longer be said after the player’s next move', async () => {
    const {answering} = await isOfferedADraw();
    await drawOffer.declines();
    await answering.takes();
    await chessGame.resultSaid('You declined the draw. Your move. You play white.');

    await chessGame.pressInTurn('g1', 'f3');

    expect(await chessGame.resultSaid('iris_mori to move. You play white.')).toBeVisible();
  });
});

describe('moving instead of answering a draw', () => {
  test('should take the offer off the page', async () => {
    await isOfferedADraw();

    await chessGame.pressInTurn('g1', 'f3');

    await waitFor(async () => expect(await drawOffer.saidOnTheCard()).toEqual([]));
  });

  test('should not bring the offer back with the line for that move', async () => {
    const {stream} = await isOfferedADraw();
    await chessGame.pressInTurn('g1', 'f3');

    stream.sends(lichessGame.offersADraw(afterTheKnight, 'black'));
    stream.sends({type: 'opponentGone', gone: false});
    stream.sends(lichessGame.offersADraw(`${afterTheKnight} b8c6`, 'black'));

    await waitFor(async () => expect(await chessGame.nameOf('c6')).toBe('c6, black knight'));
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should not bring the offer back when the connection drops in between', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const {streams, stream} = await isOfferedADraw();
    await chessGame.pressInTurn('g1', 'f3');
    stream.breaks();
    await chessGame.resultSaid('Lichess stopped answering, so this board may be behind. Trying again.');

    await heldClock.moves(millisecondsInSecond);
    (await streams.live()).sends(
      lichessGame.full(afterTheKnight, {opponent: lichessGame.person, drawOfferedBy: 'black'}));

    await waitFor(() => expect(chessGame.saidIfAny(
      'Lichess stopped answering, so this board may be behind. Trying again.')).not.toBeInTheDocument());
    expect(await drawOffer.saidOnTheCard()).toEqual([]);
  });

  test('should show the offer again when Lichess sends the move back', async () => {
    const {moving} = await isOfferedADraw();
    await chessGame.pressInTurn('g1', 'f3');
    await noOfferIsShown();

    await moving.refuses();

    await waitFor(async () => expect(await drawOffer.saidOnTheCard()).toEqual(['iris_mori offers a draw.']));
  });
});

describe('a draw that nobody agreed', () => {
  test('should not be said to be agreed when a move brought it, with an offer standing', async () => {
    const {stream} = await isOfferedADraw();

    stream.sends(lichessGame.offersADraw(afterTheKnight, 'black', 'draw'));

    expect(await chessGame.resultSaid('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when the move of the player who offered brought it', async () => {
    const {stream} = await opensTheBoard();
    stream.sends(lichessGame.offersADraw(oneMoveEach, 'white'));
    await chessGame.resultSaid('You offered a draw. Waiting for them. Your move. You play white.');

    stream.sends(lichessGame.offersADraw(afterTheKnight, 'white', 'draw'));

    expect(await chessGame.resultSaid('The game is a draw.')).toBeVisible();
  });

  test('should not be said to be agreed when no offer stood', async () => {
    const {stream} = await opensTheBoard();

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.resultSaid('The game is a draw.')).toBeVisible();
  });
});
