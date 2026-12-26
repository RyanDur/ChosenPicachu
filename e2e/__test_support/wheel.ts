import type {Page} from '@playwright/test';
import {scrolling} from './scrolling';

type StillToScroll = () => Promise<number>;
type Wheel = {points: () => Promise<void>; stillToScroll: StillToScroll};

const readingsOfAStart = 30;

const readings = 60;

const readingsOfAStop = 5;

// the first frames after a turn of the wheel can read as a stop, so the page is given time to start moving; one already
// at its end never does
const onceItMoves = async (page: Page, stillToScroll: StillToScroll, from: number, reading = 1): Promise<void> => {
  if (reading > readingsOfAStart || await stillToScroll() !== from) return;
  await scrolling.twoFramesLater(page);
  await onceItMoves(page, stillToScroll, from, reading + 1);
};

// a page on its way can pause for a frame, so one reading like the last is not yet a stop
const onceItStops = async (page: Page, stillToScroll: StillToScroll, reading = 1, alike = 1): Promise<void> => {
  if (alike === readingsOfAStop) return;
  if (reading > readings) throw new Error(`the page still moves after ${readings} readings`);
  const before = await stillToScroll();
  await scrolling.twoFramesLater(page);
  await onceItStops(page, stillToScroll, reading + 1, await stillToScroll() === before ? alike + 1 : 1);
};

const turns = async (page: Page, pixels: number, stillToScroll: StillToScroll): Promise<void> => {
  const from = await stillToScroll();
  await page.mouse.wheel(0, pixels);
  await onceItMoves(page, stillToScroll, from);
  await onceItStops(page, stillToScroll);
};

const documentAtRest = async (page: Page): Promise<number> => {
  await onceItStops(page, () => scrolling.documentY(page));
  return scrolling.documentY(page);
};

const documentDown = async (page: Page, pixels: number): Promise<number> => {
  await turns(page, pixels, () => scrolling.documentY(page));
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

export const wheel = {away, documentDown, documentAtRest};
