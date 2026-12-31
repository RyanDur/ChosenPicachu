import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser} from '@__test_support/freshBrowser';
import type {PageTime} from '@page/pageTime';
import {lichessGame, listedGames} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {newGame} from '../Chess/newGame/NewGame/__test_support/newGame';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {unopenedGameNote} from '../Chess/boards/KeptBoards/__test_support/unopenedGameNote';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {ownBoards} from '../Chess/boards/KeptBoards/__test_support/ownBoards';

const {millisecondsInSecond, secondsInHour} = timeLengths;

const lichess = environment.lichessDomain;

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
  id: 'Qw8FX7qv', lastPlayed: 5, owner: 'Ryan_D', moves: []
};

const local: KeptGame = {
  type: 'local', id: 'one', lastPlayed: 3, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'd2', to: 'd4'}]
};

const oneMoveFen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const twoMoveFen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

const endedAfterTwoMoves = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1';

const hiddenSaid = 'Lichess hides the board in blindfold mode, so some games in progress may be missing here.';

const browserHolding = (...games: readonly KeptGame[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  games.forEach(game => keptGames.writeTo(browser.tab(), game));
  return browser;
};

const opensDashboard = (browser = signIn.siteBrowser(), player = 'Ryan_D', time?: PageTime) => {
  signIn.keptByAnotherTab({browser}, player, 'lio_madeUp');
  return signIn.gamesAt(Paths.games, signIn.asItIs, browser, time);
};

const asksForRefusedGame = async (): Promise<void> => {
  newGame.lichessAnswers(400);
  await newGame.forOnePlayer();
  await newGame.starts();
  await newGame.says('Lichess could not start the game. Try again in a minute.');
};

const signsOutAndBackInBeforeLichessAnswers = async (browser: FreshBrowser): Promise<void> => {
  const {sent} = listedGames.areHeldAt(lichess, {});
  signIn.signsOutInAnotherTab({browser});
  await signIn.opener();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_another');
  await waitFor(() => expect(sent).toHaveLength(1));
};

const playsListedGameInAnotherTab = async (): Promise<void> => {
  const browser = browserHolding(kept);
  listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: twoMoveFen})]});
  opensDashboard(browser);
  await chessDashboard.diagramSaid('The board after 2 moves');
  keptGames.writeTo(browser.tab(), {...kept, moves: local.moves, lastPlayed: Date.now()});
  await chessDashboard.diagramSaid('The board after 3 moves');
};

const firstCard = () => chessDashboard.firstOf('Your boards');

describe('a player’s games on Lichess', () => {
  test('should be listed in a browser that keeps none of them', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({level: 6, side: 'black', fen: oneMoveFen})]});

    opensDashboard();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.tagsOfFirst('Your boards')).toEqual(['computer, level 6', 'black', 'no clock']);
    expect(chessDashboard.wordsOn(await firstCard(), 'Your move')).toBeVisible();
    expect(chessDashboard.continueOf(await firstCard())).toBeVisible();
  });

  test('should say whose move it is when it is the computer’s', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({side: 'white', fen: oneMoveFen})]});

    opensDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'Computer to move')).toBeVisible();
  });

  test('should name the person they are against', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstPerson({side: 'white', fen: oneMoveFen})]});

    opensDashboard();

    expect(chessDashboard.headingOf(await firstCard(), 'You against iris_mori')).toBeVisible();
    expect(await chessDashboard.tagsOfFirst('Your boards')).toEqual(['online', 'white', 'no clock']);
    expect(chessDashboard.wordsOn(await firstCard(), 'iris_mori to move')).toBeVisible();
    expect(chessDashboard.continueOf(await firstCard())).toBeVisible();
  });

  test('should say how a finished one against a friend ended, and offer to replay it', async () => {
    listedGames.areAt(lichess, {finished: [
      {...listedGames.finishedAgainstPerson(), status: 'resign', winner: 'black'}
    ]});

    opensDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'You resigned. iris_mori wins.')).toBeVisible();
    expect(chessDashboard.replayOf(await firstCard())).toBeVisible();
  });

  test('should say how a finished one ended, and offer to replay it', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({side: 'white', status: 'resign', winner: 'black'})]});

    opensDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'You resigned. The computer wins.')).toBeVisible();
    expect(chessDashboard.replayOf(await firstCard())).toBeVisible();
  });

  test('should say a finished one is too fast to open here when Lichess does not send it', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {clock: {initial: 60, increment: 0}}})]});
    lichessGame.answersWith(lichess, 400);
    opensDashboard();

    await chessDashboard.replaysFirst('Your boards');

    expect(await unopenedGameNote.announces('That game is too fast to open here. You can open it on Lichess.'))
      .toBeVisible();
  });

  test('should be drawn as Lichess has it when this browser keeps it too', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: twoMoveFen})]});

    opensDashboard(browserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 2 moves']);
  });

  test('should follow play in another tab once Lichess has listed it', async () => {
    await playsListedGameInAnotherTab();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 3 moves']);
    expect(chessDashboard.wordsOn(await firstCard(), 'Computer to move')).toBeVisible();
  });

  test('should show a move another tab played while Lichess was asked', async () => {
    const browser = browserHolding(kept);
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [
      listedGames.going({id: kept.id, fen: twoMoveFen}), listedGames.going({id: 'another1', fen: oneMoveFen})
    ]});
    opensDashboard(browser);
    await waitFor(() => expect(sent).toHaveLength(1));
    keptGames.writeTo(browser.tab(), {...kept, moves: local.moves, lastPlayed: Date.now()});

    lets.answer();

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move', 'The board after 3 moves']);
  });

  test('should offer no Remove on a game another tab started once Lichess has answered', async () => {
    const browser = browserHolding(local);
    listedGames.areAt(lichess, {});
    opensDashboard(browser);
    await waitFor(() => expect(chessDashboard.heard()).not.toContain('Asking Lichess for your games.'));

    keptGames.writeTo(browser.tab(), {...kept, lastPlayed: Date.now()});

    await chessDashboard.diagramSaid('A board set up for a new game');
    const [startedElsewhere, forTwoPlayers] = await chessDashboard.cards('Your boards');
    expect(chessDashboard.removeOf(startedElsewhere)).toBeNull();
    expect(chessDashboard.removeOf(forTwoPlayers)).toBeVisible();
  });

  test('should move to the finished games when another tab ends it', async () => {
    const browser = browserHolding(kept);
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: kept.id, fen: twoMoveFen}), listedGames.going({id: 'another1', fen: oneMoveFen})
    ]});
    opensDashboard(browser);
    await chessDashboard.diagramSaid('The board after 2 moves');

    keptGames.writeTo(browser.tab(), {
      ...kept, moves: local.moves, ending: {type: 'resigned', side: 'white'}, lastPlayed: Date.now()
    });

    await chessDashboard.diagramSaid('The board after 3 moves');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move', 'The board after 3 moves']);
    const [, ended] = await chessDashboard.cards('Your boards');
    expect(chessDashboard.wordsOn(ended, 'You resigned. The computer wins.')).toBeVisible();
    expect(chessDashboard.replayOf(ended)).toBeVisible();
  });

  test('should still offer no Remove once another tab has played on', async () => {
    await playsListedGameInAnotherTab();

    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should offer no Remove', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: twoMoveFen})]});

    opensDashboard(browserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should leave Remove on a kept game Lichess no longer lists', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({id: 'iet0Heir'})]});

    opensDashboard(browserHolding(kept));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should show the kept copy while Lichess is asked', async () => {
    listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: twoMoveFen})]});

    opensDashboard(browserHolding(kept));

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['A board set up for a new game']);
    expect(await ownBoards.announces('Asking Lichess for your games.')).toBeVisible();
  });

  test('should offer no Remove while Lichess is asked whether it lists the game', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensDashboard(browserHolding(kept));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should leave Remove on a game for two players while Lichess is asked', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensDashboard(browserHolding(local));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should offer Remove on a kept game once Lichess has not answered', async () => {
    listedGames.areRefusedAt(lichess, 500);

    opensDashboard(browserHolding(kept));

    expect(await chessDashboard.removeOffered(await firstCard())).toBeVisible();
  });

  test('should offer Remove again to a player who signs in after Lichess ended their sign-in', async () => {
    const browser = browserHolding(kept);
    listedGames.areRefusedAt(lichess, 401);
    opensDashboard(browser);
    await signIn.opener();
    listedGames.areAt(lichess, {});

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_another');

    expect(await chessDashboard.removeOffered(await firstCard())).toBeVisible();
  });

  test('should leave Remove on an anonymous game while Lichess is asked', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensDashboard(browserHolding({...kept, owner: undefined}));

    await waitFor(() => expect(sent).toHaveLength(1));
    const [card] = await chessDashboard.cards('Anonymous boards on this browser');
    expect(chessDashboard.removeOf(card)).toBeVisible();
  });

  test('should leave Remove on an anonymous copy of a game Lichess lists', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id})]});

    opensDashboard(browserHolding({...kept, owner: undefined}));

    await firstCard();
    const [card] = await chessDashboard.cards('Anonymous boards on this browser');
    expect(chessDashboard.removeOf(card)).toBeVisible();
  });

  test('should ask about removing on the anonymous copy alone', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id})]});
    opensDashboard(browserHolding({...kept, owner: undefined}));
    await firstCard();
    const [card] = await chessDashboard.cards('Anonymous boards on this browser');

    await chessDashboard.removes(card);

    expect(chessDashboard.keepItOf(card)).toBeVisible();
    expect(chessDashboard.keepItOf(await firstCard())).toBeNull();
  });

  test('should not hold up a move in the game the player opens before Lichess has answered', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});
    const streams = lichessGame.streamsAt(lichess);
    const sending = lichessGame.movesAt(lichess);
    opensDashboard(browserHolding(kept));
    await waitFor(() => expect(sent).toHaveLength(1));
    await chessDashboard.continues(await firstCard());
    (await streams.live()).sends(lichessGame.full(''));
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));

    await chessGame.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should keep the focus on a link whose card Lichess’s answer moves down', async () => {
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id})]});
    opensDashboard(browserHolding({...local, lastPlayed: 9}, kept));
    await waitFor(() => expect(sent).toHaveLength(1));
    chessDashboard.continueOf(await firstCard()).focus();

    lets.answer();

    await waitFor(async () => expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 1 move', 'The board after 3 moves']));
    expect(chessDashboard.continueOf((await chessDashboard.cards('Your boards'))[1])).toHaveFocus();
  });

  test('should keep the focus on the link when Lichess’s answer replaces the kept copy', async () => {
    const {lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: twoMoveFen})]});
    opensDashboard(browserHolding(kept));
    chessDashboard.continueOf(await firstCard()).focus();

    lets.answer();

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(chessDashboard.continueOf(await firstCard())).toHaveFocus();
  });

  test('should come in Lichess’s order while they are going, before the games of two players here', async () => {
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: 'urgent01', fen: twoMoveFen}), listedGames.going({id: 'anytime1', fen: oneMoveFen})
    ]});

    opensDashboard(browserHolding(local));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 2 moves', 'The board after 1 move', 'The board after 3 moves']);
  });

  test('should come in one run with the finished games kept here, the newest first', async () => {
    listedGames.areAt(lichess, {finished: [
      listedGames.finished({id: 'newest01', lastMoveAt: 9, lastFen: endedAfterTwoMoves, moves: 'e4 e5'}),
      listedGames.finished({id: 'oldest01', lastMoveAt: 1})
    ]});

    opensDashboard(browserHolding({...local, ending: {type: 'drawn'}}));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 2 moves', 'The board after 3 moves', 'The board after 1 move']);
  });

  test('should be asked for again when the player comes back to the dashboard', async () => {
    const browser = signIn.siteBrowser();
    const sent = listedGames.areAt(lichess, {going: [listedGames.going()]});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAfter(Paths.home, Paths.games, browser);
    await firstCard();
    const askedBefore = sent.length;
    await chessDashboard.starts();

    await appAddress.back();

    await firstCard();
    await waitFor(() => expect(sent.length).toBeGreaterThan(askedBefore));
  });

  test('should not be shown to the player who signs in before Lichess has answered', async () => {
    const browser = signIn.siteBrowser();
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going()]});
    opensDashboard(browser);
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    listedGames.areAt(lichess, {});
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');

    lets.answer();

    await asksForRefusedGame();
    expect(await ownBoards.says(
      'None yet. Start a game while you are signed in, and it is listed here.')).toBeVisible();
  });

  test('should not hide from the next player that Lichess did not answer them', async () => {
    const browser = signIn.siteBrowser();
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going()]});
    opensDashboard(browser);
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    listedGames.areRefusedAt(lichess, 500);
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');

    lets.answer();

    await asksForRefusedGame();
    expect(await ownBoards.announces('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });

  test('should not call Lichess silent to a player who left while it was asked, and came back', async () => {
    const browser = signIn.siteBrowser();
    const {sent} = listedGames.areHeldAt(lichess, {});
    opensDashboard(browser);
    await waitFor(() => expect(sent).toHaveLength(1));
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');

    await waitFor(() => expect(sent).toHaveLength(2));
    expect(await ownBoards.announces('Asking Lichess for your games.')).toBeVisible();
  });

  test('should be asked for, and said to be, when the same player signs out and back in', async () => {
    const browser = browserHolding(kept);
    listedGames.areAt(lichess, {});
    opensDashboard(browser);
    await chessDashboard.removeOffered(await firstCard());

    await signsOutAndBackInBeforeLichessAnswers(browser);

    expect(await ownBoards.announces('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should not go on saying Lichess did not answer when the same player signs out and back in', async () => {
    const browser = signIn.siteBrowser();
    const notAnswered = 'Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.';
    listedGames.areRefusedAt(lichess, 500);
    opensDashboard(browser);
    await ownBoards.announces(notAnswered);

    await signsOutAndBackInBeforeLichessAnswers(browser);

    expect(await ownBoards.announces('Asking Lichess for your games.')).toBeVisible();
    expect(await ownBoards.saysIfAny(notAnswered)).toBeNull();
  });

  test('should be taken off the page when another player signs in', async () => {
    const browser = signIn.siteBrowser();
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    opensDashboard(browser);
    await firstCard();
    listedGames.areHeldAt(lichess, {});

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    expect(await ownBoards.announces('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should be asked for once when another player signs in', async () => {
    const browser = signIn.siteBrowser();
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    opensDashboard(browser);
    await firstCard();
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    const sent = listedGames.areAt(lichess, {going: [listedGames.going({id: 'graces01'})]});

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    await firstCard();
    expect(sent.map(({path, authorization}) => [path, authorization])).toEqual([
      ['/api/account/playing', 'Bearer lio_another'], ['/api/games/user/Grace', 'Bearer lio_another']
    ]);
  });

  test('should end the sign-in, and say so, when Lichess no longer takes it', async () => {
    listedGames.areRefusedAt(lichess, 401);

    opensDashboard();

    expect(await banners.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });
});

describe('the clock of a game on Lichess', () => {
  const tenMinutesKept: KeptGame = {...kept, clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}};

  const timeOfFirst = () => chessDashboard.timeOfFirst('Your boards');

  const tagsOfFirst = () => chessDashboard.tagsOfFirst('Your boards');

  test('should say how much time the player has left when it is their move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, speed: 'rapid', secondsLeft: 600})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('10:00 left');
  });

  test('should say no time while the computer is to move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: oneMoveFen, speed: 'rapid', secondsLeft: 600})]});

    opensDashboard();

    expect(chessDashboard.linkOf(await firstCard())).toHaveAccessibleDescription('Computer to move 1 move played.');
  });

  test('should say no time while the computer is to move, though this browser kept some', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: oneMoveFen, speed: 'rapid', secondsLeft: 420})]
    });

    opensDashboard(browserHolding({...tenMinutesKept, timeLeft: {white: 599_000, black: 599_000}}));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(chessDashboard.linkOf(await firstCard())).toHaveAccessibleDescription('Computer to move 1 move played.');
  });

  test('should say nothing of the clock it started with when Lichess gives only the time left', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({speed: 'rapid', secondsLeft: 600})]});

    opensDashboard();

    expect(await tagsOfFirst()).toEqual(['computer, level 3', 'white']);
  });

  test('should say the clock it started with when this browser keeps the game', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: twoMoveFen, speed: 'rapid', secondsLeft: 420})]
    });

    opensDashboard(browserHolding(tenMinutesKept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await tagsOfFirst()).toEqual(['computer, level 3', 'white', '10 minutes each']);
  });

  test('should say the time Lichess gives, not the time this browser kept', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: twoMoveFen, speed: 'rapid', secondsLeft: 420})]
    });

    opensDashboard(browserHolding({...tenMinutesKept, timeLeft: {white: 599_000, black: 599_000}}));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await timeOfFirst()).toBe('07:00 left');
  });

  test('should say how many days are left for the move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 48 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('2 days for this move');
  });

  test('should say two days for the move when there is an hour less', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 47 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('2 days for this move');
  });

  test('should say one day for the move when there is an hour more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 25 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('1 day for this move');
  });

  test('should say one day for the move when there are twelve hours more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 36 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('1 day for this move');
  });

  test('should say two days for the move when there are twelve hours more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 60 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('2 days for this move');
  });

  test('should say one day for a one-day move just begun', async () => {
    const secondsLeft = 24 * secondsInHour - 2;
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('1 day for this move');
  });

  test('should say the hours left for the move when more than an hour of its day is gone', async () => {
    const secondsLeft = 23 * secondsInHour - 60;
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('22:59:00 for this move');
  });

  test('should say the hours left for the move when there is less than a day', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: twoMoveFen, secondsLeft: 5 * secondsInHour})]});

    opensDashboard();

    expect(await timeOfFirst()).toBe('5:00:00 for this move');
  });

  test('should say the clock a finished game started with', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {clock: {initial: 600, increment: 5}}})]});

    opensDashboard();

    expect(await tagsOfFirst()).toEqual(['computer, level 3', 'white', '10 minutes each, plus 5 seconds a move']);
  });

  test('should say the days a finished game gave each move', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {daysPerTurn: 3}})]});

    opensDashboard();

    expect(await tagsOfFirst()).toEqual(['computer, level 3', 'white', '3 days a move']);
  });

  test('should say a finished game had no clock when Lichess names none', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished()]});

    opensDashboard();

    expect(await tagsOfFirst()).toEqual(['computer, level 3', 'white', 'no clock']);
  });
});

describe('what Your boards says', () => {
  test('should say where a player’s games are kept', async () => {
    opensDashboard();

    expect(await ownBoards.says('Games you play while signed in, shown only while you are signed in. ' +
      'This browser keeps games for two players. Lichess keeps your online games, ' +
      'and your newest are listed here.')).toBeVisible();
  });

  test('should say Lichess is busy, and keep the boards this browser has', async () => {
    listedGames.areRefusedAt(lichess, 429);

    opensDashboard(browserHolding(local));

    expect(await ownBoards.announces('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 3 moves']);
  });

  test('should say Lichess did not answer', async () => {
    listedGames.areRefusedAt(lichess, 500);

    opensDashboard();

    expect(await ownBoards.announces('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await ownBoards.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });

  test('should show the games still going, and say some may be missing, when the finished ones are refused', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: oneMoveFen})]});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensDashboard();

    expect(await ownBoards.announces('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
  });

  test('should say some games may be missing when Lichess hides a board, and not that there are none', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: listedGames.hiddenBoard})]});

    opensDashboard();

    expect(await ownBoards.announces(hiddenSaid)).toBeVisible();
    expect(await ownBoards.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });

  test('should not say a game is missing when this browser keeps the one Lichess hides', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: listedGames.hiddenBoard})], finished: [listedGames.finished()]
    });

    opensDashboard(browserHolding(kept));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards')).toHaveLength(2);
    expect(await ownBoards.saysIfAny(hiddenSaid)).toBeNull();
  });

  test('should say only that Lichess is busy when it hides a board and refuses the finished games', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: listedGames.hiddenBoard})]});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensDashboard();

    expect(await ownBoards.announces('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await ownBoards.saysIfAny(hiddenSaid)).toBeNull();
  });

  test('should leave Remove on a kept game that is not going when the finished ones are refused', async () => {
    listedGames.areAt(lichess, {});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensDashboard(browserHolding(kept));

    await ownBoards.announces('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.');
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should not say there are none when none are going and the finished ones are refused', async () => {
    listedGames.areAt(lichess, {});
    listedGames.finishedAreRefusedAt(lichess, 500);

    opensDashboard();

    expect(await ownBoards.announces('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await ownBoards.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });
});

describe('starting a game against the computer', () => {
  test('should be among the player’s boards one step back, with what they chose still chosen', async () => {
    newGame.lichessStarts('Xe0KZgVJ');
    lichessGame.streamsAt(lichess);
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAfter(Paths.home, Paths.games, browser);
    await newGame.forOnePlayer();
    await newGame.starts();
    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));

    await appAddress.back();

    await signIn.reaches(`${Paths.games}?games-players=1`);
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['A board set up for a new game']);
  });
});

describe('starting a game while Lichess is asked for the others', () => {
  test('should start it once Lichess has left the list unanswered for ten seconds', async () => {
    const {time, passes} = playersTime.stepped();
    const list = listedGames.areHeldAt(lichess, {});
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    opensDashboard(signIn.siteBrowser(), 'Ryan_D', time);
    await newGame.forOnePlayer();
    await waitFor(() => expect(list.sent).toHaveLength(1));
    await newGame.starts();
    await passes(10 * millisecondsInSecond - 1);
    expect(asked).toEqual([]);

    await passes(1);

    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
    expect(asked).toHaveLength(1);
  });
});
