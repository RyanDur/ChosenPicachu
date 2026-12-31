import {waitFor} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {playersTime} from '../Chess/__test_support/playersTime';
import {typingPauseWaitMilliseconds} from '../Chess/__test_support/typingPauseWaitMilliseconds';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {clockChoice} from '../Chess/newGame/NewGame/ClockChoice/__test_support/clockChoice';
import {newGame} from '../Chess/newGame/NewGame/__test_support/newGame';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {stillnessMilliseconds} from '../Chess/stillnessMilliseconds';

const tenPlusFive = 'games-clock=whole&games-time=10&games-added=5';

const tenMinutesPlusFive = {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 5};

const clockTooFastWords = 'The clock is too fast for an online game. Open Clock to change it.';

const gamesWith = (choices: string): string => `${Paths.games}?${choices}`;

const keptIn = (browser: FreshBrowser): readonly KeptGame[] =>
  keptGames.readFrom(browser.tab()).map(({games}) => games).orElse([]);

const clocksKeptIn = (browser: FreshBrowser) => keptIn(browser).map(({clock}) => clock);

const signedInWith = async (choices: string): Promise<FreshBrowser> => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(gamesWith(choices), signIn.asItIs, browser);
  await signIn.player('Ryan_D');
  return browser;
};

const opensOnSteppedTime = (at: string, {cameFrom}: {readonly cameFrom?: string} = {}) => {
  const {time, passes} = playersTime.stepped();
  maybe(cameFrom).either(
    before => signIn.gamesAfter(before, at, signIn.siteBrowser(), time),
    () => signIn.gamesAt(at, signIn.asItIs, signIn.siteBrowser(), time)
  );
  return {passes, typingPauses: () => passes(typingPauseWaitMilliseconds)};
};

describe('choosing a clock', () => {
  test('should start with fifteen minutes each', async () => {
    signIn.gamesAt(Paths.games);

    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 15 minutes each. Change it.');
  });

  test('should be found by its heading in the menu', async () => {
    signIn.gamesAt(Paths.games);

    await clockChoice.opens();

    expect(clockChoice.title()).toBeInTheDocument();
  });

  test('should say the clock in words', async () => {
    signIn.gamesAt(Paths.games);

    await clockChoice.ofKind('whole game');
    await clockChoice.startingWith('10');
    await clockChoice.adding('5');

    expect(await clockChoice.opener()).toHaveTextContent('10 minutes each, plus 5 seconds a move');
  });

  test('should say a single hour and a single second as one', async () => {
    signIn.gamesAt(Paths.games);

    await clockChoice.ofKind('whole game');
    await clockChoice.inUnit('hours');
    await clockChoice.adding('1');

    expect(await clockChoice.opener()).toHaveTextContent('1 hour each, plus 1 second a move');
  });

  test('should take seconds from a list', async () => {
    signIn.gamesAt(Paths.games);

    await clockChoice.ofKind('whole game');
    await clockChoice.inUnit('seconds');
    await clockChoice.startingWithSeconds('90');

    expect(await clockChoice.opener()).toHaveTextContent('90 seconds each');
  });

  test('should take a number of days for each move', async () => {
    signIn.gamesAt(Paths.games);

    await clockChoice.ofKind('each move');
    await clockChoice.lasting('7 days');

    expect(await clockChoice.opener()).toHaveTextContent('7 days a move');
  });

  test('should set a time past the limit to the limit, and say so', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');

    await clockChoice.startingWith('500');

    expect(clockChoice.startingWithField()).toHaveValue(180);
    expect(clockChoice.says('Lichess takes up to 180 minutes, so this is set to 180.')).toBeInTheDocument();
  });

  test('should set added seconds past the limit to the limit, and say so', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');

    await clockChoice.adding('75');

    expect(await clockChoice.opener()).toHaveTextContent('15 minutes each, plus 60 seconds a move');
    expect(clockChoice.says('Lichess adds up to 60 seconds a move, so this is set to 60.')).toBeInTheDocument();
  });

  test('should still say why the time was set to the limit while the player types what is added', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');
    await clockChoice.startingWith('500');

    await clockChoice.adding('5');

    expect(clockChoice.says('Lichess takes up to 180 minutes, so this is set to 180.')).toBeInTheDocument();
  });

  test('should still say why the added seconds were set to the limit while the player types the time', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');
    await clockChoice.adding('75');

    await clockChoice.startingWith('10');

    expect(clockChoice.says('Lichess adds up to 60 seconds a move, so this is set to 60.')).toBeInTheDocument();
  });

  test('should say both when both are past their limits', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');

    await clockChoice.adding('75');
    await clockChoice.startingWith('500');

    expect(clockChoice.says('Lichess takes up to 180 minutes, so this is set to 180. ' +
      'Lichess adds up to 60 seconds a move, so this is set to 60.')).toBeInTheDocument();
  });

  test('should stop saying so once the player looks at another kind of clock', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');
    await clockChoice.startingWith('500');

    await clockChoice.ofKind('each move');
    await clockChoice.ofKind('whole game');

    expect(clockChoice.startingWithField()).toHaveValue(180);
    expect(clockChoice.saysIfAny('Lichess takes up to 180 minutes, so this is set to 180.')).not.toBeInTheDocument();
  });

  test('should stop saying so once the player goes back to another time', async () => {
    signIn.gamesAfter(gamesWith('games-clock=whole&games-time=30'), gamesWith(tenPlusFive), signIn.siteBrowser());
    await clockChoice.startingWith('500');
    await clockChoice.leavesField();

    await appAddress.back();

    await waitFor(() => expect(clockChoice.startingWithField()).toHaveValue(30));
    expect(clockChoice.saysIfAny('Lichess takes up to 180 minutes, so this is set to 180.')).not.toBeInTheDocument();
  });

  test('should stop saying so once the player empties the field', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');
    await clockChoice.startingWith('500');

    await clockChoice.empties();

    expect(clockChoice.saysIfAny('Lichess takes up to 180 minutes, so this is set to 180.')).not.toBeInTheDocument();
  });

  test('should still say so when the player changes how many play', async () => {
    signIn.gamesAt(gamesWith(tenPlusFive));
    await clockChoice.startingWith('500');
    await clockChoice.adding('75');

    await newGame.forOnePlayer();

    expect(clockChoice.says('Lichess takes up to 180 minutes, so this is set to 180. ' +
      'Lichess adds up to 60 seconds a move, so this is set to 60.')).toBeInTheDocument();
  });

  test('should keep the time it had when the player empties the field and leaves it', async () => {
    signIn.gamesAt(gamesWith(tenPlusFive));

    await clockChoice.empties();
    expect(clockChoice.startingWithField()).toHaveValue(null);
    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(10);
  });

  test('should add no seconds when the player empties what is added', async () => {
    signIn.gamesAt(gamesWith(tenPlusFive));

    await clockChoice.addsNothing();

    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 10 minutes each. Change it.');
  });

  test('should be kept in the address', async () => {
    signIn.gamesAt(Paths.games);
    await clockChoice.ofKind('whole game');
    await clockChoice.startingWith('10');

    await clockChoice.adding('5');

    await waitFor(() => expect(signIn.address()).toBe(gamesWith('games-time=10&games-added=5')));
  });

  test('should come back to the same time after a look at the other kinds', async () => {
    signIn.gamesAt(gamesWith(tenPlusFive));

    await clockChoice.ofKind('each move');
    await clockChoice.ofKind('whole game');

    expect(await clockChoice.opener()).toHaveTextContent('10 minutes each, plus 5 seconds a move');
  });
});

describe('a time still being typed', () => {
  const tenMinutes = gamesWith('games-clock=whole&games-time=10');
  const thirtyMinutes = gamesWith('games-clock=whole&games-time=30');

  test('should be said on the card before it is in the address', async () => {
    opensOnSteppedTime(tenMinutes);

    await clockChoice.startingWith('20');

    expect(await clockChoice.opener()).toHaveTextContent('20 minutes each');
    expect(signIn.address()).toBe(tenMinutes);
  });

  test('should stay out of the address when the player types on before the pause is over', async () => {
    const {passes} = opensOnSteppedTime(tenMinutes);
    const mostOfThePause = stillnessMilliseconds - 50;
    await clockChoice.startingWith('2');
    await passes(mostOfThePause);
    await clockChoice.typesOn('0');

    await passes(mostOfThePause);

    expect(signIn.address()).toBe(tenMinutes);
  });

  test('should be in the address as soon as the player leaves the field', async () => {
    opensOnSteppedTime(tenMinutes);
    await clockChoice.startingWith('20');

    await clockChoice.leavesField();

    expect(signIn.address()).toBe(gamesWith('games-time=20'));
  });

  test('should keep both numbers when one is typed straight after the other', async () => {
    opensOnSteppedTime(tenMinutes);

    await clockChoice.startingWith('20');
    await clockChoice.adding('5');

    expect(await clockChoice.opener()).toHaveTextContent('20 minutes each, plus 5 seconds a move');
  });

  test('should be dropped when the player goes back', async () => {
    const {typingPauses} = opensOnSteppedTime(tenMinutes, {cameFrom: thirtyMinutes});
    await clockChoice.startingWith('20');

    await appAddress.backWhileTyping();
    await signIn.reaches(thirtyMinutes);
    await typingPauses();

    expect(signIn.address()).toBe(thirtyMinutes);
    expect(await clockChoice.opener()).toHaveTextContent('30 minutes each');
  });
});

describe('a time emptied one digit at a time', () => {
  const tenMinutes = gamesWith('games-time=10');
  const oneMinute = gamesWith('games-time=1');
  const thirtyMinutes = gamesWith('games-time=30');

  const emptiesPausingAtOneMinute = async (typingPauses: () => Promise<void>): Promise<void> => {
    await clockChoice.deletesDigit();
    await typingPauses();
    await signIn.reaches(oneMinute);
    await clockChoice.deletesDigit();
    await typingPauses();
  };

  const goesBackToThirtyMinutes = async (): Promise<void> => {
    await appAddress.backWhileTyping();
    await signIn.reaches(thirtyMinutes);
  };

  test('should be the time it was before, once the player leaves the field', async () => {
    opensOnSteppedTime(gamesWith('games-time=120'));
    await clockChoice.deletesDigits(3);

    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(120);
  });

  test('should be the time it was before on the card, while the field is still empty', async () => {
    opensOnSteppedTime(tenMinutes);

    await clockChoice.deletesDigits(2);

    expect(clockChoice.startingWithField()).toHaveValue(null);
    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 10 minutes each. Change it.');
  });

  test('should be the time it was before, when the digit left was already in the address', async () => {
    const {typingPauses} = opensOnSteppedTime(tenMinutes);

    await emptiesPausingAtOneMinute(typingPauses);

    expect(signIn.address()).toBe(tenMinutes);
    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 10 minutes each. Change it.');
  });

  test('should be back in the field once the player leaves it, when the digit left was already in the address', async () => {
    const {typingPauses} = opensOnSteppedTime(tenMinutes);
    await emptiesPausingAtOneMinute(typingPauses);

    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(10);
  });

  test('should be the time typed next, when the player types another', async () => {
    opensOnSteppedTime(tenMinutes);
    await clockChoice.deletesDigits(2);

    await clockChoice.typesOn('25');
    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(25);
    expect(signIn.address()).toBe(gamesWith('games-time=25'));
  });

  test('should be the time the player set last, when they come back to the field to empty it', async () => {
    opensOnSteppedTime(tenMinutes);
    await clockChoice.startingWith('25');
    await clockChoice.leavesField();

    await clockChoice.deletesDigits(2);
    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(25);
  });

  test('should be the time in the address the player goes back to', async () => {
    const {typingPauses} = opensOnSteppedTime(tenMinutes, {cameFrom: thirtyMinutes});
    await clockChoice.deletesDigits(2);

    await goesBackToThirtyMinutes();
    await typingPauses();

    expect(signIn.address()).toBe(thirtyMinutes);
    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 30 minutes each. Change it.');
  });

  test('should be the time gone back to, in the field once the player leaves it', async () => {
    const {typingPauses} = opensOnSteppedTime(tenMinutes, {cameFrom: thirtyMinutes});
    await clockChoice.deletesDigits(2);
    await goesBackToThirtyMinutes();
    await typingPauses();

    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(30);
  });

  test('should be the time gone back to, when the player types over that one and empties it too', async () => {
    opensOnSteppedTime(tenMinutes, {cameFrom: thirtyMinutes});
    await clockChoice.deletesDigits(2);
    await goesBackToThirtyMinutes();

    await clockChoice.typesOn('5');
    await clockChoice.deletesDigit();
    await clockChoice.leavesField();

    expect(clockChoice.startingWithField()).toHaveValue(30);
  });
});

describe('a clock in the address that Lichess does not take', () => {
  test('should be the longest it takes when it is too long', async () => {
    signIn.gamesAt(gamesWith('games-clock=whole&games-time=500&games-added=99'));

    expect(await clockChoice.opener()).toHaveTextContent('180 minutes each, plus 60 seconds a move');
  });

  test('should be the shortest it takes when it is no time at all', async () => {
    signIn.gamesAt(gamesWith('games-clock=whole&games-time=0&games-added=-3'));

    expect(await clockChoice.opener()).toHaveTextContent('1 minute each');
  });

  test('should be the next number of seconds on the list when it is between two', async () => {
    signIn.gamesAt(gamesWith('games-clock=whole&games-time=31&games-unit=seconds'));

    expect(await clockChoice.opener()).toHaveTextContent('45 seconds each');
  });

  test('should be the most days it takes when there are too many', async () => {
    signIn.gamesAt(gamesWith('games-clock=move&games-days=400'));

    expect(await clockChoice.opener()).toHaveTextContent('14 days a move');
  });

  test('should be the one it starts with when it makes no sense', async () => {
    signIn.gamesAt(gamesWith('games-clock=sundial&games-time=noon'));

    expect(await clockChoice.opener()).toHaveTextContent('15 minutes each');
  });
});

describe('a clock too fast for an online game', () => {
  const twoMinutes = 'games-players=1&games-clock=whole&games-time=2';

  test('should be marked on the card, and in the menu with what would be enough', async () => {
    await signedInWith(twoMinutes);

    expect(await newGame.says(clockTooFastWords)).toBeVisible();
    expect(await clockChoice.opener())
      .toHaveAccessibleName('The clock: 2 minutes each. Too fast for an online game. Change it.');
    expect(clockChoice.says('Too fast for an online game. Lichess takes 3 minutes each or more here, ' +
      'or 2 minutes with 2 or more seconds added after each move.')).toBeInTheDocument();
  });

  test('should mark Start a game unavailable', async () => {
    await signedInWith(twoMinutes);

    await newGame.says(clockTooFastWords);

    expect(await newGame.startButton()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should start no game', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    await signedInWith(twoMinutes);
    await newGame.says(clockTooFastWords);

    await newGame.starts();

    expect(await newGame.says(clockTooFastWords)).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should be enough once the added seconds make up for it', async () => {
    await signedInWith(twoMinutes);

    await clockChoice.adding('2');

    expect(await clockChoice.opener())
      .toHaveAccessibleName('The clock: 2 minutes each, plus 2 seconds a move. Change it.');
  });

  test('should never be said of a clock that gives days for each move', async () => {
    await signedInWith('games-players=1&games-clock=move&games-days=1');

    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 1 day a move. Change it.');
  });

  test('should never be said of a game with no clock', async () => {
    await signedInWith('games-players=1&games-clock=none');

    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: no clock. Change it.');
  });

  test('should be fine for two players here, and too fast again for one, without changing', async () => {
    await signedInWith(twoMinutes);
    await newGame.says(clockTooFastWords);

    await newGame.forTwoPlayers();
    expect(await clockChoice.opener()).toHaveAccessibleName('The clock: 2 minutes each. Change it.');
    await newGame.forOnePlayer();

    expect(await clockChoice.opener())
      .toHaveAccessibleName('The clock: 2 minutes each. Too fast for an online game. Change it.');
  });
});

describe('the clock of a game for two players here', () => {
  test('should be kept with the game, and leave the address, once a move keeps it', async () => {
    const browser = signIn.siteBrowser();
    signIn.gamesAt(gamesWith(tenPlusFive), signIn.asItIs, browser);
    await newGame.startsHere();
    await chessGame.found();

    await chessGame.whitePlays();

    await waitFor(() => expect(clocksKeptIn(browser)).toEqual([tenMinutesPlusFive]));
    expect(signIn.address()).toBe(gamesWith(`games-board=${keptIn(browser)[0].id}`));
  });

  test('should survive a reload before the first move', async () => {
    const browser = signIn.siteBrowser();
    const visit = signIn.gamesAt(gamesWith(tenPlusFive), signIn.asItIs, browser);
    await newGame.startsHere();
    await chessGame.found();
    const address = signIn.address();
    visit.closes();

    visit.visitsAgain(address);
    await chessGame.found();
    await chessGame.whitePlays();

    await waitFor(() => expect(clocksKeptIn(browser)).toEqual([tenMinutesPlusFive]));
  });

  test('should be the clock of the next one when they play again', async () => {
    const browser = signIn.siteBrowser();
    signIn.gamesAt(gamesWith(tenPlusFive), signIn.asItIs, browser);
    await newGame.startsHere();
    await chessGame.found();
    await chessGame.whitePlays();
    await gameMenu.choose('Black resigns');

    await gameMenu.follow('Play again');
    await waitFor(async () => expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn'));
    await chessGame.whitePlays();

    await waitFor(() => expect(clocksKeptIn(browser)).toEqual([tenMinutesPlusFive, tenMinutesPlusFive]));
  });
});

describe('the clock of a game against the computer', () => {
  test('should be sent to Lichess, and kept with the game', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    const browser = await signedInWith(`games-players=1&${tenPlusFive}`);
    await newGame.playing('white');

    await newGame.starts();

    await waitFor(() => expect(asked)
      .toEqual([{level: '3', color: 'white', 'clock.limit': '600', 'clock.increment': '5'}]));
    await waitFor(() => expect(clocksKeptIn(browser)).toEqual([tenMinutesPlusFive]));
  });

  test('should be the one the player chose in the menu', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    await signedInWith('games-players=1');
    await clockChoice.startingWith('10');
    await waitFor(async () => expect(await clockChoice.opener()).toHaveTextContent('10 minutes each'));
    await newGame.playing('white');

    await newGame.starts();

    await waitFor(() => expect(asked)
      .toEqual([{level: '3', color: 'white', 'clock.limit': '600', 'clock.increment': '0'}]));
  });

  test('should be the clock of the next one when the player plays again', async () => {
    const asked = newGame.lichessStarts('aNewGame');
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {
      type: 'online', opponent: {type: 'computer', level: 3}, side: 'white', clock: {type: 'eachMove', days: 5},
      id: 'Xe0KZgVJ', lastPlayed: 1,
      owner: 'Ryan_D', moves: [], ending: {type: 'calledOff'}
    });
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(`${gamesWith('games-board=Xe0KZgVJ')}#chess-game`, signIn.asItIs, browser);
    await chessGame.found();

    await gameMenu.choose('Play again');

    await waitFor(() => expect(asked).toEqual([{level: '3', color: 'white', days: '5'}]));
  });

  test('should tag the card of its game', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {
      type: 'local', clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 5},
      id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]
    });
    signIn.gamesAt(Paths.games, signIn.asItIs, browser);

    expect(await chessDashboard.tagsOfFirst()).toEqual(['local', '10 minutes each, plus 5 seconds a move']);
  });
});
