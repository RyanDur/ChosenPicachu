import type {BrowserContext, Page} from '@playwright/test';
import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  blockStorage, chessDashboard, chessGame, devices, friendsTab, openAChessGame, playerSeat, siteBars, siteFrame,
  standInFriends, standInGames, standInLichess
} from './__test_support';

const signsInWithAGameAgainstALongName = async (page: Page, context: BrowserContext): Promise<void> => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInGames.opensFor(context, {opponent: 'longNamed', minutes: 15});
  await standInGames.listsOneGoing(context, 'longNamed', 15);
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
};

test.describe('a game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('the up arrow moves toward Black’s side', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').focus();

    await page.keyboard.press('ArrowUp');

    await expect(chessGame.square(page, 'e3')).toBeFocused();
  });

  test('the right arrow moves to the next file', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').focus();

    await page.keyboard.press('ArrowRight');

    await expect(chessGame.square(page, 'f2')).toBeFocused();
  });

  test('a player who opens an address with the details hidden sees them, with no button to show or hide them', {tag: '@webkit'}, async ({page}) => {
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await expect(chessGame.movesCard(page)).toBeVisible();
    await expect(chessGame.offerToShowDetails(page)).toBeHidden();
  });

  test('a player who opens an address with the details hidden claims a draw, and is not told to show them', {tag: '@webkit'}, async ({page}) => {
    const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessGame.presses(page,
      'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8');

    await expect(chessGame.saysInTheGame(page, claim)).toHaveText(claim, {useInnerText: true});
    await expect(chessGame.announced(page))
      .toHaveText(`Black knight, f6 to g8. White to move. ${claim}`, {useInnerText: true});

    await chessGame.claimsADraw(page);

    await expect(chessGame.saysOnTheMovesCard(page, 'The same position came up three times, and a draw was claimed.'))
      .toBeVisible();
  });

  test('a player who opens an address with the details hidden reads who won on the Moves card alone', {tag: '@webkit'}, async ({page}) => {
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessGame.whiteResigns(page);

    await expect(chessGame.saysOnTheMovesCard(page, 'White resigned. Black wins.')).toBeVisible();
    await expect(chessGame.sides(page)).toHaveText(['White 15:00', 'Black 15:00'], {useInnerText: true});
  });

  test('a player whose opponent has a long name sees the opponent’s whole clock on a very small phone', async ({page, context}) => {
    await page.setViewportSize({width: 240, height: 500});
    await signsInWithAGameAgainstALongName(page, context);

    await chessDashboard.goesOnWithTheirGame(page);

    await expect(chessGame.clock(page, 'a_name_of_thirty_characters_on’s clock')).toBeInViewport({ratio: 0.99});
  });

  test('a player who opens an address with the details hidden reads once that the game is not kept', async ({page}) => {
    const notKept = 'This browser does not let this site keep games, so this one is gone when you leave it.';
    await blockStorage(page);
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessGame.presses(page, 'e2', 'e4');

    await expect(chessGame.saysOnTheMovesCard(page, notKept)).toBeVisible();
    await expect(chessGame.saysInTheGame(page, notKept)).toHaveCount(1);
  });

  test('a player who picks a pawn up and then widens the window plays it with the arrows as drawn there', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').click();
    await page.keyboard.press('ArrowUp');
    await expect(chessGame.square(page, 'e3')).toBeFocused();

    await page.setViewportSize(devices.desktop.viewport);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    await expect(chessGame.piece(page, 'e4, white pawn')).toBeFocused();
  });
});

test.describe('a game of chess on a phone held sideways', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.phoneSideways.viewport));

  test('a player whose opponent has a long name sees the whole board and both clocks at once', async ({page, context}) => {
    await signsInWithAGameAgainstALongName(page, context);

    await chessDashboard.goesOnWithTheirGame(page);

    for (const shown of [
      chessGame.clock(page, 'a_name_of_thirty_characters_on’s clock'), chessGame.board(page), chessGame.clock(page, 'Your clock')
    ]) {
      await expect(shown).toBeInViewport({ratio: 0.99});
      await expect.poll(() => siteBars(page).cover(shown)).toBe(false);
    }
  });
});

test('a player in a small sideways window with the details hidden declines a draw', async ({page, context}) => {
  await page.setViewportSize({width: 600, height: 500});
  await standInLichess.answersFor(context, 'Ryan_D');
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  await game.takesADecline();
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);
  await chessGame.hidesTheDetails(page);
  game.offersADraw();
  await expect(chessGame.offerToDeclineBesideTheBoard(page)).toBeInViewport({ratio: 0.99});
  await expect(chessGame.offerToDeclineTheDraw(page)).toBeHidden();

  await chessGame.offerToDeclineBesideTheBoard(page).click();

  await expect(chessGame.offerToDeclineBesideTheBoard(page)).toBeHidden();
  await expect(chessGame.announcesAgainst(page, 'iris_mori', 'You declined the draw. Your move.')).toBeVisible();
});

test.describe('the players someone follows, on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('eight of them are listed, each with what they are doing now and a Challenge', async ({page, context}) => {
    await standInLichess.answersFor(context, 'Ryan_D');
    await standInFriends.follows(context, standInFriends.manyOf(23));

    await friendsTab.opensSignedIn(page);

    await expect(friendsTab.columns(page)).toHaveText(['player', 'now', 'what you can do']);
    await expect(friendsTab.challenges(page)).toHaveCount(8);
    await expect(friendsTab.doingNow(page)).toHaveCount(8);
    await expect(friendsTab.says(page, 'Showing 1 to 8 of 23.')).toBeVisible();
  });

  test('a player who turns the page is at the top of the list, and Back takes them where they were', async ({page, context}) => {
    await standInLichess.answersFor(context, 'Ryan_D');
    await standInFriends.follows(context, standInFriends.manyOf(23));
    await friendsTab.opensSignedIn(page);

    await friendsTab.turn(page, 'Next').press('Enter');

    await expect(friendsTab.says(page, 'Showing 9 to 16 of 23.')).toBeVisible();
    await expect(friendsTab.landing(page)).toBeFocused();
    await expect(friendsTab.firstName(page)).toBeInViewport({ratio: 1});

    await page.goBack();

    await expect(friendsTab.says(page, 'Showing 1 to 8 of 23.')).toBeVisible();
    await expect(friendsTab.turn(page, 'Next')).toBeInViewport();
  });
});
