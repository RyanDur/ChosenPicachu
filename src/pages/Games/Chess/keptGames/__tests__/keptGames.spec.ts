import type {Page} from '@page/pageWindow';
import {freshBrowser} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import {KeptGame, keptGames} from '..';

const afterOneMove: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const shelfIn = (page: Page) => keptGames.readFrom(page).orElse({games: [], unreadable: []});

const blockedTab = blockedStorage.altogether(freshBrowser().tab());

describe('the games kept in a browser', () => {
  test('should be none before a game is kept', () => {
    const page = freshBrowser().tab();
    expect(shelfIn(page).games).toEqual([]);
  });

  test('should hold a game with its moves', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, afterOneMove);

    expect(shelfIn(page).games).toEqual([afterOneMove]);
  });

  test('should hold whose game it is', () => {
    const page = freshBrowser().tab();
    const owned: KeptGame = {...afterOneMove, owner: 'Ryan_D'};

    keptGames.writeTo(page, owned);

    expect(shelfIn(page).games).toEqual([owned]);
  });

  test('should hold a game written before games had owners, as nobody’s', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(keptGames.keyOf('one'), '{"lastPlayed":1,"moves":[{"from":"e2","to":"e4"}]}');

    expect(shelfIn(page).games).toEqual([afterOneMove]);
  });

  test('should hold a game against the computer, with its level and the side played', () => {
    const page = freshBrowser().tab();
    const againstTheComputer: KeptGame = {
      ...afterOneMove, type: 'online', opponent: {type: 'computer', level: 3}, side: 'white'
    };

    keptGames.writeTo(page, againstTheComputer);

    expect(shelfIn(page).games).toEqual([againstTheComputer]);
  });

  test('should hold a game against the computer written when the computer was a kind of game', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(
      keptGames.keyOf('one'), '{"type":"computer","level":3,"side":"white","lastPlayed":1,"moves":[]}'
    );

    expect(shelfIn(page).games).toEqual([
      {type: 'online', opponent: {type: 'computer', level: 3}, side: 'white', id: 'one', lastPlayed: 1, moves: []}
    ]);
  });

  test('should write a game against the computer so that a tab open since before can read it', () => {
    const page = freshBrowser().tab();

    keptGames.writeTo(page, {
      type: 'online', opponent: {type: 'computer', level: 3}, side: 'white', id: 'one', lastPlayed: 1, moves: []
    });

    expect(JSON.parse(page.localStorage.getItem(keptGames.keyOf('one')) ?? ''))
      .toEqual({type: 'computer', level: 3, side: 'white', lastPlayed: 1, moves: []});
  });

  test('should hold a game against a person, with their name and the side played', () => {
    const page = freshBrowser().tab();
    const againstAPerson: KeptGame = {
      ...afterOneMove, type: 'online', opponent: {type: 'person', name: 'iris_mori'}, side: 'white'
    };

    keptGames.writeTo(page, againstAPerson);

    expect(shelfIn(page).games).toEqual([againstAPerson]);
  });

  test('should hold a game against a person with no name', () => {
    const page = freshBrowser().tab();
    const againstSomeone: KeptGame = {...afterOneMove, type: 'online', opponent: {type: 'person'}, side: 'black'};

    keptGames.writeTo(page, againstSomeone);

    expect(shelfIn(page).games).toEqual([againstSomeone]);
  });

  test('should name a game against the computer that has lost its level', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(
      keptGames.keyOf('torn'), '{"type":"computer","side":"white","lastPlayed":1,"moves":[]}'
    );

    expect(shelfIn(page)).toEqual({games: [], unreadable: ['torn']});
  });

  test('should hold the time each side has left', () => {
    const page = freshBrowser().tab();
    const onTheClock: KeptGame = {...afterOneMove, timeLeft: {white: 56_000, black: 60_000}};

    keptGames.writeTo(page, onTheClock);

    expect(shelfIn(page).games).toEqual([onTheClock]);
  });

  test('should hold how the players ended a game', () => {
    const page = freshBrowser().tab();
    const resigned: KeptGame = {...afterOneMove, ending: {type: 'resigned', side: 'black'}};

    keptGames.writeTo(page, resigned);

    expect(shelfIn(page).games).toEqual([resigned]);
  });

  test('should hold a draw that a player claimed', () => {
    const page = freshBrowser().tab();
    const claimed: KeptGame = {...afterOneMove, ending: {type: 'drawClaimed'}};

    keptGames.writeTo(page, claimed);

    expect(shelfIn(page).games).toEqual([claimed]);
  });

  test('should hold a game once, as it was last written', () => {
    const page = freshBrowser().tab();
    const afterTwoMoves: KeptGame = {...afterOneMove, moves: [...afterOneMove.moves, {from: 'e7', to: 'e5'}]};
    keptGames.writeTo(page, afterOneMove);

    keptGames.writeTo(page, afterTwoMoves);

    expect(shelfIn(page).games).toEqual([afterTwoMoves]);
  });

  test('should come newest first', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...afterOneMove, id: 'older', lastPlayed: 1});
    keptGames.writeTo(page, {...afterOneMove, id: 'newer', lastPlayed: 2});

    expect(shelfIn(page).games.map(({id}) => id)).toEqual(['newer', 'older']);
  });

  test('should leave out what others keep in the same browser', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem('theme', 'dark');

    expect(shelfIn(page)).toEqual({games: [], unreadable: []});
  });

  test('should name a game that is not written as one, and still hold the rest', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, afterOneMove);
    page.localStorage.setItem(keptGames.keyOf('torn'), '{"moves":');

    expect(shelfIn(page)).toEqual({games: [afterOneMove], unreadable: ['torn']});
  });

  test('should name a game with a square no board has', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(keptGames.keyOf('odd'), JSON.stringify({lastPlayed: 1, moves: [{from: 'e2', to: 'e9'}]}));

    expect(shelfIn(page).unreadable).toEqual(['odd']);
  });

  test('should leave a game it cannot read where it is', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(keptGames.keyOf('torn'), '{"moves":');

    shelfIn(page);

    expect(page.localStorage.getItem(keptGames.keyOf('torn'))).toBe('{"moves":');
  });

  test('should say the browser blocks them when it lets nothing be read', () => {
    expect(keptGames.readFrom(blockedTab).either(() => 'read', reason => reason)).toBe('blocked');
  });

  test('should say the browser blocks them when it lets nothing be written', () => {
    expect(keptGames.writeTo(blockedTab, afterOneMove).either(() => 'kept', reason => reason)).toBe('blocked');
  });

  test('should say the browser is full when there is no more room', () => {
    const browser = freshBrowser();
    browser.fillsUp();

    expect(keptGames.writeTo(browser.tab(), afterOneMove).either(() => 'kept', reason => reason)).toBe('full');
  });

  test('should no longer hold a game that is removed', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, afterOneMove);

    keptGames.removeFrom(page, 'one');

    expect(shelfIn(page).games).toEqual([]);
  });

  test('should hold every other game when one is removed', () => {
    const page = freshBrowser().tab();
    const another: KeptGame = {...afterOneMove, id: 'another'};
    keptGames.writeTo(page, afterOneMove);
    keptGames.writeTo(page, another);

    keptGames.removeFrom(page, 'one');

    expect(shelfIn(page).games).toEqual([another]);
  });

  test('should say the browser blocks them when it lets nothing be removed', () => {
    expect(keptGames.removeFrom(blockedTab, 'one').either(() => 'removed', reason => reason)).toBe('blocked');
  });
});
