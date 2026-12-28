import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, playerSeat, standInLichess} from './__test_support';

const openGames = async (page: Page): Promise<void> => {
  await chessDashboard.opens(page);
};

const anotherTab = async (context: BrowserContext): Promise<Page> => {
  const tab = await context.newPage();
  await openGames(tab);
  return tab;
};

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a player with the sign-in dialog open keeps their place when their other tab signs in', async ({page, context}) => {
  await openGames(page);
  await playerSeat.opener(page).click();
  await expect(playerSeat.dialog(page)).toBeVisible();

  await playerSeat.signsIn(await anotherTab(context), {keep: true});

  await expect(playerSeat.account(page)).toBeFocused();
});

test('a player who opens Sign in with the mouse and cancels is back on the button', {tag: '@webkit'}, async ({page}) => {
  await openGames(page);
  await playerSeat.opener(page).click();

  await playerSeat.cancels(page);

  await expect(playerSeat.dialog(page)).toBeHidden();
  await expect(playerSeat.opener(page)).toBeFocused();
});

test('a player in the account menu keeps their place when their other tab signs out', async ({page, context}) => {
  await openGames(page);
  await playerSeat.signsIn(page, {keep: true});
  await playerSeat.account(page).click();
  await playerSeat.signOutButton(page).focus();

  await playerSeat.signsOut(await anotherTab(context));

  await expect(playerSeat.opener(page)).toBeFocused();
});
