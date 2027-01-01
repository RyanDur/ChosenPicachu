import type {Page} from '@page/pageWindow';
import {freshBrowser} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import {KeptGame, keptGames} from '..';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const shelfIn = (page: Page) => keptGames.readFrom(page).orElse({games: [], unreadable: []});

const blockedTab = blockedStorage.altogether(freshBrowser().tab());

describe('the games kept in a browser', () => {
  test('should be none before a game is kept', () => {
    const page = freshBrowser().tab();
    expect(shelfIn(page).games).toEqual([]);
  });

  test('should hold a game with its moves', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, oneMoveGame);

    expect(shelfIn(page).games).toEqual([oneMoveGame]);
  });

  test('should hold whose game it is', () => {
    const page = freshBrowser().tab();
    const owned: KeptGame = {...oneMoveGame, owner: 'Ryan_D'};

    keptGames.writeTo(page, owned);

    expect(shelfIn(page).games).toEqual([owned]);
  });

  test('should hold a game written before games had owners, as nobody’s', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem(keptGames.keyOf('one'), '{"lastPlayed":1,"moves":[{"from":"e2","to":"e4"}]}');

    expect(shelfIn(page).games).toEqual([oneMoveGame]);
  });

  test('should hold a game against the computer, with its level and the side played', () => {
    const page = freshBrowser().tab();
    const computerGame: KeptGame = {
      ...oneMoveGame, type: 'online', opponent: {type: 'computer', level: 3}, side: 'white'
    };

    keptGames.writeTo(page, computerGame);

    expect(shelfIn(page).games).toEqual([computerGame]);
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
    const personGame: KeptGame = {
      ...oneMoveGame, type: 'online', opponent: {type: 'person', name: 'iris_mori'}, side: 'white'
    };

    keptGames.writeTo(page, personGame);

    expect(shelfIn(page).games).toEqual([personGame]);
  });

  test('should hold a game against a person with no name', () => {
    const page = freshBrowser().tab();
    const againstSomeone: KeptGame = {...oneMoveGame, type: 'online', opponent: {type: 'person'}, side: 'black'};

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
    const clockedGame: KeptGame = {...oneMoveGame, timeLeft: {white: 56_000, black: 60_000}};

    keptGames.writeTo(page, clockedGame);

    expect(shelfIn(page).games).toEqual([clockedGame]);
  });

  test('should hold how the players ended a game', () => {
    const page = freshBrowser().tab();
    const resigned: KeptGame = {...oneMoveGame, ending: {type: 'resigned', side: 'black'}};

    keptGames.writeTo(page, resigned);

    expect(shelfIn(page).games).toEqual([resigned]);
  });

  test('should hold a draw that a player claimed', () => {
    const page = freshBrowser().tab();
    const claimed: KeptGame = {...oneMoveGame, ending: {type: 'drawClaimed'}};

    keptGames.writeTo(page, claimed);

    expect(shelfIn(page).games).toEqual([claimed]);
  });

  test('should hold a draw that nobody agreed to', () => {
    const page = freshBrowser().tab();
    const notAgreed: KeptGame = {...oneMoveGame, ending: {type: 'drawnWithoutAgreement'}};

    keptGames.writeTo(page, notAgreed);

    expect(shelfIn(page).games).toEqual([notAgreed]);
  });

  test('should hold a game once, as it was last written', () => {
    const page = freshBrowser().tab();
    const twoMoveGame: KeptGame = {...oneMoveGame, moves: [...oneMoveGame.moves, {from: 'e7', to: 'e5'}]};
    keptGames.writeTo(page, oneMoveGame);

    keptGames.writeTo(page, twoMoveGame);

    expect(shelfIn(page).games).toEqual([twoMoveGame]);
  });

  test('should come newest first', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...oneMoveGame, id: 'older', lastPlayed: 1});
    keptGames.writeTo(page, {...oneMoveGame, id: 'newer', lastPlayed: 2});

    expect(shelfIn(page).games.map(({id}) => id)).toEqual(['newer', 'older']);
  });

  test('should leave out what others keep in the same browser', () => {
    const page = freshBrowser().tab();
    page.localStorage.setItem('theme', 'dark');

    expect(shelfIn(page)).toEqual({games: [], unreadable: []});
  });

  test('should name a game that is not written as one, and still hold the rest', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, oneMoveGame);
    page.localStorage.setItem(keptGames.keyOf('torn'), '{"moves":');

    expect(shelfIn(page)).toEqual({games: [oneMoveGame], unreadable: ['torn']});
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
    expect(keptGames.writeTo(blockedTab, oneMoveGame).either(() => 'kept', reason => reason)).toBe('blocked');
  });

  test('should say the browser is full when there is no more room', () => {
    const browser = freshBrowser();
    browser.fillsUp();

    expect(keptGames.writeTo(browser.tab(), oneMoveGame).either(() => 'kept', reason => reason)).toBe('full');
  });

  test('should no longer hold a game that is removed', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, oneMoveGame);

    keptGames.removeFrom(page, 'one');

    expect(shelfIn(page).games).toEqual([]);
  });

  test('should hold every other game when one is removed', () => {
    const page = freshBrowser().tab();
    const another: KeptGame = {...oneMoveGame, id: 'another'};
    keptGames.writeTo(page, oneMoveGame);
    keptGames.writeTo(page, another);

    keptGames.removeFrom(page, 'one');

    expect(shelfIn(page).games).toEqual([another]);
  });

  test('should say the browser blocks them when it lets nothing be removed', () => {
    expect(keptGames.removeFrom(blockedTab, 'one').either(() => 'removed', reason => reason)).toBe('blocked');
  });
});
