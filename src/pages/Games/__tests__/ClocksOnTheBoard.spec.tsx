import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {freshBrowser} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
import {TestApp} from '@__test_support/TestApp';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {openAKeptGame} from '../Chess/__test_support/openAKeptGame';
import {TimeLeft} from '../Chess/clock';
import {KeptGame, keptGames} from '../Chess/kept';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {Move, Square} from '../Chess/model';

const bothMovedOnce: readonly Move[] = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}];

const tenMinutes: KeptGame = {
  type: 'local', id: 'one', lastPlayed: 1, moves: bothMovedOnce,
  clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}
};

const aSecond = 1000;

const takenByTheQueen: readonly Square[] = [
  'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7', 'h8', 'g8', 'f8', 'd8', 'c8', 'b8', 'a8'
];

// White's queen takes everything but the king, which stays where it is each time
const blackHasOnlyAKing: readonly Move[] = takenByTheQueen.flatMap((to, at): readonly Move[] =>
  [{from: at === 0 ? 'd1' : takenByTheQueen[at - 1], to}, {from: 'e8', to: 'e8'}]);

describe('the clocks beside the names', () => {
  beforeEach(() => heldClock.holdWithTheDate());

  afterEach(() => vi.useRealTimers());

  test('should count down for the side to move', async () => {
    openAKeptGame(tenMinutes);
    expect(await chessBoard.clock('White’s clock')).toHaveTextContent('10:00');

    await heldClock.moves(5 * aSecond);

    expect(await chessBoard.clock('White’s clock')).toHaveTextContent(/^09:5\d$/);
  });

  test('should hold still for the side that waits', async () => {
    openAKeptGame(tenMinutes);
    await chessBoard.found();

    await heldClock.moves(5 * aSecond);

    expect(await chessBoard.clock('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should wait until both sides have moved', async () => {
    openAKeptGame({...tenMinutes, moves: [{from: 'e2', to: 'e4'}]});
    await chessBoard.found();

    await heldClock.moves(5 * aSecond);

    expect(await chessBoard.clock('Black’s clock')).toHaveTextContent('10:00');
  });

  test('should say the days for a move, which do not count down', async () => {
    openAKeptGame({...tenMinutes, clock: {type: 'eachMove', days: 2}});

    expect(await chessBoard.clock('White’s clock')).toHaveTextContent('2 days');
  });

  test('should not be there in a game without one', async () => {
    openAKeptGame({...tenMinutes, clock: undefined});
    await chessBoard.found();

    expect(chessBoard.clocksIfAny()).toHaveLength(0);
  });

  test('should end the game for the side that runs out', async () => {
    openAKeptGame({
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 60_000, black: aSecond}
    });
    await chessBoard.found();

    await heldClock.moves(2 * aSecond);

    expect(await chessBoard.resultSaid('Black ran out of time. White wins.')).toBeVisible();
  });

  test('should let no piece be picked up once the time has run out', async () => {
    openAKeptGame({...tenMinutes, timeLeft: {white: aSecond, black: 60_000}});
    await chessBoard.found();
    await heldClock.moves(2 * aSecond);

    await chessBoard.press('g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white knight');
  });

  test('should end the game as a draw when the other side has only a king', async () => {
    openAKeptGame({...tenMinutes, moves: blackHasOnlyAKing, timeLeft: {white: aSecond, black: 60_000}});
    await chessBoard.found();

    await heldClock.moves(2 * aSecond);

    expect(await chessBoard.resultSaid(
      'White ran out of time, and Black cannot give checkmate. The game is a draw.')).toBeVisible();
  });

  test('should show the time that was left when the game is opened again', async () => {
    openAKeptGame({...tenMinutes, timeLeft: {white: 60_000, black: 42_000}});

    expect(await chessBoard.clock('Black’s clock')).toHaveTextContent('00:42');
  });

  test('should keep the time left when the players go back to the dashboard', async () => {
    const page = freshBrowser().tab();
    openAKeptGame(tenMinutes, page);
    await chessBoard.found();
    await heldClock.moves(5 * aSecond);

    await chessBoard.followFromTheMenu('Back to the dashboard');

    await waitFor(() => expect(keptGames.readFrom(page).map(({games}) => games[0].timeLeft?.white).orElse(0))
      .toBeLessThan(596_000));
  });

  test('should leave the game as another tab kept it when their own had run lower', async () => {
    const browser = freshBrowser();
    const otherTab = browser.tab();
    openAKeptGame({...tenMinutes, timeLeft: {white: 3 * aSecond, black: 60_000}}, browser.tab());
    await chessBoard.found();
    heldClock.passesBeforeAnyTimer(5 * aSecond);

    keptGames.writeTo(otherTab, {
      ...tenMinutes, moves: [...bothMovedOnce, {from: 'g1', to: 'f3'}], timeLeft: {white: 30_000, black: 60_000}
    });

    await waitFor(async () => expect(await chessBoard.clock('White’s clock')).toHaveTextContent('00:30'));
    expect(keptGames.readFrom(otherTab).map(({games}) => games[0].ending).orElse(undefined)).toBeUndefined();
  });

  test('should say on the dashboard the time of the side to move', async () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...tenMinutes, timeLeft: {white: 60_000, black: 42_000}});
    render(<TestApp at={Paths.games} page={page}/>);

    expect(await chessDashboard.timeOfTheFirst()).toBe('01:00 left');
  });

  test('should say on the dashboard the days for a move', async () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...tenMinutes, clock: {type: 'eachMove', days: 2}});
    render(<TestApp at={Paths.games} page={page}/>);

    expect(await chessDashboard.timeOfTheFirst()).toBe('2 days for this move');
  });
});

describe('the clocks of a game against the computer', () => {
  const againstTheComputer: KeptGame = {
    ...tenMinutes, type: 'computer', level: 3, side: 'white', id: 'Xe0KZgVJ', owner: 'Ryan_D'
  };

  const lichessSends = async (timeLeft: TimeLeft): Promise<void> => {
    const streams = lichessGame.streamsAt(environment.lichessDomain);
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), againstTheComputer);
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(`${Paths.games}?games-board=Xe0KZgVJ`, signIn.asItIs, browser);
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5', {
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}, timeLeft
    }));
  };

  beforeEach(() => heldClock.holdWithTheDate());

  afterEach(() => vi.useRealTimers());

  test('should show the time Lichess sends', async () => {
    await lichessSends({white: 500_000, black: 42_000});

    await waitFor(async () => expect(await chessBoard.clock('Computer’s clock')).toHaveTextContent('00:42'));
  });

  test('should be the computer’s time on the dashboard while it is the computer’s move', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {...againstTheComputer, side: 'black', timeLeft: {white: 42_000, black: 60_000}});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(Paths.games, signIn.asItIs, browser);

    expect(await chessDashboard.timeOfTheFirst('Your boards')).toBe('00:42 left');
  });

  test('should wait for Lichess to end the game when the player has no time left', async () => {
    await lichessSends({white: aSecond, black: 42_000});
    await waitFor(async () => expect(await chessBoard.clock('Computer’s clock')).toHaveTextContent('00:42'));

    await heldClock.moves(3 * aSecond);

    expect(await chessBoard.clock('Your clock')).toHaveTextContent('00:00');
    expect(await chessBoard.heard()).toBe('Your move.');
  });
});
