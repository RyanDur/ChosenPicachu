import {waitFor} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {freshBrowser} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import type {Page} from '@page/pageWindow';
import {KeptGame, keptGames} from '..';
import {keptShelf} from '../keptShelf';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const twoMoveGame: KeptGame = {...oneMoveGame, moves: [...oneMoveGame.moves, {from: 'e7', to: 'e5'}]};

const shelfOn = (page: Page, signedInAs?: string) => keptShelf(page, () => maybe(signedInAs));

const keptIn = (page: Page): readonly KeptGame[] => keptGames.readFrom(page).map(({games}) => games).orElse([]);

const listedOn = (shelf: ReturnType<typeof keptShelf>): readonly string[] =>
  shelf.now().map(({games}) => games.map(({id}) => id)).orElse([]);

describe('the shelf of kept games', () => {
  test('should no longer list a game once it is removed', () => {
    const shelf = shelfOn(freshBrowser().tab());
    shelf.keep(oneMoveGame);

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should list the game played last first once it is kept', () => {
    const shelf = shelfOn(freshBrowser().tab());
    shelf.keep({...oneMoveGame, id: 'newer', lastPlayed: 2});

    shelf.keep({...oneMoveGame, id: 'older', lastPlayed: 1});
    shelf.keep({...oneMoveGame, id: 'newest', lastPlayed: 3});

    expect(listedOn(shelf)).toEqual(['newest', 'newer', 'older']);
  });

  test('should list a game once, however often it is kept', () => {
    const shelf = shelfOn(freshBrowser().tab());
    shelf.keep(oneMoveGame);

    shelf.keep(twoMoveGame);

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should list a game another tab keeps', async () => {
    const browser = freshBrowser();
    const shelf = shelfOn(browser.tab());
    onTestFinished(shelf.subscribe(() => undefined));

    keptGames.writeTo(browser.tab(), oneMoveGame);

    await waitFor(() => expect(listedOn(shelf)).toEqual(['one']));
  });

  test('should list a game another tab kept unheard once it keeps one itself', () => {
    const browser = freshBrowser();
    const shelf = shelfOn(browser.tab());
    keptGames.writeTo(browser.tab(), oneMoveGame);

    shelf.keep({...twoMoveGame, id: 'two', lastPlayed: 2});

    expect(listedOn(shelf)).toEqual(['two', 'one']);
  });

  test('should list a game it keeps once the browser that refused its first reading lets it', () => {
    const shelf = shelfOn(blockedStorage.atFirst(freshBrowser().tab()));

    shelf.keep(oneMoveGame);

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should go on listing a game the browser does not let it remove', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, oneMoveGame);
    const shelf = shelfOn(blockedStorage.whenRemoving(page));

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual(['one']);
  });

  test('should not list a game the browser has no room for', () => {
    const browser = freshBrowser();
    const shelf = shelfOn(browser.tab());
    browser.fillsUp();

    shelf.keep(oneMoveGame);

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should leave a game where it is listed when nobody has played on', () => {
    const shelf = shelfOn(freshBrowser().tab());
    shelf.keep(oneMoveGame);
    shelf.keep({...oneMoveGame, id: 'two', lastPlayed: 2});

    shelf.keep({...oneMoveGame, lastPlayed: 3, timeLeft: {white: 60_000, black: 42_000}});

    expect(listedOn(shelf)).toEqual(['two', 'one']);
  });

  test('should list a game first once it ends', () => {
    const shelf = shelfOn(freshBrowser().tab());
    shelf.keep(oneMoveGame);
    shelf.keep({...oneMoveGame, id: 'two', lastPlayed: 2});

    shelf.keep({...oneMoveGame, lastPlayed: 3, ending: {type: 'drawn'}});

    expect(listedOn(shelf)).toEqual(['one', 'two']);
  });

  test('should keep on with a game that is still in the browser', () => {
    const page = freshBrowser().tab();
    const shelf = shelfOn(page);
    shelf.keep(oneMoveGame);

    shelf.keep(twoMoveGame);

    expect(keptIn(page)).toEqual([twoMoveGame]);
  });

  test('should not bring back a game whose removal it never heard', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const shelf = shelfOn(page);
    shelf.keep(oneMoveGame);
    browser.loses(keptGames.keyOf('one'));

    shelf.keep(twoMoveGame, {everKept: true});

    expect(keptIn(page)).toEqual([]);
  });

  test('should not bring back a game whose removal it heard', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptGames.writeTo(page, oneMoveGame);
    const shelf = shelfOn(page);
    onTestFinished(shelf.subscribe(() => undefined));
    keptGames.removeFrom(browser.tab(), 'one');
    await waitFor(() => expect(listedOn(shelf)).toEqual([]));

    expect(shelf.keep(twoMoveGame, {everKept: true}).either(() => 'kept', reason => reason)).toBe('removed');

    expect(keptIn(page)).toEqual([]);
  });

  test('should keep on with a game whose kept writing can no longer be read', () => {
    const page = freshBrowser().tab();
    const shelf = shelfOn(page);
    shelf.keep(oneMoveGame);
    page.localStorage.setItem(keptGames.keyOf('one'), '{"moves":');

    shelf.keep(twoMoveGame, {everKept: true});

    expect(keptIn(page)).toEqual([twoMoveGame]);
  });

  test('should say the browser blocks a game, not that it was removed, when it lets nothing be read', () => {
    const shelf = shelfOn(blockedStorage.altogether(freshBrowser().tab()));

    expect(shelf.keep(oneMoveGame, {everKept: true}).either(() => 'kept', reason => reason)).toBe('blocked');
  });

  test('should say a game was removed when it does not keep it for that', () => {
    const browser = freshBrowser();
    const shelf = shelfOn(browser.tab());
    shelf.keep(oneMoveGame);
    browser.loses(keptGames.keyOf('one'));

    expect(shelf.keep(twoMoveGame, {everKept: true}).either(() => 'kept', reason => reason)).toBe('removed');
  });

  test('should stop listing a removed game once it is asked to keep it', () => {
    const browser = freshBrowser();
    const shelf = shelfOn(browser.tab());
    shelf.keep(oneMoveGame);
    browser.loses(keptGames.keyOf('one'));

    shelf.keep(twoMoveGame, {everKept: true});

    expect(listedOn(shelf)).toEqual([]);
  });

  test('should keep a game the browser had no room for once there is room', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const shelf = shelfOn(page);
    browser.fillsUp();
    shelf.keep(oneMoveGame);
    browser.hasRoomAgain();

    shelf.keep(twoMoveGame);

    expect(keptIn(page)).toEqual([twoMoveGame]);
  });

  test('should keep a new game as the signed-in player’s own', () => {
    const page = freshBrowser().tab();

    shelfOn(page, 'Ryan_D').keep(oneMoveGame);

    expect(keptIn(page)).toEqual([{...oneMoveGame, owner: 'Ryan_D'}]);
  });

  test('should keep a new game as nobody’s while signed out', () => {
    const page = freshBrowser().tab();

    shelfOn(page).keep(oneMoveGame);

    expect(keptIn(page).map(({owner}) => owner)).toEqual([undefined]);
  });

  test('should leave an anonymous game anonymous when a signed-in player plays on in it', () => {
    const page = freshBrowser().tab();
    shelfOn(page).keep(oneMoveGame);

    shelfOn(page, 'Ryan_D').keep(twoMoveGame);

    expect(keptIn(page)).toEqual([twoMoveGame]);
  });

  test('should leave a game its owner’s when a move is kept while signed out', () => {
    const page = freshBrowser().tab();
    shelfOn(page, 'Ryan_D').keep(oneMoveGame);

    shelfOn(page).keep(twoMoveGame);

    expect(keptIn(page)).toEqual([{...twoMoveGame, owner: 'Ryan_D'}]);
  });

  test('should copy an anonymous game as the signed-in player’s own, and leave the anonymous one', () => {
    const page = freshBrowser().tab();
    const drawn: KeptGame = {...oneMoveGame, ending: {type: 'drawn'}};
    keptGames.writeTo(page, drawn);

    shelfOn(page, 'Ryan_D').copy('one');

    const [copied] = keptIn(page).filter(({id}) => id !== 'one');
    expect(copied).toEqual({...drawn, id: copied.id, owner: 'Ryan_D'});
    expect(keptIn(page)).toContainEqual(drawn);
  });

  test('should list a copy as soon as it is made', () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, oneMoveGame);
    const shelf = shelfOn(page, 'Ryan_D');

    shelf.copy('one');

    expect(listedOn(shelf)).toHaveLength(2);
  });

  test('should say the browser is full when there is no room for a copy', () => {
    const browser = freshBrowser();
    keptGames.writeTo(browser.tab(), oneMoveGame);
    browser.fillsUp();

    expect(shelfOn(browser.tab(), 'Ryan_D').copy('one').either(() => 'copied', reason => reason)).toBe('full');
  });

  test('should say the browser blocks a copy, not that the game was removed, when it lets nothing be read', () => {
    const browser = freshBrowser();
    keptGames.writeTo(browser.tab(), oneMoveGame);
    const shelf = shelfOn(blockedStorage.altogether(browser.tab()), 'Ryan_D');

    expect(shelf.copy('one').either(() => 'copied', reason => reason)).toBe('blocked');
  });

  test('should copy nothing when the game was removed unheard', () => {
    const browser = freshBrowser();
    keptGames.writeTo(browser.tab(), oneMoveGame);
    const shelf = shelfOn(browser.tab(), 'Ryan_D');
    browser.loses(keptGames.keyOf('one'));

    expect(shelf.copy('one').either(() => 'copied', reason => reason)).toBe('removed');
    expect(listedOn(shelf)).toEqual([]);
  });
});
