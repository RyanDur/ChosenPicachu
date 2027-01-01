import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {GameFields, lichessGame, listedGames} from '@components/lichess/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {chessClub} from '../Chess/ChessClub/__test_support/chessClub';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {keptGames} from '../Chess/keptGames';
import {signIn} from '../Chess/seat/__test_support/signIn';

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const opensBoard = async (moves: string, seated: GameFields = {}) => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const streams = lichessGame.streamsAt(lichess);
  const moving = lichessGame.movesAt(lichess);
  const resigning = lichessGame.resignationsAt(lichess);
  signIn.gamesAt(board, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves, {opponent: lichessGame.person, ...seated}));
  await chessGame.found();
  return {browser, stream, moving, resigning};
};

describe('a game against a person', () => {
  test('should say in the club’s header who plays', async () => {
    await opensBoard('');

    expect(await chessClub.says('You against iris_mori')).toBeVisible();
  });

  test('should name the person at their side of the board', async () => {
    await opensBoard('', {side: 'black'});

    expect(await chessSides.read()).toEqual(['iris_mori white to move', 'Ryan_D black']);
  });

  test('should say it is the person’s move', async () => {
    await opensBoard('e2e4');

    expect(await chessGame.said('iris_mori to move. You play white.')).toBeVisible();
  });

  test('should send the player’s move to Lichess', async () => {
    const {moving} = await opensBoard('');

    await chessGame.whitePlays();

    await waitFor(() => expect(moving.sent).toEqual(['e2e4']));
  });

  test('should show the person’s answer', async () => {
    const {stream} = await opensBoard('e2e4');

    stream.sends(lichessGame.state(oneMoveEach));

    await waitFor(async () => expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn'));
  });

  test('should say the person’s move to a screen reader', async () => {
    const {stream} = await opensBoard('e2e4');

    stream.sends(lichessGame.state(oneMoveEach));

    await waitFor(async () => expect(await chessGame.heard()).toBe('iris_mori, pawn, e7 to e5. Your move.'));
  });

  test('should step the board back when a move is taken back', async () => {
    const {stream} = await opensBoard(oneMoveEach);
    expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn');

    stream.sends(lichessGame.state('e2e4'));

    await waitFor(async () => expect(await chessBoard.nameOf('e7')).toBe('e7, black pawn'));
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should say the person wins', async () => {
    const {stream} = await opensBoard('f2f3 e7e5 g2g4');

    stream.sends(lichessGame.state('f2f3 e7e5 g2g4 d8h4', 'mate', 'black'));

    expect(await chessGame.said('Checkmate. iris_mori wins.')).toBeVisible();
  });

  test('should be a draw when the person leaves and the player claims one', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'timeout'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should be won by the player when the person leaves and the player claims the win', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'timeout', 'white'));

    expect(await chessGame.said('The game is over. You win.')).toBeVisible();
  });

  test('should send the player’s resignation to Lichess', async () => {
    const {resigning} = await opensBoard(oneMoveEach);

    await gameMenu.choose('Resign');

    await waitFor(() => expect(resigning.sent).toEqual(['Xe0KZgVJ']));
  });

  test('should offer no new game once it has ended', async () => {
    await opensBoard(oneMoveEach, {status: 'resign', winner: 'white'});

    expect(await chessGame.said('iris_mori resigned. You win.')).toBeVisible();
    expect(await gameMenu.offers()).toEqual(['Back to the dashboard']);
  });

  test('should say how it ended among the player’s boards while Lichess has yet to list it', async () => {
    listedGames.areAt(lichess, {});
    const {stream} = await opensBoard(oneMoveEach);
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    await chessGame.said('You resigned. iris_mori wins.');

    await gameMenu.follow('Back to the dashboard');

    const card = await chessDashboard.firstOf('Your boards');
    await chessDashboard.removeOffered(card);
    expect(chessDashboard.wordsOn(card, 'You resigned. iris_mori wins.')).toBeVisible();
  });

  test('should be kept in this browser with the person’s name', async () => {
    const {browser, stream} = await opensBoard('e2e4');

    stream.sends(lichessGame.state(oneMoveEach));

    await waitFor(() => expect(keptGames.readFrom(browser.tab()).map(({games}) => games).orNull())
      .toMatchObject([{id: 'Xe0KZgVJ', opponent: {type: 'person', name: 'iris_mori'}, side: 'white'}]));
  });
});

describe('a game against a person without an account', () => {
  const nobodyNamed = {opponent: lichessGame.anonymousOpponent};

  test('should call them another player in the header', async () => {
    await opensBoard('', nobodyNamed);

    expect(await chessClub.says('You against another player')).toBeVisible();
  });

  test('should call them another player in the game’s name', async () => {
    await opensBoard('', nobodyNamed);

    expect(await chessGame.found()).toHaveAccessibleName('A game of chess against another player');
  });

  test('should call them the player’s opponent at the start of a sentence', async () => {
    await opensBoard('e2e4', nobodyNamed);

    expect(await chessGame.said('Your opponent to move. You play white.')).toBeVisible();
  });

  test('should call them the player’s opponent within a sentence', async () => {
    const {stream} = await opensBoard(oneMoveEach, nobodyNamed);

    stream.sends(lichessGame.state(oneMoveEach, 'outoftime'));

    expect(await chessGame.said(
      'You ran out of time, and your opponent cannot give checkmate. The game is a draw.')).toBeVisible();
  });
});
