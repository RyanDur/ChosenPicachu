import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, chessMoves, openAChessGame, playerSeat, siteFrame, standInLichess} from './__test_support';

const openGames = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};

const signIn = async (page: Page, choice = {keep: false}): Promise<void> => {
  await openGames(page);
  await playerSeat.signsIn(page, choice);
};

const whereTheyWere = (page: Page) => page.getByRole('link', {name: 'Start a game'});

const anotherTab = async (context: BrowserContext): Promise<Page> => {
  const tab = await context.newPage();
  await openGames(tab);
  return tab;
};

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a player signs in and is back at the game they left', async ({page}) => {
  await openAChessGame(page);
  await chessMoves.pressed(chessGame.board(page), /^e2,/, /^e4,/);
  await expect(page).not.toHaveURL(/games-board=new/);
  const left = page.url();

  await playerSeat.goesToLichess(page);
  await standInLichess.saysYes(page);

  await expect(playerSeat.account(page)).toBeVisible();
  await expect(page).toHaveURL(left);
  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
});

test('a player who did not ask to be kept is signed out in a new tab', async ({page, context}) => {
  await signIn(page);

  await expect(playerSeat.opener(await anotherTab(context))).toBeVisible();
});

test('a player who asked to be kept is still signed in after the tab closes', async ({page, context}) => {
  await signIn(page, {keep: true});
  await page.close();

  await expect(playerSeat.account(await anotherTab(context))).toBeVisible();
});

test('a player who says no on Lichess is told they are still signed out', async ({page}) => {
  await openGames(page);

  await playerSeat.goesToLichess(page);
  await standInLichess.saysNo(page);

  await expect(page.getByText('You said no on Lichess, so you are still signed out.')).toBeVisible();
  await expect(playerSeat.opener(page)).toBeVisible();
});

test('a player who signs out is signed out in their other tab too', async ({page, context}) => {
  await signIn(page, {keep: true});
  const other = await anotherTab(context);
  await expect(playerSeat.account(other)).toBeVisible();

  await playerSeat.signsOut(page);

  await expect(playerSeat.opener(page)).toBeVisible();
  await expect(playerSeat.opener(other)).toBeVisible();
});

test('a player is left where they were when their other tab signs in and out', async ({page, context}) => {
  await signIn(page);
  await playerSeat.signsOut(page);
  await expect(playerSeat.opener(page)).toBeFocused();
  await whereTheyWere(page).focus();
  const other = await anotherTab(context);

  await playerSeat.signsIn(other, {keep: true});
  await expect(playerSeat.account(page)).toBeVisible();
  await playerSeat.signsOut(other);

  await expect(playerSeat.opener(page)).toBeVisible();
  await expect(whereTheyWere(page)).toBeFocused();
});

test('a player with the sign-in dialog open keeps their place when their other tab signs in', async ({page, context}) => {
  await openGames(page);
  await playerSeat.opener(page).click();
  await expect(playerSeat.dialog(page)).toBeVisible();

  await playerSeat.signsIn(await anotherTab(context), {keep: true});

  await expect(playerSeat.account(page)).toBeFocused();
});

test('a player in the account menu keeps their place when their other tab signs out', async ({page, context}) => {
  await signIn(page, {keep: true});
  await playerSeat.account(page).click();
  await playerSeat.signOutButton(page).focus();

  await playerSeat.signsOut(await anotherTab(context));

  await expect(playerSeat.opener(page)).toBeFocused();
});

test('a player on a shared computer goes on to sign out at Lichess', async ({page}) => {
  await signIn(page);

  await playerSeat.account(page).click();
  await page.getByRole('button', {name: 'Sign out, then go to Lichess'}).click();

  await expect(standInLichess.signOutPage(page)).toBeVisible();
  await page.goBack();
  await expect(playerSeat.opener(page)).toBeVisible();
});
