import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {freshBrowser, type Tab} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {Move} from '@components/chess';
import {TimeLeft} from '@components/chess/clock';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../../__test_support/chessGame';
import {chessBoard} from '../../ChessBoard/__test_support/chessBoard';
import {sideClock} from '../SideClock/__test_support/sideClock';
import {gameMenu} from '../../../gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {openKeptGame} from '../../../__test_support/openKeptGame';
import {KeptGame, keptGames} from '../../../keptGames';
import {playersTime} from '../../../__test_support/playersTime';
import {signIn} from '../../../seat/__test_support/signIn';
import {unopenedGameNote} from '../../../boards/KeptBoards/__test_support/unopenedGameNote';

const {millisecondsInSecond} = timeLengths;

const bothMovedOnce: readonly Move[] = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}];

const tenMinutes: KeptGame = {
  type: 'local', id: 'one', lastPlayed: 1, moves: bothMovedOnce,
  clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}
};

const movesToLoneBlackKing: readonly Move[] = [
  {from: 'e2', to: 'e3'}, {from: 'a7', to: 'a6'}, {from: 'f1', to: 'a6'}, {from: 'h7', to: 'h5'},
  {from: 'a6', to: 'b7'}, {from: 'd7', to: 'd5'}, {from: 'b7', to: 'd5'}, {from: 'e7', to: 'e6'},
  {from: 'd5', to: 'e6'}, {from: 'g8', to: 'f6'}, {from: 'd1', to: 'h5'}, {from: 'f8', to: 'b4'},
  {from: 'h5', to: 'h8'}, {from: 'f6', to: 'g8'}, {from: 'h8', to: 'g7'}, {from: 'd8', to: 'd5'},
  {from: 'e6', to: 'f7'}, {from: 'e8', to: 'e7'}, {from: 'f7', to: 'g8'}, {from: 'd5', to: 'f7'},
  {from: 'g7', to: 'f7'}, {from: 'e7', to: 'd8'}, {from: 'f7', to: 'c7'}, {from: 'd8', to: 'e8'},
  {from: 'c7', to: 'c8'}, {from: 'e8', to: 'e7'}, {from: 'c8', to: 'b8'}, {from: 'a8', to: 'a3'},
  {from: 'b8', to: 'b4'}, {from: 'e7', to: 'f6'}, {from: 'b4', to: 'a3'}, {from: 'f6', to: 'f5'}
];

describe('the clocks beside the names', () => {
  const opens = (game: KeptGame, page?: Tab) => {
    const {time, ...steps} = playersTime.stepped();
    openKeptGame(game, time, page);
    return steps;
  };

  test('should count down for the side to move', async () => {
    const {passes} = opens(tenMinutes);
    expect(await sideClock.named('White’s clock')).toHaveTextContent('10:00');

    await passes(5 * millisecondsInSecond);

    expect(await sideClock.named('White’s clock')).toHaveTextContent('09:55');
  });

  test('should hold still for the side that waits', async () => {
    const {passes} = opens(tenMinutes);
    await chessBoard.found();

    await passes(5 * millisecondsInSecond);

    expect(await sideClock.named('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should count down for the other side once a side has moved', async () => {
    const {passes} = opens(tenMinutes);
    await chessBoard.found();
    await passes(5 * millisecondsInSecond);
    await chessBoard.press('g1');
    await chessBoard.press('f3');

    await passes(3 * millisecondsInSecond);

    expect(await sideClock.named('White’s clock')).toHaveTextContent('09:55');
    expect(await sideClock.named('Black’s clock')).toHaveTextContent('09:57');
  });

  test('should wait until both sides have moved', async () => {
    const {passes} = opens({...tenMinutes, moves: [{from: 'e2', to: 'e4'}]});
    await chessBoard.found();

    await passes(5 * millisecondsInSecond);

    expect(await sideClock.named('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should say the days for a move, which do not count down', async () => {
    opens({...tenMinutes, clock: {type: 'eachMove', days: 2}});

    expect(await sideClock.named('White’s clock')).toHaveTextContent('2 days');
  });

  test('should not be there in a game without one', async () => {
    opens({...tenMinutes, clock: undefined});
    await chessBoard.found();

    expect(sideClock.allIfAny()).toHaveLength(0);
  });

  test('should end the game for the side that runs out', async () => {
    const {passes} = opens({
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 60_000, black: millisecondsInSecond}
    });
    await chessBoard.found();

    await passes(2 * millisecondsInSecond);

    expect(await chessGame.said('Black ran out of time. White wins.')).toBeVisible();
  });

  test('should let no piece be picked up once the time has run out', async () => {
    const {passes} = opens({...tenMinutes, timeLeft: {white: millisecondsInSecond, black: 60_000}});
    await chessBoard.found();
    await passes(2 * millisecondsInSecond);

    await chessBoard.press('g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white knight');
  });

  test('should end the game as a draw when the other side has only a king', async () => {
    const {passes} = opens({
      ...tenMinutes, moves: movesToLoneBlackKing, timeLeft: {white: millisecondsInSecond, black: 60_000}
    });
    await chessBoard.found();

    await passes(2 * millisecondsInSecond);

    expect(await chessGame.said(
      'White ran out of time, and Black cannot give checkmate. The game is a draw.')).toBeVisible();
  });

  test('should show the time that was left when the game is opened again', async () => {
    opens({...tenMinutes, timeLeft: {white: 60_000, black: 42_000}});

    expect(await sideClock.named('Black’s clock')).toHaveTextContent('00:42');
  });

  test('should keep the time left when the players go back to the dashboard', async () => {
    const page = freshBrowser().tab();
    const {passes} = opens(tenMinutes, page);
    await chessBoard.found();
    await passes(5 * millisecondsInSecond);

    await gameMenu.follow('Back to the dashboard');

    await waitFor(() => expect(keptGames.readFrom(page).map(({games}) => games[0].timeLeft?.white).orElse(0))
      .toBe(595_000));
  });

  test('should leave the game as another tab kept it when their own had run lower', async () => {
    const browser = freshBrowser();
    const otherTab = browser.tab();
    const {passesBeforeAnyTimer} = opens(
      {...tenMinutes, timeLeft: {white: 3 * millisecondsInSecond, black: 60_000}}, browser.tab()
    );
    await chessBoard.found();
    passesBeforeAnyTimer(5 * millisecondsInSecond);

    keptGames.writeTo(otherTab, {
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 30_000, black: 60_000}
    });

    await waitFor(async () => expect(await sideClock.named('White’s clock')).toHaveTextContent('00:30'));
    expect(keptGames.readFrom(otherTab).map(({games}) => games[0].ending).orElse(undefined)).toBeUndefined();
  });

  test('should go to the dashboard, and stay there, when another tab removes the game', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    opens(tenMinutes, page);
    await chessBoard.found();

    keptGames.removeFrom(browser.tab(), tenMinutes.id);

    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();
    expect(keptGames.readFrom(page).map(({games}) => games).orElse([tenMinutes])).toEqual([]);
  });

  test('should say on the dashboard the time of the side to move', async () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...tenMinutes, timeLeft: {white: 60_000, black: 42_000}});
    render(<TestApp at={Paths.games} page={page}/>);

    expect(await chessDashboard.timeOfFirst()).toBe('01:00 left');
  });

  test('should say on the dashboard the days for a move', async () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...tenMinutes, clock: {type: 'eachMove', days: 2}});
    render(<TestApp at={Paths.games} page={page}/>);

    expect(await chessDashboard.timeOfFirst()).toBe('2 days for this move');
  });
});

describe('the clocks of a game against the computer', () => {
  const computerGame: KeptGame = {
    ...tenMinutes, type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
    id: 'Xe0KZgVJ', owner: 'Ryan_D'
  };

  const lichessSends = async (timeLeft: TimeLeft) => {
    const {time, passes, waitStarts} = playersTime.stepped();
    const streams = lichessGame.streamsAt(environment.lichessDomain);
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), computerGame);
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ`, signIn.asItIs, browser, time);
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5', {
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}, timeLeft
    }));
    return {passes, waitStarts};
  };

  test('should show the time Lichess sends', async () => {
    await lichessSends({white: 500_000, black: 42_000});

    await waitFor(async () => expect(await sideClock.named('Computer’s clock')).toHaveTextContent('00:42'));
  });

  test('should be the computer’s time on the dashboard while it is the computer’s move', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {...computerGame, side: 'black', timeLeft: {white: 42_000, black: 60_000}});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(Paths.games, signIn.asItIs, browser, playersTime.stepped().time);

    expect(await chessDashboard.timeOfFirst('Your boards')).toBe('00:42 left');
  });

  test('should wait for Lichess to end the game when the player has no time left', async () => {
    const {passes, waitStarts} = await lichessSends({white: millisecondsInSecond, black: 42_000});
    await waitFor(async () => expect(await sideClock.named('Computer’s clock')).toHaveTextContent('00:42'));
    await waitStarts(millisecondsInSecond);

    await passes(3 * millisecondsInSecond);

    expect(await sideClock.named('Your clock')).toHaveTextContent('00:00');
    expect(await chessGame.heard()).toBe('Your move.');
  });
});
