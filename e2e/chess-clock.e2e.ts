import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, hydration, siteFrame} from './__test_support';

const opensTheClock = async (page: Page): Promise<void> => {
  await page.goto('games/?games-clock=whole');
  await siteFrame(page).hydrated();
  await chessDashboard.opensTheClockSetting(page);
};

const timeInTheAddress = (page: Page) => new URL(page.url()).searchParams.get('games-time');

test('a player who holds an arrow in the starting time reaches the most it takes', async ({page}) => {
  await opensTheClock(page);

  await chessDashboard.startingTime(page).focus();
  for (let step = 15; step < 180; step += 1) await page.keyboard.press('ArrowUp');

  await expect(chessDashboard.startingTime(page)).toHaveValue('180');
  await expect.poll(() => timeInTheAddress(page)).toBe('180');
});

test('a player who types a time and starts at once finds that time when they go back', async ({page}) => {
  await opensTheClock(page);

  await chessDashboard.startingTime(page).fill('10');
  await chessDashboard.closesTheClock(page);
  await chessDashboard.startsAGame(page);
  expect(timeInTheAddress(page)).toBe('10');
  await chessGame.whiteOpens(page);
  await page.goBack();

  await expect(chessDashboard.clockSetTo(page, '10 minutes each. Change it.')).toBeVisible();
});

test('a player who empties the starting time a key at a time gets back the time they had', async ({page}) => {
  await opensTheClock(page);
  await chessDashboard.startingTime(page).fill('20');
  await chessDashboard.startingTime(page).press('Tab');
  await expect.poll(() => timeInTheAddress(page)).toBe('20');

  await chessDashboard.startingTime(page).press('End');
  await chessDashboard.startingTime(page).press('Backspace');
  await expect.poll(() => timeInTheAddress(page)).toBe('2');
  await chessDashboard.startingTime(page).press('Backspace');

  await expect(chessDashboard.clockSetTo(page, '20 minutes each. Change it.')).toBeVisible();
  await expect.poll(() => timeInTheAddress(page)).toBe('20');
  await chessDashboard.startingTime(page).press('Tab');
  await expect(chessDashboard.startingTime(page)).toHaveValue('20');
});

test('a stray letter after the starting time leaves the time typed', async ({page}) => {
  await opensTheClock(page);
  await chessDashboard.startingTime(page).fill('20');
  await chessDashboard.startingTime(page).press('End');

  await chessDashboard.startingTime(page).press('e');

  await expect(chessDashboard.clockSetTo(page, '20 minutes each. Change it.')).toBeVisible();
  await chessDashboard.startingTime(page).press('Tab');
  await expect(chessDashboard.startingTime(page)).toHaveValue('20');
});

test('a stray letter after the seconds added leaves the seconds typed', async ({page}) => {
  await opensTheClock(page);
  await chessDashboard.secondsAdded(page).fill('5');
  await chessDashboard.secondsAdded(page).press('End');

  await chessDashboard.secondsAdded(page).press('e');

  await expect(chessDashboard.clockSetTo(page, '15 minutes each, plus 5 seconds a move. Change it.')).toBeVisible();
  await chessDashboard.secondsAdded(page).press('Tab');
  await expect(chessDashboard.secondsAdded(page)).toHaveValue('5');
});

test('a player cannot open the clock before the script arrives, so no time they type is lost', async ({page}) => {
  const clock = chessDashboard.clockSetting(page);
  await hydration(page).holdBack('games/');
  await page.goto('games/');

  await clock.click({force: true});
  await expect(chessDashboard.startingTime(page)).toBeHidden();

  await hydration(page).release();
  await clock.click();
  await expect(chessDashboard.startingTime(page)).toBeVisible();
});
