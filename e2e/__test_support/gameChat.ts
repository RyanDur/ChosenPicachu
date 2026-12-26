import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {onceItStops} from './scrolling';

const log = (page: Page, opponent: string): Locator => page.getByRole('log', {name: `Chat with ${opponent}`});

const lines = (page: Page, opponent: string): Locator => log(page, opponent).getByRole('listitem');

const firstLine = (page: Page, opponent: string): Locator => lines(page, opponent).first();

const showsItsFirstLine = async (page: Page, opponent: string): Promise<boolean> =>
  (await boxOf(firstLine(page, opponent))).y >= (await boxOf(log(page, opponent))).y;

// a wheel turn or a drag that meets the log's first line goes on to scroll the page, which can carry the log off the
// screen; scrolling the log into view moves only the page
const bringsTheLogOnScreen = (page: Page, opponent: string): Promise<void> =>
  log(page, opponent).scrollIntoViewIfNeeded();

// a finger lifted from the log lets it coast, and a snap that is still on pulls it back only once it comes to rest
const logComesToRest = (page: Page, opponent: string): Promise<void> =>
  onceItStops(page, async () => (await boxOf(firstLine(page, opponent))).y);

const message = (page: Page): Locator => page.getByRole('textbox', {name: 'Your message'});

export const gameChat = {
  linesWith: lines,
  firstLine,
  newestLine: (page: Page, opponent: string): Locator => lines(page, opponent).last(),
  message,
  types: async (page: Page, words: string): Promise<void> => {
    await message(page).click();
    await message(page).fill(words);
  },
  pressesEnter: (page: Page): Promise<void> => message(page).press('Enter'),
  turnsTheWheelBackOnce: async (page: Page, opponent: string): Promise<void> => {
    await log(page, opponent).hover();
    await page.mouse.wheel(0, -3000);
  },
  wheelsBackToTheFirstLine: async (page: Page, opponent: string): Promise<void> => {
    await log(page, opponent).hover();
    for (let turn = 0; turn < 30 && !await showsItsFirstLine(page, opponent); turn++) await page.mouse.wheel(0, -3000);
    await bringsTheLogOnScreen(page, opponent);
  },
  fingerSkipReason: 'only Chromium\'s DevTools protocol drags a finger',
  dragsBackOnceWithAFinger: async (page: Page, opponent: string): Promise<void> => {
    const devtools = await page.context().newCDPSession(page);
    const {x, y, height} = await boxOf(log(page, opponent), 'no chat log on screen to drag');
    const touch = (type: 'touchStart' | 'touchMove', down: number): Promise<unknown> =>
      devtools.send('Input.dispatchTouchEvent', {type, touchPoints: [{x: x + 20, y: y + 10 + down}]});
    await touch('touchStart', 0);
    for (let step = 1; step <= 8; step++) await touch('touchMove', (height - 20) * step / 8);
    await devtools.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    await logComesToRest(page, opponent);
  },
  scrollsBack: async (page: Page, opponent: string): Promise<void> => {
    await log(page, opponent).focus();
    await log(page, opponent).press('Home');
  }
};
