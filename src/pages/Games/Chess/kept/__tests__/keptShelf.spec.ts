import {waitFor} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {storageRefused} from '@__test_support/storageRefused';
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

  test('should list the game played last first once it is kept', () => {
    const shelf = keptShelf(freshBrowser().tab());
    shelf.keep({...afterOneMove, id: 'newer', lastPlayed: 2});

    shelf.keep({...afterOneMove, id: 'older', lastPlayed: 1});
    shelf.keep({...afterOneMove, id: 'newest', lastPlayed: 3});

    expect(listedOn(shelf)).toEqual(['newest', 'newer', 'older']);
  });

  test('should list a game once, however often it is kept', () => {
    const shelf = keptShelf(freshBrowser().tab());
    shelf.keep(afterOneMove);

    shelf.keep(afterTwoMoves);

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should list a game another tab keeps', async () => {
    const browser = freshBrowser();
    const shelf = keptShelf(browser.tab());
    onTestFinished(shelf.subscribe(() => undefined));

    keptGames.writeTo(browser.tab(), afterOneMove);

    await waitFor(() => expect(listedOn(shelf)).toEqual(['one']));
  });

  test('should list a game another tab kept unheard once it keeps one itself', () => {
    const browser = freshBrowser();
    const shelf = keptShelf(browser.tab());
    keptGames.writeTo(browser.tab(), afterOneMove);

    shelf.keep({...afterTwoMoves, id: 'two', lastPlayed: 2});

    expect(listedOn(shelf)).toEqual(['two', 'one']);
  });

  test('should list a game it keeps once the browser that refused its first reading lets it', () => {
    const shelf = keptShelf(storageRefused.atFirst(freshBrowser().tab()));

    shelf.keep(afterOneMove);

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should go on listing a game the browser does not let it remove', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, afterOneMove);
    const shelf = keptShelf(storageRefused.whenRemoving(page));

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should not list a game the browser has no room for', () => {
    const browser = freshBrowser();
    const shelf = keptShelf(browser.tab());
    browser.fillsUp();

    shelf.keep(afterOneMove);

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
