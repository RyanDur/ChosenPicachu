import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {boardCopy} from '../Chess/boards/__test_support/boardCopy';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {newGame} from '../Chess/newGame/__test_support/newGame';
import {removalQuestion} from '../Chess/boards/RemovalQuestion/__test_support/removalQuestion';
import {listedGames} from '../Chess/lichess/__test_support/listedGames';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/keptGames';

const afterOneMove: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const aBrowserHolding = (game: KeptGame): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  return browser;
};

const aBrowserHoldingTwo = (): FreshBrowser => {
  const browser = aBrowserHolding(afterOneMove);
  keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'two', lastPlayed: 2});
  return browser;
};

const opensAsRyan = (browser: FreshBrowser, at: string = Paths.games, tab = signIn.asItIs): void => {
  listedGames.areAt(environment.lichessDomain, {});
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(at, tab, browser);
};

const notKept = 'That game is not kept in this browser.';

const copied = 'Copied to your boards.';

const blocked = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const copiesABoardJustRemoved = async (at: string = Paths.games): Promise<void> => {
  const browser = aBrowserHolding(afterOneMove);
  opensAsRyan(browser, at);
  await boardCopy.button();
  browser.loses(keptGames.keyOf(afterOneMove.id));

  await boardCopy.asksForOne();
};

const copiesABoardJustRemovedWhileAskedAboutAnother = async (): Promise<void> => {
  const browser = aBrowserHoldingTwo();
  opensAsRyan(browser);
  await removalQuestion.asksAbout(1);
  browser.loses(keptGames.keyOf('two'));
  await boardCopy.asksForTheOneOffered();
  expect(await chessDashboard.says(notKept)).toBeVisible();
};

describe('copying an anonymous board', () => {
  test('should list a copy under the player’s own boards, and go on listing the anonymous one', async () => {
    opensAsRyan(aBrowserHolding(afterOneMove));

    await boardCopy.asksForOne();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.diagrams('Anonymous boards on this browser')).toEqual(['The board after 1 move']);
  });

  test('should tell a screen reader the board is copied, with the focus still on the button', async () => {
    opensAsRyan(aBrowserHolding(afterOneMove));

    await boardCopy.asksForOne();

    expect(chessDashboard.heard()).toEqual([copied]);
    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should not say a board is copied to the next player who signs in', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    await boardCopy.asksForOne();
    expect(chessDashboard.heard()).toEqual([copied]);
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_madeUpToo');
    await boardCopy.button();

    expect(chessDashboard.saysIfAny(copied)).not.toBeInTheDocument();
  });

  test('should describe the button by the game it copies', async () => {
    opensAsRyan(aBrowserHolding(afterOneMove));

    expect(await boardCopy.button()).toHaveAccessibleDescription('Black to move 1 move played.');
  });

  test('should not be offered while signed out', async () => {
    signIn.gamesAt(Paths.games, signIn.asItIs, aBrowserHolding(afterOneMove));
    await chessDashboard.cards();

    expect(boardCopy.offersIfAny()).toEqual([]);
  });

  test('should not be offered for a board that is the player’s already', async () => {
    opensAsRyan(aBrowserHolding({...afterOneMove, owner: 'Ryan_D'}));
    await chessDashboard.cards('Your boards');

    expect(boardCopy.offersIfAny()).toEqual([]);
  });

  test('should say so when the browser does not let the board be copied', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).toBeVisible();
  });

  test('should say it again when the browser refuses a second time', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();
    await boardCopy.asksForOne();
    const firstSaid = await boardCopy.refusalSaid();

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).not.toBe(firstSaid);
  });

  test('should leave the focus on the button when the browser does not let the board be copied', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();

    await boardCopy.asksForOne();

    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should leave the focus on the button when the browser still lets the boards be read', async () => {
    opensAsRyan(aBrowserHolding(afterOneMove), Paths.games, signIn.keepsNothingMore);

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).toBeVisible();
    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should no longer say a board is not kept once the browser blocks them all', async () => {
    const browser = aBrowserHoldingTwo();
    opensAsRyan(browser);
    await boardCopy.button();
    browser.loses(keptGames.keyOf('two'));
    await boardCopy.asksForOne();
    expect(await chessDashboard.says(notKept)).toBeVisible();
    browser.blocksStorage();

    await boardCopy.asksForOne();

    expect(await chessDashboard.says(blocked)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([blocked]);
  });

  test('should say the browser keeps no games, from the Boards heading, once it blocks them all', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.blocksStorage();

    await boardCopy.asksForOne();

    expect(await chessDashboard.says(blocked)).toBeVisible();
    expect(await chessDashboard.boardsHeading()).toHaveFocus();
    expect(chessDashboard.heard()).toEqual([blocked]);
  });

  test('should say the game is not kept when another tab has just removed the board', async () => {
    await copiesABoardJustRemoved();

    expect(await chessDashboard.says(notKept)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([notKept]);
  });

  test('should move the focus to the Boards heading when another tab has just removed the board', async () => {
    await copiesABoardJustRemoved();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should say it aloud beside the same words for a game the address asks for', async () => {
    await copiesABoardJustRemoved(`${Paths.games}?games-board=never-kept`);

    expect(await chessDashboard.showsOnThePage(notKept)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([notKept]);
  });

  test('should go on saying whose game the address asks for while it says the board is not kept', async () => {
    const browser = aBrowserHolding(afterOneMove);
    keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'graces', owner: 'Grace'});
    opensAsRyan(browser, `${Paths.games}?games-board=graces`);
    await boardCopy.button();
    browser.loses(keptGames.keyOf(afterOneMove.id));

    await boardCopy.asksForOne();

    expect(await chessDashboard.says(notKept)).toBeVisible();
    expect(await chessDashboard.says(
      'That game is kept for the player who played it. Sign in as that player to open it.')).toBeVisible();
  });

  test('should stop saying it once the player asks to remove another board', async () => {
    const browser = aBrowserHoldingTwo();
    opensAsRyan(browser);
    await boardCopy.button();
    browser.loses(keptGames.keyOf('two'));
    await boardCopy.asksForOne();
    expect(await chessDashboard.says(notKept)).toBeVisible();

    await removalQuestion.asksAbout(0);

    expect(chessDashboard.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should stop saying it once the player removes a board they were already asked about', async () => {
    await copiesABoardJustRemovedWhileAskedAboutAnother();

    await removalQuestion.removesIt();

    expect(chessDashboard.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should stop saying it once the player keeps a board they were already asked about', async () => {
    await copiesABoardJustRemovedWhileAskedAboutAnother();

    await removalQuestion.keepsIt();

    expect(chessDashboard.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should leave a removal question open on one board while another is copied', async () => {
    opensAsRyan(aBrowserHoldingTwo());
    await removalQuestion.asksAbout(0);

    await boardCopy.asksForTheOneOffered();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await removalQuestion.shown()).toBeVisible();
  });

  test('should not go on asking about a removal once the browser blocks a copy, then lets the games be read again', async () => {
    const browser = aBrowserHoldingTwo();
    opensAsRyan(browser);
    await removalQuestion.asksAbout(1);
    browser.blocksStorage();
    await boardCopy.asksForTheOneOffered();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'three', lastPlayed: 3});

    expect(await removalQuestion.askedOn()).toEqual([false, false, false]);
  });

  test('should not say a board is copied again once a new game meets the block, then the games can be read again', async () => {
    const browser = aBrowserHolding(afterOneMove);
    opensAsRyan(browser);
    newGame.lichessStarts('started1');
    await newGame.forOnePlayer();
    await boardCopy.asksForOne();
    expect(chessDashboard.heard()).toEqual([copied]);
    browser.blocksStorage();
    await newGame.starts();
    expect(await chessDashboard.says(blocked)).toBeVisible();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'two', lastPlayed: 2});
    await boardCopy.button();

    expect(chessDashboard.saysIfAny(copied)).not.toBeInTheDocument();
  });

  test('should leave the focus on the Boards heading when the games can be read again, after a removal the reader turned down', async () => {
    const browser = aBrowserHoldingTwo();
    opensAsRyan(browser);
    await removalQuestion.asksAbout(1);
    await removalQuestion.keepsIt();
    browser.blocksStorage();
    await boardCopy.asksForOne();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'three', lastPlayed: 3});
    await boardCopy.button();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });
});
