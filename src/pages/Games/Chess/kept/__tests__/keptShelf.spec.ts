import {freshBrowser} from '@__test_support/freshBrowser';
import type {Page} from '@page';
import {KeptGame, keptGames} from '..';
import {keptShelf} from '../keptShelf';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const afterTwoMoves: KeptGame = {...afterOneMove, moves: [...afterOneMove.moves, {from: 'e7', to: 'e5'}]};

const keptIn = (page: Page): readonly KeptGame[] => keptGames.readFrom(page).map(({games}) => games).orElse([]);

const listedOn = (shelf: ReturnType<typeof keptShelf>): readonly string[] =>
  shelf.now().map(({games}) => games.map(({id}) => id)).orElse([]);

describe('the shelf of kept games', () => {
  test('should no longer list a game once it is removed', () => {
    const shelf = keptShelf(freshBrowser().tab());
    shelf.keep(afterOneMove);

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should keep on with a game that is still in the browser', () => {
    const page = freshBrowser().tab();
    const shelf = keptShelf(page);
    shelf.keep(afterOneMove);

    shelf.keep(afterTwoMoves);

    expect(keptIn(page)).toEqual([afterTwoMoves]);
  });

  test('should not bring back a game whose removal it never heard', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const shelf = keptShelf(page);
    shelf.keep(afterOneMove);
    browser.loses(keptGames.keyOf('one'));

    shelf.keep(afterTwoMoves);

    expect(keptIn(page)).toEqual([]);
  });

  test('should say a game was removed when it does not keep it for that', () => {
    const browser = freshBrowser();
    const shelf = keptShelf(browser.tab());
    shelf.keep(afterOneMove);
    browser.loses(keptGames.keyOf('one'));

    expect(shelf.keep(afterTwoMoves).either(() => 'kept', reason => reason)).toBe('removed');
  });

  test('should stop listing a removed game once it is asked to keep it', () => {
    const browser = freshBrowser();
    const shelf = keptShelf(browser.tab());
    shelf.keep(afterOneMove);
    browser.loses(keptGames.keyOf('one'));

    shelf.keep(afterTwoMoves);

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should keep a game the browser had no room for once there is room', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const shelf = keptShelf(page);
    browser.fillsUp();
    shelf.keep(afterOneMove);
    browser.hasRoomAgain();

    shelf.keep(afterTwoMoves);

    expect(keptIn(page)).toEqual([afterTwoMoves]);
  });
});
