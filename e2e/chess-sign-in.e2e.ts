import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessMoves, openAChessGame, siteFrame, standInLichess} from './__test_support';

const board = (page: Page) => page.getByRole('group', {name: 'The board'});

const opener = (page: Page) => page.getByRole('button', {name: 'Sign in'});

const account = (page: Page) => page.getByRole('button', {name: 'Account, Ryan_D'});

const openGames = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};

const goToLichess = async (page: Page, {keep} = {keep: false}): Promise<void> => {
  await opener(page).click();
  if (keep) await page.getByRole('checkbox', {name: 'Keep me signed in on this computer'}).check();
  await page.getByRole('button', {name: 'Continue with Lichess'}).click();
};

const signInFrom = async (page: Page, choice = {keep: false}): Promise<void> => {
  await goToLichess(page, choice);
  await standInLichess.saysYes(page);
  await expect(account(page)).toBeVisible();
};

const signIn = async (page: Page, choice = {keep: false}): Promise<void> => {
  await openGames(page);
  await signInFrom(page, choice);
};

const signOut = async (page: Page): Promise<void> => {
  await account(page).click();
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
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
  await chessMoves.pressed(board(page), /^e2,/, /^e4,/);
  await expect(page).not.toHaveURL(/games-board=new/);
  const left = page.url();

  await goToLichess(page);
  await standInLichess.saysYes(page);

  await expect(account(page)).toBeVisible();
  await expect(page).toHaveURL(left);
  await expect(board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
});

test('a player who did not ask to be kept is signed out in a new tab', async ({page, context}) => {
  await signIn(page);

  await expect(opener(await anotherTab(context))).toBeVisible();
});

test('a player who asked to be kept is still signed in after the tab closes', async ({page, context}) => {
  await signIn(page, {keep: true});
  await page.close();

  await expect(account(await anotherTab(context))).toBeVisible();
});

test('a player who says no on Lichess is told they are still signed out', async ({page}) => {
  await openGames(page);

  await goToLichess(page);
  await standInLichess.saysNo(page);

  await expect(page.getByText('You said no on Lichess, so you are still signed out.')).toBeVisible();
  await expect(opener(page)).toBeVisible();
});

test('a player who signs out is signed out in their other tab too', async ({page, context}) => {
  await signIn(page, {keep: true});
  const other = await anotherTab(context);
  await expect(account(other)).toBeVisible();

  await signOut(page);

  await expect(opener(page)).toBeVisible();
  await expect(opener(other)).toBeVisible();
});

test('a player is left where they were when their other tab signs in and out', async ({page, context}) => {
  await signIn(page);
  await signOut(page);
  await expect(opener(page)).toBeFocused();
  await whereTheyWere(page).focus();
  const other = await anotherTab(context);

  await signInFrom(other, {keep: true});
  await expect(account(page)).toBeVisible();
  await signOut(other);

  await expect(opener(page)).toBeVisible();
  await expect(whereTheyWere(page)).toBeFocused();
});

test('a player on a shared computer goes on to sign out at Lichess', async ({page}) => {
  await signIn(page);

  await account(page).click();
  await page.getByRole('button', {name: 'Sign out, then go to Lichess'}).click();

  await expect(standInLichess.signOutPage(page)).toBeVisible();
  await page.goBack();
  await expect(opener(page)).toBeVisible();
});
