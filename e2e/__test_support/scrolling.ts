import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';

export const documentScrollY = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

// Firefox moves the page only so far for one turn of the wheel, so a caller asks again until it reads 0
export const scrollsTowardTheTop = async (page: Page): Promise<number> => {
  await page.mouse.wheel(0, -3000);
  return documentScrollY(page);
};

export const clickWhereItIs = async (page: Page, target: Locator): Promise<void> => {
  const box = await boxOf(target, 'nothing on screen to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

export const twoFramesLater = (page: Page): Promise<unknown> =>
  page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))));

const onceItStops = async (page: Page, left: () => Promise<number>): Promise<number> => {
  const before = await left();
  await twoFramesLater(page);
  const now = await left();
  return now === before ? now : onceItStops(page, left);
};

const turns = 5;

// Firefox scrolls no more than about a page for one turn of the wheel
export const wheelsAway = async (page: Page, left: () => Promise<number>): Promise<void> => {
  for (let turn = 0; turn < turns && Math.abs(await left()) > 1; turn++) {
    await page.mouse.wheel(0, Math.round(await left()));
    await onceItStops(page, left);
  }
  const short = await left();
  if (Math.abs(short) > 1) throw new Error(`the wheel stops ${short}px short`);
};
