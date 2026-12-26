import {expect, type Page} from '@playwright/test';
import {scrolling} from './scrolling';

type StillToScroll = () => Promise<number>;
type Wheel = {points: () => Promise<void>; stillToScroll: StillToScroll};

// on a slow machine the page starts to move well after the turn, and until then it reads as if it had stopped
const turns = async (page: Page, pixels: number, stillToScroll: StillToScroll): Promise<void> => {
  const from = await stillToScroll();
  await page.mouse.wheel(0, pixels);
  await expect.poll(stillToScroll, 'the wheel moves the page').not.toBe(from);
  await scrolling.comesToRest(page, stillToScroll);
};

const documentDown = async (page: Page, pixels: number): Promise<number> => {
  if (await scrolling.leftBelow(page) >= 1) await turns(page, pixels, () => scrolling.documentY(page));
  return scrolling.documentY(page);
};

// Firefox moves the page only so far for one turn of the wheel, so a caller asks again until it reads 0
const towardTheTop = async (page: Page): Promise<number> => {
  await page.mouse.wheel(0, -3000);
  return scrolling.documentY(page);
};

// Firefox scrolls no more than about a page for one turn of the wheel
const turnsAtMost = 5;

const away = async (page: Page, {points, stillToScroll}: Wheel): Promise<void> => {
  for (let turn = 0; turn < turnsAtMost && Math.abs(await stillToScroll()) > 1; turn++) {
    await points();
    await turns(page, Math.round(await stillToScroll()), stillToScroll);
  }
  const short = await stillToScroll();
  if (Math.abs(short) > 1) throw new Error(`the wheel stops ${short}px short`);
};

export const wheel = {away, documentDown, towardTheTop};
