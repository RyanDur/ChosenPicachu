import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, hydration, siteFrame} from './__test_support';

const opensTheClock = async (page: Page): Promise<void> => {
  await page.goto('games/?games-clock=whole');
  await siteFrame(page).hydrated();
  await page.getByRole('button', {name: /^The clock: /}).click();
};

const startingTime = (page: Page) => page.getByRole('spinbutton', {name: 'Each player starts with'});

const timeInTheAddress = (page: Page) => new URL(page.url()).searchParams.get('games-time');

test('a player who holds an arrow in the starting time reaches the most it takes', async ({page}) => {
  await opensTheClock(page);

  await startingTime(page).focus();
  for (let step = 15; step < 180; step += 1) await page.keyboard.press('ArrowUp');

  await expect(startingTime(page)).toHaveValue('180');
  await expect.poll(() => timeInTheAddress(page)).toBe('180');
});

test('a player who types a time and starts at once finds that time when they go back', async ({page}) => {
  await opensTheClock(page);

  await startingTime(page).fill('10');
  await page.getByRole('button', {name: 'Done'}).click();
  await chessDashboard.startsAGame(page);
  expect(timeInTheAddress(page)).toBe('10');
  await chessGame.whiteOpens(page);
  await page.goBack();

  await expect(page.getByRole('button', {name: 'The clock: 10 minutes each. Change it.'})).toBeVisible();
});

test('a player cannot open the clock before the script arrives, so no time they type is lost', async ({page}) => {
  const clock = page.getByRole('button', {name: /^The clock: /});
  await hydration(page).holdBack('games/');
  await page.goto('games/');

  await clock.click({force: true});
  await expect(startingTime(page)).toBeHidden();

  await hydration(page).release();
  await clock.click();
  await expect(startingTime(page)).toBeVisible();
});
