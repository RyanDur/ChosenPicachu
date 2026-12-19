import {fillTheRoomLeft} from '../../__test_support/fillTheRoomLeft';
import {KeptGame, keptGames} from '..';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const shelf = () => keptGames.readFrom(window).orElse({games: [], unreadable: []});

const blockedBrowser = {
  get localStorage(): Storage {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  }
};

describe('the games kept in a browser', () => {
  afterEach(() => window.localStorage.clear());

  test('should be none before a game is kept', () => {
    expect(shelf().games).toEqual([]);
  });

  test('should hold a game with its moves', () => {
    keptGames.writeTo(window, afterOneMove);

    expect(shelf().games).toEqual([afterOneMove]);
  });

  test('should hold how the players ended a game', () => {
    const resigned: KeptGame = {...afterOneMove, ending: {type: 'resigned', side: 'black'}};

    keptGames.writeTo(window, resigned);

    expect(shelf().games).toEqual([resigned]);
  });

  test('should hold a draw that a player claimed', () => {
    const claimed: KeptGame = {...afterOneMove, ending: {type: 'drawClaimed'}};

    keptGames.writeTo(window, claimed);

    expect(shelf().games).toEqual([claimed]);
  });

  test('should hold a game once, as it was last written', () => {
    const afterTwoMoves: KeptGame = {...afterOneMove, moves: [...afterOneMove.moves, {from: 'e7', to: 'e5'}]};
    keptGames.writeTo(window, afterOneMove);

    keptGames.writeTo(window, afterTwoMoves);

    expect(shelf().games).toEqual([afterTwoMoves]);
  });

  test('should come newest first', () => {
    keptGames.writeTo(window, {...afterOneMove, id: 'older', lastPlayed: 1});
    keptGames.writeTo(window, {...afterOneMove, id: 'newer', lastPlayed: 2});

    expect(shelf().games.map(({id}) => id)).toEqual(['newer', 'older']);
  });

  test('should leave out what others keep in the same browser', () => {
    window.localStorage.setItem('theme', 'dark');

    expect(shelf()).toEqual({games: [], unreadable: []});
  });

  test('should name a game that is not written as one, and still hold the rest', () => {
    keptGames.writeTo(window, afterOneMove);
    window.localStorage.setItem(keptGames.keyOf('torn'), '{"moves":');

    expect(shelf()).toEqual({games: [afterOneMove], unreadable: ['torn']});
  });

  test('should name a game with a square no board has', () => {
    window.localStorage.setItem(keptGames.keyOf('odd'), JSON.stringify({lastPlayed: 1, moves: [{from: 'e2', to: 'e9'}]}));

    expect(shelf().unreadable).toEqual(['odd']);
  });

  test('should leave a game it cannot read where it is', () => {
    window.localStorage.setItem(keptGames.keyOf('torn'), '{"moves":');

    shelf();

    expect(window.localStorage.getItem(keptGames.keyOf('torn'))).toBe('{"moves":');
  });

  test('should say the browser blocks them when it lets nothing be read', () => {
    expect(keptGames.readFrom(blockedBrowser).either(() => 'read', reason => reason)).toBe('blocked');
  });

  test('should say the browser blocks them when it lets nothing be written', () => {
    expect(keptGames.writeTo(blockedBrowser, afterOneMove).either(() => 'kept', reason => reason)).toBe('blocked');
  });

  test('should say the browser is full when there is no more room', () => {
    fillTheRoomLeft();

    expect(keptGames.writeTo(window, afterOneMove).either(() => 'kept', reason => reason)).toBe('full');
  });

  test('should no longer hold a game that is removed', () => {
    keptGames.writeTo(window, afterOneMove);

    keptGames.removeFrom(window, 'one');

    expect(shelf().games).toEqual([]);
  });

  test('should hold every other game when one is removed', () => {
    const another: KeptGame = {...afterOneMove, id: 'another'};
    keptGames.writeTo(window, afterOneMove);
    keptGames.writeTo(window, another);

    keptGames.removeFrom(window, 'one');

    expect(shelf().games).toEqual([another]);
  });

  test('should say the browser blocks them when it lets nothing be removed', () => {
    expect(keptGames.removeFrom(blockedBrowser, 'one').either(() => 'removed', reason => reason)).toBe('blocked');
  });
});
