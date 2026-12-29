import {expect, type Page} from '@playwright/test';
import {arrivalPatience} from './patience';
import {reading} from './reading';
import {type ReadsWhereItIs, scrolling} from './scrolling';

type Wheel = {points: () => Promise<void>; stillToScroll: ReadsWhereItIs};

// on a slow machine the page starts to move well after the turn, and until then it reads as if it had stopped
const turns = async (page: Page, pixels: number, whereItIs: ReadsWhereItIs): Promise<void> => {
  const from = await whereItIs();
  await page.mouse.wheel(0, pixels);
  const message = `a turn of ${pixels}px moves the page from ${from}`;
  await expect.poll(whereItIs, {message, timeout: arrivalPatience}).not.toBe(from);
  await reading.stopsChanging(page, whereItIs);
};

const documentDown = async (page: Page, pixels: number): Promise<number> => {
  if (await scrolling.leftBelow(page) >= 1) await turns(page, pixels, () => scrolling.documentY(page));
  return scrolling.documentY(page);
};

const toTheTop = (page: Page): Promise<void> => page.mouse.wheel(0, -3000);

const away = async (page: Page, {points, stillToScroll}: Wheel): Promise<void> => {
  if (Math.abs(await stillToScroll()) > 1) {
    await points();
    await turns(page, Math.round(await stillToScroll()), stillToScroll);
  }
  const short = await stillToScroll();
  if (Math.abs(short) > 1) throw new Error(`the wheel stops ${short}px short`);
};

export const wheel = {away, documentDown, toTheTop};
