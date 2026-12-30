import {waitFor} from '@testing-library/react';
import {millisecondsInSecond} from 'date-fns/constants';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {signIn} from '../Chess/seat/__test_support/signIn';

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const boardWithNoDetails = `${Paths.games}?games-board=Xe0KZgVJ&games-details=hidden#chess-game`;

const oneMoveEach = 'e2e4 e7e5';

const beforeTheComputerMates = 'f2f3 e7e5 g2g4';

const beforeThePlayerMates = 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6';

const knightsOutAndBack = 'g1f3 g8f6 f3g1 f6g8';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const notAnswered = 'Lichess did not answer, so you may not have resigned. If you did, the board will show it.';

const notTaken = 'Lichess did not take your resignation. If the game has ended, the board will show it.';

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
  id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D', moves: []
};

const browserOfThePlayer = (game = kept): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  return browser;
};

const opensTheBoard = async (moves: string, at = board) => {
  const browser = browserOfThePlayer();
  const streams = lichessGame.streamsAt(lichess);
  const resigning = lichessGame.resignationsAt(lichess);
  const moving = lichessGame.movesAt(lichess);
  const visit = signIn.gamesAt(at, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves));
  await chessGame.gameFound();
  return {browser, streams, stream, resigning, moving, visit};
};

describe('how a game against the computer ended', () => {
  test('should be that the computer gave checkmate', async () => {
    const {stream} = await opensTheBoard(beforeTheComputerMates);

    stream.sends(lichessGame.state(`${beforeTheComputerMates} d8h4`, 'mate', 'black'));

    expect(await chessGame.resultSaid('Checkmate. The computer wins.')).toBeVisible();
  });

  test('should be that the player gave checkmate, once Lichess says so', async () => {
    const {stream} = await opensTheBoard(beforeThePlayerMates);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await chessGame.pressInTurn('h5', 'f7');
    expect(await chessGame.resultSaid('Check. Computer to move. You play white.')).toBeVisible();

    stream.sends(lichessGame.state(`${beforeThePlayerMates} h5f7`, 'mate', 'white'));

    expect(await chessGame.resultSaid('Checkmate. You win.')).toBeVisible();
  });

  test('should be a stalemate', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'stalemate'));

    expect(await chessGame.resultSaid('Stalemate. The game is a draw.')).toBeVisible();
  });

  test('should be that the player ran out of time', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'outoftime', 'black'));

    expect(await chessGame.resultSaid('You ran out of time. The computer wins.')).toBeVisible();
  });

  test('should be a draw when the computer runs out of time and the player cannot give checkmate', async () => {
    const {stream} = await opensTheBoard('e2e4');

    stream.sends(lichessGame.state('e2e4', 'outoftime'));

    expect(await chessGame.resultSaid('The computer ran out of time, and you cannot give checkmate. The game is a draw.'))
      .toBeVisible();
  });

  test('should be a draw when the player runs out of time and the computer cannot give checkmate', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'outoftime'));

    expect(await chessGame.resultSaid('You ran out of time, and the computer cannot give checkmate. The game is a draw.'))
      .toBeVisible();
  });

  test('should be a draw when Lichess gives no reason', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    expect(await chessGame.resultSaid('The game is a draw.')).toBeVisible();
  });

  test('should be that the game was called off', async () => {
    const {stream} = await opensTheBoard('');

    stream.sends(lichessGame.state('', 'aborted'));

    expect(await chessGame.resultSaid('The game was called off. Nobody wins.'))
      .toBeVisible();
  });

  test('should mark neither name with a draw when the game was called off', async () => {
    const {stream} = await opensTheBoard('', boardWithNoDetails);

    stream.sends(lichessGame.state('', 'aborted'));

    await waitFor(async () => expect(await chessGame.sidesRead()).toEqual(['Computer black', 'Ryan_D white']));
  });

  test('should mark both names with a draw when Lichess reports one', async () => {
    const {stream} = await opensTheBoard(oneMoveEach, boardWithNoDetails);

    stream.sends(lichessGame.state(oneMoveEach, 'draw'));

    await waitFor(async () => expect(await chessGame.sidesRead())
      .toEqual(['Computer black draw', 'Ryan_D white draw']));
  });

  test('should be who won when Lichess ends it in a way this site does not know', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'somethingNew', 'white'));

    expect(await chessGame.resultSaid('The game is over. You win.')).toBeVisible();
  });

  test('should be that nobody won when Lichess ends it in a way this site does not know, with no winner', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'somethingNew'));

    expect(await chessGame.resultSaid('The game is over. Nobody wins.')).toBeVisible();
  });

  test('should be heard after the computer’s last move', async () => {
    const {stream} = await opensTheBoard(beforeTheComputerMates);

    stream.sends(lichessGame.state(`${beforeTheComputerMates} d8h4`, 'mate', 'black'));

    await waitFor(async () => expect(await chessGame.heard())
      .toBe('The computer, queen, d8 to h4. Checkmate. The computer wins.'));
  });

  test('should be said when the game ended while the connection was down', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const {streams, stream} = await opensTheBoard(oneMoveEach);
    stream.breaks();
    await chessGame.resultSaid(behind);

    await heldClock.moves(millisecondsInSecond);
    (await streams.live()).sends(lichessGame.full(oneMoveEach, {status: 'resign', winner: 'black'}));

    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
  });

  test('should still be said when the player comes back and Lichess does not answer', async () => {
    const {stream, visit} = await opensTheBoard(oneMoveEach);
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
    visit.closes();

    visit.visitsAgain(board);

    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
  });

  test('should leave nothing to warn of when Lichess cannot be reached afterwards', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const streams = lichessGame.streamsAt(lichess);
    signIn.gamesAt(board, signIn.asItIs, browserOfThePlayer({...kept, ending: {type: 'resigned', side: 'white'}}));

    (await streams.live()).breaks();
    await heldClock.moves(millisecondsInSecond);
    await streams.live();

    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(behind)).toBeNull();
  });

  test('should leave no piece to pick up', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
    expect(await chessGame.square('g1')).toHaveAttribute('aria-disabled', 'true');

    await chessGame.press('g1');

    expect(await chessGame.nameOf('g1')).toBe('g1, white knight');
  });

  test('should be for Lichess to say, so the player moves on when only this site’s rules would end it', async () => {
    const samePositionFiveTimes = Array.from({length: 4}, () => knightsOutAndBack).join(' ');
    const {moving} = await opensTheBoard(samePositionFiveTimes);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));

    await chessGame.whitePlays();

    await waitFor(() => expect(moving.sent).toEqual(['e2e4']));
  });
});

describe('resigning a game against the computer', () => {
  test('should tell Lichess, and say so once Lichess ends the game', async () => {
    const {stream, resigning} = await opensTheBoard(oneMoveEach);

    await chessGame.chooseFromTheMenu('Resign');
    await resigning.takes();
    expect(await chessGame.resultSaid('Your move. You play white.')).toBeVisible();
    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));

    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();
    expect(resigning.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should not be offered again while Lichess has yet to end the game', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);

    await chessGame.chooseFromTheMenu('Resign');
    expect(await chessGame.menuOffers()).not.toContain('Resign');
    await resigning.takes();

    expect(await chessGame.menuOffers()).not.toContain('Resign');
    expect(resigning.sent).toEqual(['Xe0KZgVJ']);
  });

  test('should no longer be offered once the game has ended', async () => {
    const {stream} = await opensTheBoard(oneMoveEach);

    stream.sends(lichessGame.state(oneMoveEach, 'resign', 'black'));
    expect(await chessGame.resultSaid('You resigned. The computer wins.')).toBeVisible();

    expect(await chessGame.menuOffers()).not.toContain('Resign');
  });

  test('should leave the result to Lichess when the computer gives checkmate first', async () => {
    const {stream, resigning} = await opensTheBoard(beforeTheComputerMates);
    await chessGame.chooseFromTheMenu('Resign');

    stream.sends(lichessGame.state(`${beforeTheComputerMates} d8h4`, 'mate', 'black'));
    expect(await chessGame.resultSaid('Checkmate. The computer wins.')).toBeVisible();
    await resigning.refuses();

    expect(await chessGame.resultSaid('Checkmate. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).toBeNull();
  });

  test('should leave the result to Lichess when it refuses before it says the computer gave checkmate', async () => {
    const {stream, resigning} = await opensTheBoard(beforeTheComputerMates);
    await chessGame.chooseFromTheMenu('Resign');
    await resigning.refuses();
    expect(await chessGame.resultSaid(notTaken)).toBeVisible();

    stream.sends(lichessGame.state(`${beforeTheComputerMates} d8h4`, 'mate', 'black'));

    expect(await chessGame.resultSaid('Checkmate. The computer wins.')).toBeVisible();
    expect(chessGame.saidIfAny(notTaken)).toBeNull();
    expect(await chessGame.menuOffers()).not.toContain('Resign');
  });

  test('should say it may not have got through when Lichess does not answer', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);
    await chessGame.chooseFromTheMenu('Resign');

    await resigning.goesSilent();

    expect(await chessGame.resultSaid(notAnswered)).toBeVisible();
    expect(await chessGame.heard()).toBe(notAnswered);
  });

  test('should say Lichess did not take it when Lichess refuses it', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);
    await chessGame.chooseFromTheMenu('Resign');

    await resigning.refuses();

    expect(await chessGame.resultSaid(notTaken)).toBeVisible();
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);
    await chessGame.chooseFromTheMenu('Resign');

    await resigning.refuses(429);

    expect(await chessGame.resultSaid('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should say the sign-in changed when the player has signed in again since', async () => {
    const {resigning, browser} = await opensTheBoard(oneMoveEach);
    await chessGame.chooseFromTheMenu('Resign');
    await waitFor(() => expect(resigning.sent).toHaveLength(1));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');

    await resigning.refuses(401);

    expect(await chessGame.resultSaid('Your sign-in changed before Lichess took your resignation. Resign again.'))
      .toBeVisible();
  });

  test('should be open to the player again after one that did not get through', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);
    await chessGame.chooseFromTheMenu('Resign');
    await resigning.goesSilent();
    expect(await chessGame.resultSaid(notAnswered)).toBeVisible();

    await chessGame.chooseFromTheMenu('Resign');

    await waitFor(() => expect(resigning.sent).toHaveLength(2));
  });

  test('should leave a picked up piece in the player’s hand when it does not get through', async () => {
    const {resigning} = await opensTheBoard(oneMoveEach);
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    await chessGame.chooseFromTheMenu('Resign');
    await chessGame.press('g1');

    await resigning.goesSilent();

    expect(await chessGame.resultSaid(notAnswered)).toBeVisible();
    expect(await chessGame.nameOf('g1')).toBe('g1, white knight, picked up');
  });
});
