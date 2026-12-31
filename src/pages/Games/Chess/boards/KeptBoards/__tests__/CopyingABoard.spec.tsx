import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {listedGames} from '@components/lichess/__test_support';
import {boardCopy} from '../__test_support/boardCopy';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {newGame} from '../../../newGame/NewGame/__test_support/newGame';
import {removalQuestion} from '../RemovalQuestion/__test_support/removalQuestion';
import {signIn} from '../../../seat/__test_support/signIn';
import {unopenedGameNote} from '../__test_support/unopenedGameNote';
import {goneGameNote} from '../__test_support/goneGameNote';
import {KeptGame, keptGames} from '../../../keptGames';
import {keptBoards} from '../__test_support/keptBoards';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const browserHolding = (game: KeptGame): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  return browser;
};

const browserHoldingTwo = (): FreshBrowser => {
  const browser = browserHolding(oneMoveGame);
  keptGames.writeTo(browser.tab(), {...oneMoveGame, id: 'two', lastPlayed: 2});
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

const copiesRemovedBoard = async (at: string = Paths.games): Promise<void> => {
  const browser = browserHolding(oneMoveGame);
  opensAsRyan(browser, at);
  await boardCopy.button();
  browser.loses(keptGames.keyOf(oneMoveGame.id));

  await boardCopy.asksForOne();
};

const copiesRemovedBoardDuringQuestion = async (): Promise<void> => {
  const browser = browserHoldingTwo();
  opensAsRyan(browser);
  await removalQuestion.asksAbout(1);
  browser.loses(keptGames.keyOf('two'));
  await boardCopy.asksForOfferedOne();
  expect(await goneGameNote.says(notKept)).toBeVisible();
};

describe('copying an anonymous board', () => {
  test('should list a copy under the player’s own boards, and go on listing the anonymous one', async () => {
    opensAsRyan(browserHolding(oneMoveGame));

    await boardCopy.asksForOne();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.diagrams('Anonymous boards on this browser')).toEqual(['The board after 1 move']);
  });

  test('should tell a screen reader the board is copied, with the focus still on the button', async () => {
    opensAsRyan(browserHolding(oneMoveGame));

    await boardCopy.asksForOne();

    expect(chessDashboard.heard()).toEqual([copied]);
    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should not say a board is copied to the next player who signs in', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    await boardCopy.asksForOne();
    expect(chessDashboard.heard()).toEqual([copied]);
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_madeUpToo');
    await boardCopy.button();

    expect(await boardCopy.saysIfAny(copied)).not.toBeInTheDocument();
  });

  test('should describe the button by the game it copies', async () => {
    opensAsRyan(browserHolding(oneMoveGame));

    expect(await boardCopy.button()).toHaveAccessibleDescription('Black to move 1 move played.');
  });

  test('should not be offered while signed out', async () => {
    signIn.gamesAt(Paths.games, signIn.asItIs, browserHolding(oneMoveGame));
    await chessDashboard.cards();

    expect(boardCopy.offersIfAny()).toEqual([]);
  });

  test('should not be offered for a board that is the player’s already', async () => {
    opensAsRyan(browserHolding({...oneMoveGame, owner: 'Ryan_D'}));
    await chessDashboard.cards('Your boards');

    expect(boardCopy.offersIfAny()).toEqual([]);
  });

  test('should say so when the browser does not let the board be copied', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).toBeVisible();
  });

  test('should say it again when the browser refuses a second time', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();
    await boardCopy.asksForOne();
    const firstSaid = await boardCopy.refusalSaid();

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).not.toBe(firstSaid);
  });

  test('should leave the focus on the button when the browser does not let the board be copied', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.fillsUp();

    await boardCopy.asksForOne();

    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should leave the focus on the button when the browser still lets the boards be read', async () => {
    opensAsRyan(browserHolding(oneMoveGame), Paths.games, signIn.keepsNothingMore);

    await boardCopy.asksForOne();

    expect(await boardCopy.refusalSaid()).toBeVisible();
    expect(await boardCopy.button()).toHaveFocus();
  });

  test('should no longer say a board is not kept once the browser blocks them all', async () => {
    const browser = browserHoldingTwo();
    opensAsRyan(browser);
    await boardCopy.button();
    browser.loses(keptGames.keyOf('two'));
    await boardCopy.asksForOne();
    expect(await goneGameNote.says(notKept)).toBeVisible();
    browser.blocksStorage();

    await boardCopy.asksForOne();

    expect(await keptBoards.announces(blocked)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([blocked]);
  });

  test('should say the browser keeps no games, from the Boards heading, once it blocks them all', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    await boardCopy.button();
    browser.blocksStorage();

    await boardCopy.asksForOne();

    expect(await keptBoards.announces(blocked)).toBeVisible();
    expect(await chessDashboard.boardsHeading()).toHaveFocus();
    expect(chessDashboard.heard()).toEqual([blocked]);
  });

  test('should say the game is not kept when another tab has just removed the board', async () => {
    await copiesRemovedBoard();

    expect(await goneGameNote.says(notKept)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([notKept]);
  });

  test('should move the focus to the Boards heading when another tab has just removed the board', async () => {
    await copiesRemovedBoard();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should say it aloud beside the same words for a game the address asks for', async () => {
    await copiesRemovedBoard(`${Paths.games}?games-board=never-kept`);

    expect(await unopenedGameNote.says(notKept)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([notKept]);
  });

  test('should go on saying whose game the address asks for while it says the board is not kept', async () => {
    const browser = browserHolding(oneMoveGame);
    keptGames.writeTo(browser.tab(), {...oneMoveGame, id: 'graces', owner: 'Grace'});
    opensAsRyan(browser, `${Paths.games}?games-board=graces`);
    await boardCopy.button();
    browser.loses(keptGames.keyOf(oneMoveGame.id));

    await boardCopy.asksForOne();

    expect(await goneGameNote.says(notKept)).toBeVisible();
    expect(await unopenedGameNote.says(
      'That game is kept for the player who played it. Sign in as that player to open it.')).toBeVisible();
  });

  test('should stop saying it once the player asks to remove another board', async () => {
    const browser = browserHoldingTwo();
    opensAsRyan(browser);
    await boardCopy.button();
    browser.loses(keptGames.keyOf('two'));
    await boardCopy.asksForOne();
    expect(await goneGameNote.says(notKept)).toBeVisible();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.shown()).toBeVisible();
    expect(await goneGameNote.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should stop saying it once the player removes a board they were already asked about', async () => {
    await copiesRemovedBoardDuringQuestion();

    await removalQuestion.removesIt();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
    expect(await goneGameNote.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should stop saying it once the player keeps a board they were already asked about', async () => {
    await copiesRemovedBoardDuringQuestion();

    await removalQuestion.keepsIt();

    expect(await removalQuestion.asker(0)).toHaveFocus();
    expect(await goneGameNote.saysIfAny(notKept)).not.toBeInTheDocument();
  });

  test('should leave a removal question open on one board while another is copied', async () => {
    opensAsRyan(browserHoldingTwo());
    await removalQuestion.asksAbout(0);

    await boardCopy.asksForOfferedOne();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await removalQuestion.shown()).toBeVisible();
  });

  test('should not go on asking about a removal once the browser blocks a copy, then lets the games be read again', async () => {
    const browser = browserHoldingTwo();
    opensAsRyan(browser);
    await removalQuestion.asksAbout(1);
    browser.blocksStorage();
    await boardCopy.asksForOfferedOne();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...oneMoveGame, id: 'three', lastPlayed: 3});

    expect(await removalQuestion.askedOn()).toEqual([false, false, false]);
  });

  test('should not say a board is copied again once a new game meets the block, then the games can be read again', async () => {
    const browser = browserHolding(oneMoveGame);
    opensAsRyan(browser);
    newGame.lichessStarts('started1');
    await newGame.forOnePlayer();
    await boardCopy.asksForOne();
    expect(chessDashboard.heard()).toEqual([copied]);
    browser.blocksStorage();
    await newGame.starts();
    expect(await keptBoards.announces(blocked)).toBeVisible();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...oneMoveGame, id: 'two', lastPlayed: 2});
    await boardCopy.button();

    expect(await boardCopy.saysIfAny(copied)).not.toBeInTheDocument();
  });

  test('should leave the focus on the Boards heading when the games can be read again, after a removal the reader turned down', async () => {
    const browser = browserHoldingTwo();
    opensAsRyan(browser);
    await removalQuestion.asksAbout(1);
    await removalQuestion.keepsIt();
    browser.blocksStorage();
    await boardCopy.asksForOne();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), {...oneMoveGame, id: 'three', lastPlayed: 3});
    await boardCopy.button();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });
});
