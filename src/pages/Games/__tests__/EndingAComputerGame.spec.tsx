import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';

const {millisecondsInSecond} = timeLengths;

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const boardWithNoDetails = `${Paths.games}?games-board=Xe0KZgVJ&games-details=hidden#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const movesBeforeComputerMates = 'f2f3 e7e5 g2g4';

const movesBeforePlayerMates = 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6';

const knightsOutAndBack = 'g1f3 g8f6 f3g1 f6g8';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const notAnswered = 'Lichess did not answer, so you may not have resigned. If you did, the board will show it.';

const notTaken = 'Lichess did not take your resignation. If the game has ended, the board will show it.';

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
  id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D', moves: []
};

const browserOfPlayer = (game = kept): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  return browser;
};

const opensBoard = async (moves: string, at = board) => {
  const {time, passes} = playersTime.stepped();
  const browser = browserOfPlayer();
  const streams = lichessGame.streamsAt(lichess);
  const resigning = lichessGame.resignationsAt(lichess);
  const moving = lichessGame.movesAt(lichess);
  const visit = signIn.gamesAt(at, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves));
  await chessGame.found();
  return {browser, streams, stream, resigning, moving, visit, passes};
};

describe('how a game against the computer ended', () => {
  test('should be that the computer gave checkmate', async () => {
    const {stream} = await opensBoard(movesBeforeComputerMates);

    stream.sends(lichessGame.state(`${movesBeforeComputerMates} d8h4`, 'mate', 'black'));

    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();
  });

  test('should be that the player gave checkmate, once Lichess says so', async () => {
    const {stream} = await opensBoard(movesBeforePlayerMates);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await chessBoard.pressInTurn('h5', 'f7');
    expect(await chessGame.said('Check. Computer to move. You play white.')).toBeVisible();

    stream.sends(lichessGame.state(`${movesBeforePlayerMates} h5f7`, 'mate', 'white'));

    expect(await chessGame.said('Checkmate. You win.')).toBeVisible();
  });

  test('should be a stalemate', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'stalemate'));

    expect(await chessGame.said('Stalemate. The game is a draw.')).toBeVisible();
  });

  test('should be that the player ran out of time', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'outoftime', 'black'));

    expect(await chessGame.said('You ran out of time. The computer wins.')).toBeVisible();
  });

  test('should be a draw when the computer runs out of time and the player cannot give checkmate', async () => {
    const {stream} = await opensBoard('e2e4');

    stream.sends(lichessGame.state('e2e4', 'outoftime'));

    expect(await chessGame.said('The computer ran out of time, and you cannot give checkmate. The game is a draw.'))
      .toBeVisible();
  });

  test('should be a draw when the player runs out of time and the computer cannot give checkmate', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'outoftime'));

    expect(await chessGame.said('You ran out of time, and the computer cannot give checkmate. The game is a draw.'))
      .toBeVisible();
  });

  test('should be a draw when Lichess gives no reason', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should be a draw when a player ends it against a side that cannot win', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'insufficientMaterialClaim'));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should be that the game was called off', async () => {
    const {stream} = await opensBoard('');

    stream.sends(lichessGame.state('', 'aborted'));

    expect(await chessGame.said('The game was called off. Nobody wins.'))
      .toBeVisible();
  });

  test('should mark neither name with a draw when the game was called off', async () => {
    const {stream} = await opensBoard('', boardWithNoDetails);

    stream.sends(lichessGame.state('', 'aborted'));

    await waitFor(async () => expect(await chessSides.read()).toEqual(['Computer black', 'Ryan_D white']));
  });

  test('should mark both names with a draw when Lichess reports one', async () => {
    const {stream} = await opensBoard(oneMoveEach, boardWithNoDetails);

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    await waitFor(async () => expect(await chessSides.read())
      .toEqual(['Computer black draw', 'Ryan_D white draw']));
  });

  test('should be who won when Lichess ends it in a way this site does not know', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'somethingNew', 'white'));

    expect(await chessGame.said('The game is over. You win.')).toBeVisible();
  });

  test('should be that nobody won when Lichess ends it in a way this site does not know, with no winner', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'somethingNew'));

    expect(await chessGame.said('The game is over. Nobody wins.')).toBeVisible();
  });

  test('should be heard after the computer’s last move', async () => {
    const {stream} = await opensBoard(movesBeforeComputerMates);

    stream.sends(lichessGame.state(`${movesBeforeComputerMates} d8h4`, 'mate', 'black'));

    await waitFor(async () => expect(await chessGame.heard())
      .toBe('The computer, queen, d8 to h4. Checkmate. The computer wins.'));
  });

  test('should be said when the game ended while the connection was down', async () => {
    const {streams, stream, passes} = await opensBoard(oneMoveEach);
    stream.breaks();
    await chessGame.said(behind);

    await passes(millisecondsInSecond);
    (await streams.live()).sends(lichessGame.full(oneMoveEach, {status: 'resign', winner: 'black'}));

    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
  });

  test('should still be said when the player comes back and Lichess does not answer', async () => {
    const {stream, visit} = await opensBoard(oneMoveEach);
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
    visit.closes();

    visit.visitsAgain(board);

    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
  });

  test('should leave nothing to warn of when Lichess cannot be reached afterwards', async () => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const streams = lichessGame.streamsAt(lichess);
    signIn.gamesAt(board, signIn.asItIs, browserOfPlayer({...kept, ending: {type: 'resigned', side: 'white'}}), time);

    (await streams.live()).breaks();
    await waitStarts(millisecondsInSecond);
    await passes(millisecondsInSecond);
    await streams.live();

    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(behind)).toBeNull();
  });

  test('should leave no piece to pick up', async () => {
    const {stream} = await opensBoard(oneMoveEach);
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
    expect(await chessBoard.square('g1')).toHaveAttribute('aria-disabled', 'true');

    await chessBoard.press('g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white knight');
  });

  test('should be for Lichess to say, so the player moves on when only this site’s rules would end it', async () => {
    const samePositionFiveTimes = Array.from({length: 4}, () => knightsOutAndBack).join(' ');
    const {moving} = await opensBoard(samePositionFiveTimes);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));

    await chessGame.whitePlays();

    await waitFor(() => expect(moving.sent).toEqual(['e2e4']));
  });
});

describe('resigning a game against the computer', () => {
  test('should tell Lichess, and say so once Lichess ends the game', async () => {
    const {stream, resigning} = await opensBoard(oneMoveEach);

    await gameMenu.choose('Resign');
    await resigning.takes();
    expect(await chessGame.said('Your move. You play white.')).toBeVisible();
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));

    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();
    expect(resigning.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should not be offered again while Lichess has yet to end the game', async () => {
    const {resigning, passes} = await opensBoard(oneMoveEach);

    await gameMenu.choose('Resign');
    expect(await gameMenu.offers()).not.toContain('Resign');
    await resigning.takes();
    await passes(1);

    expect(await gameMenu.offers()).not.toContain('Resign');
    expect(resigning.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should no longer be offered once the game has ended', async () => {
    const {stream} = await opensBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();

    expect(await gameMenu.offers()).not.toContain('Resign');
  });

  test('should leave the result to Lichess when the computer gives checkmate first', async () => {
    const {stream, resigning, passes} = await opensBoard(movesBeforeComputerMates);
    await gameMenu.choose('Resign');

    stream.sends(lichessGame.state(`${movesBeforeComputerMates} d8h4`, 'mate', 'black'));
    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();
    await resigning.refuses();
    await passes(1);

    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).toBeNull();
  });

  test('should leave the result to Lichess when it refuses before it says the computer gave checkmate', async () => {
    const {stream, resigning} = await opensBoard(movesBeforeComputerMates);
    await gameMenu.choose('Resign');
    await resigning.refuses();
    expect(await chessGame.said(notTaken)).toBeVisible();

    stream.sends(lichessGame.state(`${movesBeforeComputerMates} d8h4`, 'mate', 'black'));

    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).toBeNull();
    expect(await gameMenu.offers()).not.toContain('Resign');
  });

  test('should say it may not have got through when Lichess does not answer', async () => {
    const {resigning} = await opensBoard(oneMoveEach);
    await gameMenu.choose('Resign');

    await resigning.goesSilent();

    expect(await chessGame.said(notAnswered)).toBeVisible();
    expect(await chessGame.heard()).toBe(notAnswered);
  });

  test('should say Lichess did not take it when Lichess refuses it', async () => {
    const {resigning} = await opensBoard(oneMoveEach);
    await gameMenu.choose('Resign');

    await resigning.refuses();

    expect(await chessGame.said(notTaken)).toBeVisible();
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {resigning} = await opensBoard(oneMoveEach);
    await gameMenu.choose('Resign');

    await resigning.refuses(429);

    expect(await chessGame.said('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should say the sign-in changed when the player has signed in again since', async () => {
    const {resigning, browser} = await opensBoard(oneMoveEach);
    await gameMenu.choose('Resign');
    await waitFor(() => expect(resigning.sent).toHaveLength(1));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');

    await resigning.refuses(401);

    expect(await chessGame.said('Your sign-in changed before Lichess took your resignation. Resign again.'))
      .toBeVisible();
  });

  test('should be open to the player again after one that did not get through', async () => {
    const {resigning} = await opensBoard(oneMoveEach);
    await gameMenu.choose('Resign');
    await resigning.goesSilent();
    expect(await chessGame.said(notAnswered)).toBeVisible();

    await gameMenu.choose('Resign');

    await waitFor(() => expect(resigning.sent).toHaveLength(2));
  });

  test('should leave a picked up piece in the player’s hand when it does not get through', async () => {
    const {resigning} = await opensBoard(oneMoveEach);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await gameMenu.choose('Resign');
    await chessBoard.press('g1');

    await resigning.goesSilent();

    expect(await chessGame.said(notAnswered)).toBeVisible();
    expect(await chessBoard.nameOf('g1')).toBe('g1, white knight, picked up');
  });
});
