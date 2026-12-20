import {Paths} from '@navigation';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {boardCopy} from '../Chess/__test_support/boardCopy';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {removalQuestion} from '../Chess/__test_support/removalQuestion';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/kept';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const aBrowserHolding = (game: KeptGame): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  return browser;
};

const opensAsRyan = (browser: FreshBrowser): void => {
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(Paths.games, signIn.asItIs, browser);
};

const notKept = 'That game is not kept in this browser.';

// the board goes before this tab has heard of it
const copiesABoardJustRemoved = async (): Promise<void> => {
  const browser = aBrowserHolding(afterOneMove);
  opensAsRyan(browser);
  await boardCopy.button();
  browser.loses(keptGames.keyOf(afterOneMove.id));

  await boardCopy.asksForOne();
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

    expect(chessDashboard.heard()).toEqual(['Copied to your boards.']);
    expect(await boardCopy.button()).toHaveFocus();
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

  test('should say the game is not kept when another tab has just removed the board', async () => {
    await copiesABoardJustRemoved();

    expect(await chessDashboard.says(notKept)).toBeVisible();
    expect(chessDashboard.heard()).toEqual([notKept]);
  });

  test('should move the focus to the Boards heading when another tab has just removed the board', async () => {
    await copiesABoardJustRemoved();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should leave a removal question open on one board while another is copied', async () => {
    const browser = aBrowserHolding(afterOneMove);
    keptGames.writeTo(browser.tab(), {...afterOneMove, id: 'two', lastPlayed: 2});
    opensAsRyan(browser);
    await removalQuestion.asksAbout(0);

    await boardCopy.asksForTheOneOffered();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await removalQuestion.shown()).toBeVisible();
  });
});
