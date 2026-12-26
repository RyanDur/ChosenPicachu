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

type StillToScroll = () => Promise<number>;

const readings = 60;

const readingsOfAStop = 5;

// a page on its way can pause for a frame, so one reading like the last is not yet a stop
const onceItStops = async (page: Page, stillToScroll: StillToScroll, reading = 1, alike = 1): Promise<void> => {
  if (alike === readingsOfAStop) return;
  if (reading > readings) throw new Error(`the page still moves after ${readings} readings`);
  const before = await stillToScroll();
  await twoFramesLater(page);
  await onceItStops(page, stillToScroll, reading + 1, await stillToScroll() === before ? alike + 1 : 1);
};

// the first frames after a turn of the wheel can read as a stop, so the page is given time to start moving; one already
// at its end never does
const onceItMoves = async (page: Page, stillToScroll: StillToScroll, from: number, reading = 1): Promise<void> => {
  if (reading > readings || await stillToScroll() !== from) return;
  await twoFramesLater(page);
  await onceItMoves(page, stillToScroll, from, reading + 1);
};

const turnsTheWheel = async (page: Page, pixels: number, stillToScroll: StillToScroll): Promise<void> => {
  const from = await stillToScroll();
  await page.mouse.wheel(0, pixels);
  await onceItMoves(page, stillToScroll, from);
  await onceItStops(page, stillToScroll);
};

export const settledScrollY = async (page: Page): Promise<number> => {
  await onceItStops(page, () => documentScrollY(page));
  return documentScrollY(page);
};

export const wheelsTheDocumentDown = async (page: Page, pixels: number): Promise<void> => {
  await turnsTheWheel(page, pixels, () => documentScrollY(page));
};

// Firefox scrolls no more than about a page for one turn of the wheel
const turns = 5;

type Wheel = {points: () => Promise<void>; stillToScroll: StillToScroll};

export const wheelsAway = async (page: Page, {points, stillToScroll}: Wheel): Promise<void> => {
  for (let turn = 0; turn < turns && Math.abs(await stillToScroll()) > 1; turn++) {
    await points();
    await turnsTheWheel(page, Math.round(await stillToScroll()), stillToScroll);
  }
  const short = await stillToScroll();
  if (Math.abs(short) > 1) throw new Error(`the wheel stops ${short}px short`);
};
