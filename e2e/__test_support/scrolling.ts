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

const onceItStops = async (page: Page, stillToScroll: () => Promise<number>): Promise<number> => {
  const before = await stillToScroll();
  await twoFramesLater(page);
  const now = await stillToScroll();
  return now === before ? now : onceItStops(page, stillToScroll);
};

// Firefox scrolls no more than about a page for one turn of the wheel
const turns = 5;

type Wheel = {points: () => Promise<void>; stillToScroll: () => Promise<number>};

export const wheelsAway = async (page: Page, {points, stillToScroll}: Wheel): Promise<void> => {
  for (let turn = 0; turn < turns && Math.abs(await stillToScroll()) > 1; turn++) {
    await points();
    await page.mouse.wheel(0, Math.round(await stillToScroll()));
    await onceItStops(page, stillToScroll);
  }
  const short = await stillToScroll();
  if (Math.abs(short) > 1) throw new Error(`the wheel stops ${short}px short`);
};
