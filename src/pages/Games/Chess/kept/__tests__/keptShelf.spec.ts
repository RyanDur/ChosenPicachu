import {fillTheRoomLeft} from '../../__test_support/fillTheRoomLeft';
import {KeptGame, keptGames} from '..';
import {keptShelf} from '../keptShelf';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const afterTwoMoves: KeptGame = {...afterOneMove, moves: [...afterOneMove.moves, {from: 'e7', to: 'e5'}]};

const inTheBrowser = (): readonly KeptGame[] => keptGames.readFrom(window).map(({games}) => games).orElse([]);

const removedUnheard = (): void => window.localStorage.removeItem(keptGames.keyOf('one'));

const listedOn = (shelf: ReturnType<typeof keptShelf>): readonly string[] =>
  shelf.now().map(({games}) => games.map(({id}) => id)).orElse([]);

describe('the shelf of kept games', () => {
  afterEach(() => window.localStorage.clear());

  test('should no longer list a game once it is removed', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should keep on with a game that is still in the browser', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);

    shelf.keep(afterTwoMoves);

    expect(inTheBrowser()).toEqual([afterTwoMoves]);
  });

  test('should not bring back a game whose removal it never heard', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);
    removedUnheard();

    shelf.keep(afterTwoMoves);

    expect(inTheBrowser()).toEqual([]);
  });

  test('should say a game was removed when it does not keep it for that', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);
    removedUnheard();

    expect(shelf.keep(afterTwoMoves).either(() => 'kept', reason => reason)).toBe('removed');
  });

  test('should stop listing a removed game once it is asked to keep it', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);
    removedUnheard();

    shelf.keep(afterTwoMoves);

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should keep a game the browser had no room for once there is room', () => {
    const shelf = keptShelf(window);
    fillTheRoomLeft();
    shelf.keep(afterOneMove);
    window.localStorage.clear();

    shelf.keep(afterTwoMoves);

    expect(inTheBrowser()).toEqual([afterTwoMoves]);
  });
});
