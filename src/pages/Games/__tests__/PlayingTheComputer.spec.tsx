import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const lichess = environment.lichessDomain;

const notAllowed = 'Lichess did not allow that move, so your piece is back where it was.';

const notAnswered = 'Lichess did not answer, so your move may not have been played. If it was, the board will show it.';

const signInChanged = 'Your sign-in changed before Lichess took that move, so your piece is back where it was. '
  + 'Make the move again.';

const readyToCastle = 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5';

const pawnAboutToArrive = 'a2a4 b7b5 a4b5 a7a6 b5a6 c8b7 a6b7 b8c6';

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
  id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D', moves: []
};

const browserOfThePlayer = (): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), kept);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  return browser;
};

const keptMovesIn = (browser: FreshBrowser) =>
  keptGames.readFrom(browser.tab()).map(({games}) => games[0].moves).orNull();

const opensTheBoard = async (moves = '', browser = browserOfThePlayer()) => {
  const streams = lichessGame.streamsAt(lichess);
  const sending = lichessGame.movesAt(lichess);
  signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves));
  await waitFor(async () => expect(await chessBoard.heard()).toBe('Your move.'));
  return {sending, stream, browser};
};

const shows = (name: string): Promise<void> =>
  waitFor(async () => expect(await chessBoard.nameOf(name.slice(0, 2))).toBe(name));

describe('playing a move against the computer', () => {
  test('should show the move at once, and send it to Lichess', async () => {
    const {sending} = await opensTheBoard();

    await chessBoard.whitePlays();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    await waitFor(() => expect(sending.sent).toEqual(['e2e4']));
  });

  test('should send a move to Lichess once, with the next move right behind it', async () => {
    const {sending, stream} = await opensTheBoard();
    await chessBoard.whitePlays();
    await sending.takes();
    stream.sends(lichessGame.state('e2e4 g8f6'));
    await shows('f6, black knight');

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await sending.sentInAll(2)).toEqual(['e2e4', 'd2d4']);
  });

  test('should show the computer’s answer', async () => {
    const {sending, stream} = await opensTheBoard();
    await chessBoard.whitePlays();
    await sending.takes();

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await shows('f6, black knight');
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave the player on the move they were reading when the computer answers', async () => {
    const {stream} = await opensTheBoard();
    await chessBoard.whitePlays();
    await chessBoard.pressMove('pawn to e4, e4');

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await shows('f6, black knight');
    expect(await chessBoard.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should show where a picked up piece can go', async () => {
    await opensTheBoard();

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e4')).toBe('e4, empty, your piece can move here');
  });

  test('should say why a move the rules refuse is refused, and send nothing', async () => {
    const {sending} = await opensTheBoard();

    await chessBoard.press('e7');

    expect(await chessBoard.resultSaid('That piece is Black’s, and it is White’s move.')).toBeVisible();
    await chessBoard.whitePlays();
    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should wait until Lichess has shown where the game stands', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const sending = lichessGame.movesAt(lichess);
    signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`, signIn.asItIs, browserOfThePlayer());
    const stream = await streams.live();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    stream.sends(lichessGame.full(''));
    await waitFor(async () => expect(await chessBoard.heard()).toBe('Your move.'));
    await chessBoard.whitePlays();
    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should wait for the computer before the player moves again', async () => {
    const {sending, stream} = await opensTheBoard();
    await chessBoard.whitePlays();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    await sending.takes();
    stream.sends(lichessGame.state('e2e4 g8f6'));
    await shows('f6, black knight');
    await chessBoard.pressInTurn('c2', 'c4');
    expect(await sending.sentInAll(2)).toEqual(['e2e4', 'c2c4']);
  });
});

describe('a pawn that reaches the last row against the computer', () => {
  const bringsThePawn = async () => {
    const opened = await opensTheBoard(pawnAboutToArrive);
    await chessBoard.pressInTurn('b7', 'a8');
    return opened;
  };

  test('should ask the player what it becomes, and send only the piece they choose', async () => {
    const {sending} = await bringsThePawn();

    expect(chessBoard.promotionOffers()).toEqual(['Queen', 'Rook', 'Bishop', 'Knight']);
    await chessBoard.become('Knight');
    expect(await sending.sentInAll(1)).toEqual(['b7a8n']);
  });

  test('should stand as the piece the player chose', async () => {
    await bringsThePawn();

    await chessBoard.become('Knight');

    expect(await chessBoard.nameOf('a8')).toBe('a8, white knight');
    expect(await chessBoard.heard())
      .toBe('You, pawn, b7 to a8, taking a rook, becoming a knight. Computer to move.');
  });

  test('should go back when the player takes the move back, and send nothing', async () => {
    const {sending} = await bringsThePawn();

    await chessBoard.takeTheMoveBack();

    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
    await chessBoard.pressInTurn('d2', 'd4');
    expect(await sending.sentInAll(1)).toEqual(['d2d4']);
  });

  test('should go back when Lichess does not allow the piece the player chose', async () => {
    const {sending} = await bringsThePawn();
    await chessBoard.become('Queen');

    await sending.refuses();

    expect(await chessBoard.resultSaid(notAllowed)).toBeVisible();
    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should stop being asked about when Lichess shows another move', async () => {
    const {sending, stream} = await bringsThePawn();

    stream.sends(lichessGame.state(`${pawnAboutToArrive} d2d4 g8f6`));

    await shows('d4, white pawn');
    expect(chessBoard.promotionIfAny()).toBeNull();
    await chessBoard.pressInTurn('c2', 'c4');
    expect(await sending.sentInAll(1)).toEqual(['c2c4']);
  });
});

describe('what a screen reader hears against the computer', () => {
  test('should be the player’s own move', async () => {
    await opensTheBoard();

    await chessBoard.whitePlays();

    expect(await chessBoard.heard()).toBe('You, pawn, e2 to e4. Computer to move.');
  });

  test('should be the computer’s move, and that it is the player’s turn', async () => {
    const {stream} = await opensTheBoard();
    await chessBoard.whitePlays();

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await waitFor(async () => expect(await chessBoard.heard()).toBe('The computer, knight, g8 to f6. Your move.'));
  });

  test('should be what the computer took', async () => {
    const {stream} = await opensTheBoard('e2e4 g8f6');
    await chessBoard.pressInTurn('d2', 'd3');

    stream.sends(lichessGame.state('e2e4 g8f6 d2d3 f6e4'));

    await waitFor(async () => expect(await chessBoard.heard()).toBe('The computer, knight, f6 to e4, taking a pawn. Your move.'));
  });

  test('should be that the computer gave check', async () => {
    const {stream} = await opensTheBoard('f2f3 e7e5');
    await chessBoard.pressInTurn('a2', 'a3');

    stream.sends(lichessGame.state('f2f3 e7e5 a2a3 d8h4'));

    await waitFor(async () => expect(await chessBoard.heard()).toBe('The computer, queen, d8 to h4. Check. Your move.'));
  });

  test('should be that the player castled', async () => {
    await opensTheBoard(readyToCastle);

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessBoard.heard()).toBe('You castle on the king’s side. Computer to move.');
  });

  test('should be that the computer castled', async () => {
    const {stream} = await opensTheBoard(`${readyToCastle} e1g1 g8f6`);
    await chessBoard.pressInTurn('a2', 'a3');

    stream.sends(lichessGame.state(`${readyToCastle} e1g1 g8f6 a2a3 e8g8`));

    await waitFor(async () => expect(await chessBoard.heard()).toBe('The computer castles on the king’s side. Your move.'));
  });
});

describe('a move Lichess does not take', () => {
  test('should go back to where it was, and say it was not allowed', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();

    await sending.refuses();

    expect(await chessBoard.resultSaid(notAllowed)).toBeVisible();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
    expect(await chessBoard.heard()).toBe(notAllowed);
  });

  test('should go back when Lichess does not answer, and say it may not have been played', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();

    await sending.goesSilent();

    expect(await chessBoard.resultSaid(notAnswered)).toBeVisible();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();

    await sending.refuses(429);

    expect(await chessBoard.resultSaid('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should say the sign-in has ended when Lichess no longer takes it', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();

    await sending.refuses(401);

    await waitFor(() => expect(signIn.saysIfAny('Your Lichess sign-in has ended. Sign in again.')).toBeVisible());
  });

  test('should not say the sign-in changed when it has ended', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();

    await sending.refuses(401);

    expect(await chessBoard.resultSaid('That game is kept for the player who played it. ' +
      'Sign in as that player to open it.')).toBeVisible();
    expect(chessBoard.saidIfAny(signInChanged)).toBeNull();
  });

  test('should say the sign-in changed when the player has signed in again since', async () => {
    const {sending, browser} = await opensTheBoard();
    await chessBoard.whitePlays();
    await waitFor(() => expect(sending.sent).toEqual(['e2e4']));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');

    await sending.refuses(401);

    expect(await chessBoard.resultSaid(signInChanged)).toBeVisible();
  });

  test('should let the player move again', async () => {
    const {sending} = await opensTheBoard();
    await chessBoard.whitePlays();
    await sending.refuses();
    await chessBoard.resultSaid(notAllowed);

    await chessBoard.pressInTurn('d2', 'd4');

    await waitFor(() => expect(sending.sent).toEqual(['e2e4', 'd2d4']));
    expect(chessBoard.saidIfAny(notAllowed)).toBeNull();
  });

  test('should stay where it is, with nothing said, when the board has already shown it played', async () => {
    const {sending, stream} = await opensTheBoard();
    await chessBoard.whitePlays();
    stream.sends(lichessGame.state('e2e4 g8f6'));
    await shows('f6, black knight');

    await sending.goesSilent();
    await chessBoard.pressInTurn('d2', 'd4');

    await waitFor(() => expect(sending.sent).toEqual(['e2e4', 'd2d4']));
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(chessBoard.saidIfAny(notAnswered)).toBeNull();
  });
});

describe('what this browser keeps of a move against the computer', () => {
  test('should not be the move until Lichess has it', async () => {
    const {sending, browser} = await opensTheBoard();

    await chessBoard.whitePlays();
    await sending.takes();

    expect(keptMovesIn(browser)).toEqual([]);
  });

  test('should be the move once Lichess shows it', async () => {
    const {stream, browser} = await opensTheBoard();
    await chessBoard.whitePlays();

    stream.sends(lichessGame.state('e2e4'));

    await waitFor(() => expect(keptMovesIn(browser)).toEqual([{from: 'e2', to: 'e4'}]));
  });
});
