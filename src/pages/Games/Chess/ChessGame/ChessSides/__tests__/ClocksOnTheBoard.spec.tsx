import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {readerTime} from '@page/pageTime/__test_support';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {freshBrowser} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
import {TestApp} from '@__test_support/TestApp';
import {Move} from '@components/chess';
import {TimeLeft} from '@components/chess/clock';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../../__test_support/chessGame';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {openKeptGame} from '../../../__test_support/openKeptGame';
import {KeptGame, keptGames} from '../../../keptGames';
import {signIn} from '../../../seat/__test_support/signIn';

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
  let steppedTime = readerTime.stepped();

  beforeEach(() => {
    steppedTime = readerTime.stepped();
  });

  test('should count down for the side to move', async () => {
    openKeptGame(tenMinutes, steppedTime.time);
    expect(await chessGame.clock('White’s clock')).toHaveTextContent('10:00');

    await steppedTime.passes(5 * millisecondsInSecond);

    expect(await chessGame.clock('White’s clock')).toHaveTextContent('09:55');
  });

  test('should hold still for the side that waits', async () => {
    openKeptGame(tenMinutes, steppedTime.time);
    await chessGame.found();

    await steppedTime.passes(5 * millisecondsInSecond);

    expect(await chessGame.clock('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should count down for the other side once a side has moved', async () => {
    openKeptGame(tenMinutes, steppedTime.time);
    await chessGame.found();
    await steppedTime.passes(5 * millisecondsInSecond);
    await chessGame.press('g1');
    await chessGame.press('f3');

    await steppedTime.passes(3 * millisecondsInSecond);

    expect(await chessGame.clock('White’s clock')).toHaveTextContent('09:55');
    expect(await chessGame.clock('Black’s clock')).toHaveTextContent('09:57');
  });

  test('should wait until both sides have moved', async () => {
    openKeptGame({...tenMinutes, moves: [{from: 'e2', to: 'e4'}]}, steppedTime.time);
    await chessGame.found();

    await steppedTime.passes(5 * millisecondsInSecond);

    expect(await chessGame.clock('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should say the days for a move, which do not count down', async () => {
    openKeptGame({...tenMinutes, clock: {type: 'eachMove', days: 2}}, steppedTime.time);

    expect(await chessGame.clock('White’s clock')).toHaveTextContent('2 days');
  });

  test('should not be there in a game without one', async () => {
    openKeptGame({...tenMinutes, clock: undefined}, steppedTime.time);
    await chessGame.found();

    expect(chessGame.clocksIfAny()).toHaveLength(0);
  });

  test('should end the game for the side that runs out', async () => {
    openKeptGame({
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 60_000, black: millisecondsInSecond}
    }, steppedTime.time);
    await chessGame.found();

    await steppedTime.passes(2 * millisecondsInSecond);

    expect(await chessGame.resultSaid('Black ran out of time. White wins.')).toBeVisible();
  });

  test('should let no piece be picked up once the time has run out', async () => {
    openKeptGame({...tenMinutes, timeLeft: {white: millisecondsInSecond, black: 60_000}}, steppedTime.time);
    await chessGame.found();
    await steppedTime.passes(2 * millisecondsInSecond);

    await chessGame.press('g1');

    expect(await chessGame.nameOf('g1')).toBe('g1, white knight');
  });

  test('should end the game as a draw when the other side has only a king', async () => {
    openKeptGame({
      ...tenMinutes, moves: movesToLoneBlackKing, timeLeft: {white: millisecondsInSecond, black: 60_000}
    }, steppedTime.time);
    await chessGame.found();

    await steppedTime.passes(2 * millisecondsInSecond);

    expect(await chessGame.resultSaid(
      'White ran out of time, and Black cannot give checkmate. The game is a draw.')).toBeVisible();
  });

  test('should show the time that was left when the game is opened again', async () => {
    openKeptGame({...tenMinutes, timeLeft: {white: 60_000, black: 42_000}}, steppedTime.time);

    expect(await chessGame.clock('Black’s clock')).toHaveTextContent('00:42');
  });

  test('should keep the time left when the players go back to the dashboard', async () => {
    const page = freshBrowser().tab();
    openKeptGame(tenMinutes, steppedTime.time, page);
    await chessGame.found();
    await steppedTime.passes(5 * millisecondsInSecond);

    await chessGame.followFromMenu('Back to the dashboard');

    await waitFor(() => expect(keptGames.readFrom(page).map(({games}) => games[0].timeLeft?.white).orElse(0))
      .toBe(595_000));
  });

  test('should leave the game as another tab kept it when their own had run lower', async () => {
    const browser = freshBrowser();
    const otherTab = browser.tab();
    const {time, movesTo} = readerTime.heldIn('UTC', '2026-12-20T12:00:00Z');
    openKeptGame({...tenMinutes, timeLeft: {white: 3 * millisecondsInSecond, black: 60_000}}, time, browser.tab());
    await chessGame.found();
    movesTo('2026-12-20T12:00:05Z');

    keptGames.writeTo(otherTab, {
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 30_000, black: 60_000}
    });

    await waitFor(async () => expect(await chessGame.clock('White’s clock')).toHaveTextContent('00:30'));
    expect(keptGames.readFrom(otherTab).map(({games}) => games[0].ending).orElse(undefined)).toBeUndefined();
  });

  test('should go to the dashboard, and stay there, when another tab removes the game', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openKeptGame(tenMinutes, steppedTime.time, page);
    await chessGame.found();

    keptGames.removeFrom(browser.tab(), tenMinutes.id);

    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();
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

  const lichessSends = async (timeLeft: TimeLeft): Promise<void> => {
    const streams = lichessGame.streamsAt(environment.lichessDomain);
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), computerGame);
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ`, signIn.asItIs, browser);
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5', {
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}, timeLeft
    }));
  };

  beforeEach(() => heldClock.holdWithDate());

  afterEach(() => vi.useRealTimers());

  test('should show the time Lichess sends', async () => {
    await lichessSends({white: 500_000, black: 42_000});

    await waitFor(async () => expect(await chessGame.clock('Computer’s clock')).toHaveTextContent('00:42'));
  });

  test('should be the computer’s time on the dashboard while it is the computer’s move', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {...computerGame, side: 'black', timeLeft: {white: 42_000, black: 60_000}});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(Paths.games, signIn.asItIs, browser);

    expect(await chessDashboard.timeOfFirst('Your boards')).toBe('00:42 left');
  });

  test('should wait for Lichess to end the game when the player has no time left', async () => {
    await lichessSends({white: millisecondsInSecond, black: 42_000});
    await waitFor(async () => expect(await chessGame.clock('Computer’s clock')).toHaveTextContent('00:42'));

    await heldClock.moves(3 * millisecondsInSecond);

    expect(await chessGame.clock('Your clock')).toHaveTextContent('00:00');
    expect(await chessGame.heard()).toBe('Your move.');
  });
});
