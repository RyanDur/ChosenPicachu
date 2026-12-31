import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {lichessGame, playersAccess} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {promotionChoice} from '../Chess/ChessGame/PromotionChoice/__test_support/promotionChoice';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {unopenedGameNote} from '../Chess/boards/KeptBoards/__test_support/unopenedGameNote';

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

const browserOfPlayer = (): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), kept);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  return browser;
};

const keptMovesIn = (browser: FreshBrowser) =>
  keptGames.readFrom(browser.tab()).map(({games}) => games[0].moves).orNull();

const opensBoard = async (moves = '', browser = browserOfPlayer()) => {
  const {time, passes} = playersTime.stepped();
  const streams = lichessGame.streamsAt(lichess);
  const sending = lichessGame.movesAt(lichess);
  signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves));
  await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
  return {sending, stream, browser, passes};
};

const shows = (name: string): Promise<void> =>
  waitFor(async () => expect(await chessBoard.nameOf(name.slice(0, 2))).toBe(name));

describe('playing a move against the computer', () => {
  test('should show the move at once, and send it to Lichess', async () => {
    const {sending} = await opensBoard();

    await chessGame.whitePlays();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    await waitFor(() => expect(sending.sent).toEqual(['e2e4']));
  });

  test('should send a move to Lichess once, with the next move right behind it', async () => {
    const {sending, stream} = await opensBoard();
    await chessGame.whitePlays();
    await sending.takes();
    stream.sends(lichessGame.state('e2e4 g8f6'));
    await shows('f6, black knight');

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await sending.sentInAll(2)).toEqual(['e2e4', 'd2d4']);
  });

  test('should show the computer’s answer', async () => {
    const {sending, stream} = await opensBoard();
    await chessGame.whitePlays();
    await sending.takes();

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await shows('f6, black knight');
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave the player on the move they were reading when the computer answers', async () => {
    const {stream} = await opensBoard();
    await chessGame.whitePlays();
    await moveList.press('pawn to e4, e4');

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await shows('f6, black knight');
    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
  });

  test('should show where a picked up piece can go', async () => {
    await opensBoard();

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e4')).toBe('e4, empty, your piece can move here');
  });

  test('should say why a move the rules refuse is refused, and send nothing', async () => {
    const {sending} = await opensBoard();

    await chessBoard.press('e7');

    expect(await chessGame.said('That piece is Black’s, and it is White’s move.')).toBeVisible();
    await chessGame.whitePlays();
    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should wait until Lichess has shown where the game stands', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const sending = lichessGame.movesAt(lichess);
    signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`, signIn.asItIs, browserOfPlayer());
    const stream = await streams.live();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    stream.sends(lichessGame.full(''));
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await chessGame.whitePlays();
    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should wait for the computer before the player moves again', async () => {
    const {sending, stream} = await opensBoard();
    await chessGame.whitePlays();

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
  const bringsPawn = async () => {
    const opened = await opensBoard(pawnAboutToArrive);
    await chessBoard.pressInTurn('b7', 'a8');
    return opened;
  };

  test('should ask the player what it becomes, and send only the piece they choose', async () => {
    const {sending} = await bringsPawn();

    expect(promotionChoice.offers()).toEqual(['Queen', 'Rook', 'Bishop', 'Knight']);
    await promotionChoice.become('Knight');
    expect(await sending.sentInAll(1)).toEqual(['b7a8n']);
  });

  test('should stand as the piece the player chose', async () => {
    await bringsPawn();

    await promotionChoice.become('Knight');

    expect(await chessBoard.nameOf('a8')).toBe('a8, white knight');
    expect(await chessGame.heard())
      .toBe('You, pawn, b7 to a8, taking a rook, becoming a knight. Computer to move.');
  });

  test('should go back when the player takes the move back, and send nothing', async () => {
    const {sending} = await bringsPawn();

    await promotionChoice.takeMoveBack();

    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
    await chessBoard.pressInTurn('d2', 'd4');
    expect(await sending.sentInAll(1)).toEqual(['d2d4']);
  });

  test('should go back when Lichess does not allow the piece the player chose', async () => {
    const {sending} = await bringsPawn();
    await promotionChoice.become('Queen');

    await sending.refuses();

    expect(await chessGame.said(notAllowed)).toBeVisible();
    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should stop being asked about when Lichess shows another move', async () => {
    const {sending, stream} = await bringsPawn();

    stream.sends(lichessGame.state(`${pawnAboutToArrive} d2d4 g8f6`));

    await shows('d4, white pawn');
    expect(promotionChoice.ifAny()).toBeNull();
    await chessBoard.pressInTurn('c2', 'c4');
    expect(await sending.sentInAll(1)).toEqual(['c2c4']);
  });
});

describe('what a screen reader hears against the computer', () => {
  test('should be the player’s own move', async () => {
    await opensBoard();

    await chessGame.whitePlays();

    expect(await chessGame.heard()).toBe('You, pawn, e2 to e4. Computer to move.');
  });

  test('should be the computer’s move, and that it is the player’s turn', async () => {
    const {stream} = await opensBoard();
    await chessGame.whitePlays();

    stream.sends(lichessGame.state('e2e4 g8f6'));

    await waitFor(async () => expect(await chessGame.heard()).toBe('The computer, knight, g8 to f6. Your move.'));
  });

  test('should be what the computer took', async () => {
    const {stream} = await opensBoard('e2e4 g8f6');
    await chessBoard.pressInTurn('d2', 'd3');

    stream.sends(lichessGame.state('e2e4 g8f6 d2d3 f6e4'));

    await waitFor(async () => expect(await chessGame.heard()).toBe('The computer, knight, f6 to e4, taking a pawn. Your move.'));
  });

  test('should be that the computer gave check', async () => {
    const {stream} = await opensBoard('f2f3 e7e5');
    await chessBoard.pressInTurn('a2', 'a3');

    stream.sends(lichessGame.state('f2f3 e7e5 a2a3 d8h4'));

    await waitFor(async () => expect(await chessGame.heard()).toBe('The computer, queen, d8 to h4. Check. Your move.'));
  });

  test('should be that the player castled', async () => {
    await opensBoard(readyToCastle);

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessGame.heard()).toBe('You castle on the king’s side. Computer to move.');
  });

  test('should be that the computer castled', async () => {
    const {stream} = await opensBoard(`${readyToCastle} e1g1 g8f6`);
    await chessBoard.pressInTurn('a2', 'a3');

    stream.sends(lichessGame.state(`${readyToCastle} e1g1 g8f6 a2a3 e8g8`));

    await waitFor(async () => expect(await chessGame.heard()).toBe('The computer castles on the king’s side. Your move.'));
  });
});

describe('a move Lichess does not take', () => {
  const opensOnMoveShownPlayed = async () => {
    const opened = await opensBoard();
    await chessGame.whitePlays();
    opened.stream.sends(lichessGame.state('e2e4 g8f6'));
    await shows('f6, black knight');
    return opened;
  };

  test('should go back to where it was, and say it was not allowed', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();

    await sending.refuses();

    expect(await chessGame.said(notAllowed)).toBeVisible();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
    expect(await chessGame.heard()).toBe(notAllowed);
  });

  test('should go back when Lichess does not answer, and say it may not have been played', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();

    await sending.goesSilent();

    expect(await chessGame.said(notAnswered)).toBeVisible();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();

    await sending.refuses(429);

    expect(await chessGame.said('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should not say the sign-in has ended when it ends after the player left the page', async () => {
    const {sending, browser} = await opensBoard();
    await chessGame.whitePlays();
    await sending.sentInAll(1);
    await signIn.goesTo('Home');

    await sending.refuses(401);

    await waitFor(() => expect(signIn.isKeptIn(browser)).toBe(false));
    await signIn.goesTo('Games');
    await signIn.opener();
    expect(banners.saysIfAny('Your Lichess sign-in has ended. Sign in again.')).toBeNull();
  });

  test('should not say the sign-in has ended when the player signed out before Lichess refused the move', async () => {
    const {sending} = await opensBoard();
    playersAccess.taken();
    await chessGame.whitePlays();
    await sending.sentInAll(1);
    await signIn.opensAccount();
    await signIn.signsOut();

    await sending.refuses(401);

    await signIn.goesTo('Home');
    await signIn.goesTo('Games');
    await signIn.opener();
    expect(banners.saysIfAny('Your Lichess sign-in has ended. Sign in again.')).toBeNull();
  });

  test('should say the sign-in has ended when Lichess no longer takes it', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();

    await sending.refuses(401);

    expect(await banners.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
  });

  test('should not say the sign-in changed when it has ended', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();

    await sending.refuses(401);

    expect(await unopenedGameNote.says('That game is kept for the player who played it. ' +
      'Sign in as that player to open it.')).toBeVisible();
    expect(chessGame.saidIfAny(signInChanged)).toBeNull();
  });

  test('should say the sign-in changed when the player has signed in again since', async () => {
    const {sending, browser} = await opensBoard();
    await chessGame.whitePlays();
    await waitFor(() => expect(sending.sent).toEqual(['e2e4']));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');

    await sending.refuses(401);

    expect(await chessGame.said(signInChanged)).toBeVisible();
  });

  test('should let the player move again', async () => {
    const {sending} = await opensBoard();
    await chessGame.whitePlays();
    await sending.refuses();
    await chessGame.said(notAllowed);

    await chessBoard.pressInTurn('d2', 'd4');

    await waitFor(() => expect(sending.sent).toEqual(['e2e4', 'd2d4']));
    expect(chessGame.saidIfAny(notAllowed)).toBeNull();
  });

  test('should have nothing said of it when the board has already shown it played', async () => {
    const {sending, passes} = await opensOnMoveShownPlayed();

    await sending.goesSilent();
    await passes(1);

    expect(chessGame.saidIfAny(notAnswered)).toBeNull();
  });

  test('should stay where it is when the board has already shown it played', async () => {
    const {sending, passes} = await opensOnMoveShownPlayed();

    await sending.goesSilent();
    await passes(1);

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should let the next move go out when the board has already shown it played', async () => {
    const {sending, passes} = await opensOnMoveShownPlayed();
    await sending.goesSilent();
    await passes(1);

    await chessBoard.pressInTurn('d2', 'd4');

    await waitFor(() => expect(sending.sent).toEqual(['e2e4', 'd2d4']));
  });
});

describe('what this browser keeps of a move against the computer', () => {
  test('should not be the move until Lichess has it', async () => {
    const {sending, browser, passes} = await opensBoard();

    await chessGame.whitePlays();
    await sending.takes();
    await passes(1);

    expect(keptMovesIn(browser)).toEqual([]);
  });

  test('should be the move once Lichess shows it', async () => {
    const {stream, browser} = await opensBoard();
    await chessGame.whitePlays();

    stream.sends(lichessGame.state('e2e4'));

    await waitFor(() => expect(keptMovesIn(browser)).toEqual([{from: 'e2', to: 'e4'}]));
  });
});
