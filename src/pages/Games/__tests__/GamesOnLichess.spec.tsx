import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/address';
import {heldClock} from '@__test_support/heldClock';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {newGame} from '../Chess/newGame/__test_support/newGame';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {listedGames} from '../Chess/lichess/__test_support/listedGames';
import {signIn} from '../Chess/lichess/seat/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/keptGames';

const lichess = environment.lichessDomain;

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
  id: 'Qw8FX7qv', lastPlayed: 5, owner: 'Ryan_D', moves: []
};

const local: KeptGame = {
  type: 'local', id: 'one', lastPlayed: 3, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'd2', to: 'd4'}]
};

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const afterTwoMoves = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

const endedAfterTwoMoves = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1';

const secondsInAnHour = 3600;

const hiddenSaid = 'Lichess hides the board in blindfold mode, so some games in progress may be missing here.';

const aBrowserHolding = (...games: readonly KeptGame[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  games.forEach(game => keptGames.writeTo(browser.tab(), game));
  return browser;
};

const opensTheDashboard = (browser = signIn.siteBrowser(), player = 'Ryan_D') => {
  signIn.keptByAnotherTab({browser}, player, 'lio_madeUp');
  return signIn.gamesAt(Paths.games, signIn.asItIs, browser);
};

const aGameAskedForAfterEveryListIsRefused = async (): Promise<void> => {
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

const playsOnInAnotherTabOnceLichessHasListedTheGame = async (): Promise<void> => {
  const browser = aBrowserHolding(kept);
  listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});
  opensTheDashboard(browser);
  await chessDashboard.diagramSaid('The board after 2 moves');
  keptGames.writeTo(browser.tab(), {...kept, moves: local.moves, lastPlayed: Date.now()});
  await chessDashboard.diagramSaid('The board after 3 moves');
};

const firstCard = () => chessDashboard.firstOf('Your boards');

describe('a player’s games on Lichess', () => {
  test('should be listed in a browser that keeps none of them', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({level: 6, side: 'black', fen: afterOneMove})]});

    opensTheDashboard();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.tagsOfTheFirst('Your boards')).toEqual(['computer, level 6', 'black', 'no clock']);
    expect(chessDashboard.wordsOn(await firstCard(), 'Your move')).toBeVisible();
    expect(chessDashboard.continueOf(await firstCard())).toBeVisible();
  });

  test('should say whose move it is when it is the computer’s', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({side: 'white', fen: afterOneMove})]});

    opensTheDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'Computer to move')).toBeVisible();
  });

  test('should name the person they are against', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstAPerson({side: 'white', fen: afterOneMove})]});

    opensTheDashboard();

    expect(chessDashboard.headingOf(await firstCard(), 'You against iris_mori')).toBeVisible();
    expect(await chessDashboard.tagsOfTheFirst('Your boards')).toEqual(['online', 'white', 'no clock']);
    expect(chessDashboard.wordsOn(await firstCard(), 'iris_mori to move')).toBeVisible();
    expect(chessDashboard.continueOf(await firstCard())).toBeVisible();
  });

  test('should say how a finished one against a friend ended, and offer to replay it', async () => {
    listedGames.areAt(lichess, {finished: [
      {...listedGames.finishedAgainstAPerson(), status: 'resign', winner: 'black'}
    ]});

    opensTheDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'You resigned. iris_mori wins.')).toBeVisible();
    expect(chessDashboard.replayOf(await firstCard())).toBeVisible();
  });

  test('should say how a finished one ended, and offer to replay it', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({side: 'white', status: 'resign', winner: 'black'})]});

    opensTheDashboard();

    expect(chessDashboard.wordsOn(await firstCard(), 'You resigned. The computer wins.')).toBeVisible();
    expect(chessDashboard.replayOf(await firstCard())).toBeVisible();
  });

  test('should say a finished one is too fast to open here when Lichess does not send it', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {clock: {initial: 60, increment: 0}}})]});
    lichessGame.answersWith(lichess, 400);
    opensTheDashboard();

    await chessDashboard.replaysTheFirst('Your boards');

    expect(await signIn.says('That game is too fast to open here. You can open it on Lichess.')).toBeVisible();
  });

  test('should be drawn as Lichess has it when this browser keeps it too', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 2 moves']);
  });

  test('should follow play in another tab once Lichess has listed it', async () => {
    await playsOnInAnotherTabOnceLichessHasListedTheGame();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 3 moves']);
    expect(chessDashboard.wordsOn(await firstCard(), 'Computer to move')).toBeVisible();
  });

  test('should show a move another tab played while Lichess was asked', async () => {
    const browser = aBrowserHolding(kept);
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [
      listedGames.going({id: kept.id, fen: afterTwoMoves}), listedGames.going({id: 'another1', fen: afterOneMove})
    ]});
    opensTheDashboard(browser);
    await waitFor(() => expect(sent).toHaveLength(1));
    keptGames.writeTo(browser.tab(), {...kept, moves: local.moves, lastPlayed: Date.now()});

    lets.answer();

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move', 'The board after 3 moves']);
  });

  test('should offer no Remove on a game another tab started once Lichess has answered', async () => {
    const browser = aBrowserHolding(local);
    listedGames.areAt(lichess, {});
    opensTheDashboard(browser);
    await waitFor(() => expect(chessDashboard.heard()).not.toContain('Asking Lichess for your games.'));

    keptGames.writeTo(browser.tab(), {...kept, lastPlayed: Date.now()});

    await chessDashboard.diagramSaid('A board set up for a new game');
    const [startedElsewhere, forTwoPlayers] = await chessDashboard.cards('Your boards');
    expect(chessDashboard.removeOf(startedElsewhere)).toBeNull();
    expect(chessDashboard.removeOf(forTwoPlayers)).toBeVisible();
  });

  test('should move to the finished games when another tab ends it', async () => {
    const browser = aBrowserHolding(kept);
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: kept.id, fen: afterTwoMoves}), listedGames.going({id: 'another1', fen: afterOneMove})
    ]});
    opensTheDashboard(browser);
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
    await playsOnInAnotherTabOnceLichessHasListedTheGame();

    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should offer no Remove', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should leave Remove on a kept game Lichess no longer lists', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({id: 'iet0Heir'})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should show the kept copy while Lichess is asked', async () => {
    listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['A board set up for a new game']);
    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
  });

  test('should offer no Remove while Lichess is asked whether it lists the game', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensTheDashboard(aBrowserHolding(kept));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should leave Remove on a game for two players while Lichess is asked', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensTheDashboard(aBrowserHolding(local));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should offer Remove on a kept game once Lichess has not answered', async () => {
    listedGames.areRefusedAt(lichess, 500);

    opensTheDashboard(aBrowserHolding(kept));

    expect(await chessDashboard.removeOffered(await firstCard())).toBeVisible();
  });

  test('should offer Remove again to a player who signs in after Lichess ended their sign-in', async () => {
    const browser = aBrowserHolding(kept);
    listedGames.areRefusedAt(lichess, 401);
    opensTheDashboard(browser);
    await signIn.opener();
    listedGames.areAt(lichess, {});

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_another');

    expect(await chessDashboard.removeOffered(await firstCard())).toBeVisible();
  });

  test('should leave Remove on an anonymous game while Lichess is asked', async () => {
    const {sent} = listedGames.areHeldAt(lichess, {});

    opensTheDashboard(aBrowserHolding({...kept, owner: undefined}));

    await waitFor(() => expect(sent).toHaveLength(1));
    const [card] = await chessDashboard.cards('Anonymous boards on this browser');
    expect(chessDashboard.removeOf(card)).toBeVisible();
  });

  test('should leave Remove on an anonymous copy of a game Lichess lists', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id})]});

    opensTheDashboard(aBrowserHolding({...kept, owner: undefined}));

    await firstCard();
    const [card] = await chessDashboard.cards('Anonymous boards on this browser');
    expect(chessDashboard.removeOf(card)).toBeVisible();
  });

  test('should ask about removing on the anonymous copy alone', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id})]});
    opensTheDashboard(aBrowserHolding({...kept, owner: undefined}));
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
    opensTheDashboard(aBrowserHolding(kept));
    await waitFor(() => expect(sent).toHaveLength(1));
    await chessDashboard.continues(await firstCard());
    (await streams.live()).sends(lichessGame.full(''));
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));

    await chessGame.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should keep the focus on a link whose card Lichess’s answer moves down', async () => {
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id})]});
    opensTheDashboard(aBrowserHolding({...local, lastPlayed: 9}, kept));
    await waitFor(() => expect(sent).toHaveLength(1));
    chessDashboard.continueOf(await firstCard()).focus();

    lets.answer();

    await waitFor(async () => expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 1 move', 'The board after 3 moves']));
    expect(chessDashboard.continueOf((await chessDashboard.cards('Your boards'))[1])).toHaveFocus();
  });

  test('should keep the focus on the link when Lichess’s answer replaces the kept copy', async () => {
    const {lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});
    opensTheDashboard(aBrowserHolding(kept));
    chessDashboard.continueOf(await firstCard()).focus();

    lets.answer();

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(chessDashboard.continueOf(await firstCard())).toHaveFocus();
  });

  test('should come in Lichess’s order while they are going, before the games of two players here', async () => {
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: 'urgent01', fen: afterTwoMoves}), listedGames.going({id: 'anytime1', fen: afterOneMove})
    ]});

    opensTheDashboard(aBrowserHolding(local));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 2 moves', 'The board after 1 move', 'The board after 3 moves']);
  });

  test('should come in one run with the finished games kept here, the newest first', async () => {
    listedGames.areAt(lichess, {finished: [
      listedGames.finished({id: 'newest01', lastMoveAt: 9, lastFen: endedAfterTwoMoves, moves: 'e4 e5'}),
      listedGames.finished({id: 'oldest01', lastMoveAt: 1})
    ]});

    opensTheDashboard(aBrowserHolding({...local, ending: {type: 'drawn'}}));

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
    opensTheDashboard(browser);
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    listedGames.areAt(lichess, {});
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');

    lets.answer();

    await aGameAskedForAfterEveryListIsRefused();
    expect(await chessDashboard.says(
      'None yet. Start a game while you are signed in, and it is listed here.')).toBeVisible();
  });

  test('should not hide from the next player that Lichess did not answer them', async () => {
    const browser = signIn.siteBrowser();
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going()]});
    opensTheDashboard(browser);
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    listedGames.areRefusedAt(lichess, 500);
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');

    lets.answer();

    await aGameAskedForAfterEveryListIsRefused();
    expect(await chessDashboard.says('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });

  test('should not call Lichess silent to a player who left while it was asked, and came back', async () => {
    const browser = signIn.siteBrowser();
    const {sent} = listedGames.areHeldAt(lichess, {});
    opensTheDashboard(browser);
    await waitFor(() => expect(sent).toHaveLength(1));
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');

    await waitFor(() => expect(sent).toHaveLength(2));
    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
  });

  test('should be asked for, and said to be, when the same player signs out and back in', async () => {
    const browser = aBrowserHolding(kept);
    listedGames.areAt(lichess, {});
    opensTheDashboard(browser);
    await chessDashboard.removeOffered(await firstCard());

    await signsOutAndBackInBeforeLichessAnswers(browser);

    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.removeOf(await firstCard())).toBeNull();
  });

  test('should not go on saying Lichess did not answer when the same player signs out and back in', async () => {
    const browser = signIn.siteBrowser();
    const notAnswered = 'Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.';
    listedGames.areRefusedAt(lichess, 500);
    opensTheDashboard(browser);
    await chessDashboard.says(notAnswered);

    await signsOutAndBackInBeforeLichessAnswers(browser);

    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.saysIfAny(notAnswered)).toBeNull();
  });

  test('should be taken off the page when another player signs in', async () => {
    const browser = signIn.siteBrowser();
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    opensTheDashboard(browser);
    await firstCard();
    listedGames.areHeldAt(lichess, {});

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should be asked for once when another player signs in', async () => {
    const browser = signIn.siteBrowser();
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    opensTheDashboard(browser);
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

    opensTheDashboard();

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });
});

describe('the clock of a game on Lichess', () => {
  const tenMinutesKept: KeptGame = {...kept, clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0}};

  const timeOfTheFirst = () => chessDashboard.timeOfTheFirst('Your boards');

  const tagsOfTheFirst = () => chessDashboard.tagsOfTheFirst('Your boards');

  test('should say how much time the player has left when it is their move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, speed: 'rapid', secondsLeft: 600})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('10:00 left');
  });

  test('should say no time while the computer is to move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterOneMove, speed: 'rapid', secondsLeft: 600})]});

    opensTheDashboard();

    expect(chessDashboard.linkOf(await firstCard())).toHaveAccessibleDescription('Computer to move 1 move played.');
  });

  test('should say no time while the computer is to move, though this browser kept some', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: afterOneMove, speed: 'rapid', secondsLeft: 420})]
    });

    opensTheDashboard(aBrowserHolding({...tenMinutesKept, timeLeft: {white: 599_000, black: 599_000}}));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(chessDashboard.linkOf(await firstCard())).toHaveAccessibleDescription('Computer to move 1 move played.');
  });

  test('should say nothing of the clock it started with when Lichess gives only the time left', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({speed: 'rapid', secondsLeft: 600})]});

    opensTheDashboard();

    expect(await tagsOfTheFirst()).toEqual(['computer, level 3', 'white']);
  });

  test('should say the clock it started with when this browser keeps the game', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: afterTwoMoves, speed: 'rapid', secondsLeft: 420})]
    });

    opensTheDashboard(aBrowserHolding(tenMinutesKept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await tagsOfTheFirst()).toEqual(['computer, level 3', 'white', '10 minutes each']);
  });

  test('should say the time Lichess gives, not the time this browser kept', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: afterTwoMoves, speed: 'rapid', secondsLeft: 420})]
    });

    opensTheDashboard(aBrowserHolding({...tenMinutesKept, timeLeft: {white: 599_000, black: 599_000}}));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await timeOfTheFirst()).toBe('07:00 left');
  });

  test('should say how many days are left for the move', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 48 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('2 days for this move');
  });

  test('should say two days for the move when there is an hour less', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 47 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('2 days for this move');
  });

  test('should say one day for the move when there is an hour more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 25 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('1 day for this move');
  });

  test('should say one day for the move when there are twelve hours more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 36 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('1 day for this move');
  });

  test('should say two days for the move when there are twelve hours more', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 60 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('2 days for this move');
  });

  test('should say one day for a one-day move just begun', async () => {
    const secondsLeft = 24 * secondsInAnHour - 2;
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('1 day for this move');
  });

  test('should say the hours left for the move when more than an hour of its day is gone', async () => {
    const secondsLeft = 23 * secondsInAnHour - 60;
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('22:59:00 for this move');
  });

  test('should say the hours left for the move when there is less than a day', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterTwoMoves, secondsLeft: 5 * secondsInAnHour})]});

    opensTheDashboard();

    expect(await timeOfTheFirst()).toBe('5:00:00 for this move');
  });

  test('should say the clock a finished game started with', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {clock: {initial: 600, increment: 5}}})]});

    opensTheDashboard();

    expect(await tagsOfTheFirst()).toEqual(['computer, level 3', 'white', '10 minutes each, plus 5 seconds a move']);
  });

  test('should say the days a finished game gave each move', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({timed: {daysPerTurn: 3}})]});

    opensTheDashboard();

    expect(await tagsOfTheFirst()).toEqual(['computer, level 3', 'white', '3 days a move']);
  });

  test('should say a finished game had no clock when Lichess names none', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished()]});

    opensTheDashboard();

    expect(await tagsOfTheFirst()).toEqual(['computer, level 3', 'white', 'no clock']);
  });
});

describe('what Your boards says', () => {
  test('should say where a player’s games are kept', async () => {
    opensTheDashboard();

    expect(await chessDashboard.says('Games you play while signed in, shown only while you are signed in. ' +
      'This browser keeps games for two players. Lichess keeps your online games, ' +
      'and your newest are listed here.')).toBeVisible();
  });

  test('should say Lichess is busy, and keep the boards this browser has', async () => {
    listedGames.areRefusedAt(lichess, 429);

    opensTheDashboard(aBrowserHolding(local));

    expect(await chessDashboard.says('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 3 moves']);
  });

  test('should say Lichess did not answer', async () => {
    listedGames.areRefusedAt(lichess, 500);

    opensTheDashboard();

    expect(await chessDashboard.says('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(chessDashboard.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });

  test('should show the games still going, and say some may be missing, when the finished ones are refused', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: afterOneMove})]});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensTheDashboard();

    expect(await chessDashboard.says('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
  });

  test('should say some games may be missing when Lichess hides a board, and not that there are none', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: listedGames.hiddenBoard})]});

    opensTheDashboard();

    expect(await chessDashboard.says(hiddenSaid)).toBeVisible();
    expect(chessDashboard.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });

  test('should not say a game is missing when this browser keeps the one Lichess hides', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: kept.id, fen: listedGames.hiddenBoard})], finished: [listedGames.finished()]
    });

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards')).toHaveLength(2);
    expect(chessDashboard.saysIfAny(hiddenSaid)).toBeNull();
  });

  test('should say only that Lichess is busy when it hides a board and refuses the finished games', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: listedGames.hiddenBoard})]});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensTheDashboard();

    expect(await chessDashboard.says('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(chessDashboard.saysIfAny(hiddenSaid)).toBeNull();
  });

  test('should leave Remove on a kept game that is not going when the finished ones are refused', async () => {
    listedGames.areAt(lichess, {});
    listedGames.finishedAreRefusedAt(lichess, 429);

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.says('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.');
    expect(chessDashboard.removeOf(await firstCard())).toBeVisible();
  });

  test('should not say there are none when none are going and the finished ones are refused', async () => {
    listedGames.areAt(lichess, {});
    listedGames.finishedAreRefusedAt(lichess, 500);

    opensTheDashboard();

    expect(await chessDashboard.says('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(chessDashboard.saysIfAny(/^None yet\. Start a game/)).toBeNull();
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
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should start it once Lichess has left the list unanswered for ten seconds', async () => {
    heldClock.hold();
    const list = listedGames.areHeldAt(lichess, {});
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    opensTheDashboard();
    await newGame.forOnePlayer();
    await waitFor(() => expect(list.sent).toHaveLength(1));
    await newGame.starts();
    expect(asked).toEqual([]);

    await heldClock.moves(10_000);

    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
    expect(asked).toHaveLength(1);
  });
});
