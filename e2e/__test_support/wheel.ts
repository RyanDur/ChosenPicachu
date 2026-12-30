import {expect, type Page} from '@playwright/test';
import {arrivalPatience} from './patience';
import {waitUntilSteady} from './waitUntilSteady';
import {type PixelReader, documentScroll} from './documentScroll';

type Wheel = {points: () => Promise<void>; stillToScroll: PixelReader};

// on a slow machine the page starts to move well after the turn, and until then it reads as if it had stopped
const turns = async (page: Page, pixels: number, readPixels: PixelReader): Promise<void> => {
  const from = await readPixels();
  await page.mouse.wheel(0, pixels);
  const message = `a turn of ${pixels}px moves the page from ${from}`;
  await expect.poll(readPixels, {message, timeout: arrivalPatience}).not.toBe(from);
  await waitUntilSteady(page, readPixels);
};

const documentDown = async (page: Page, pixels: number): Promise<number> => {
  if (await documentScroll.leftBelow(page) >= 1) await turns(page, pixels, () => documentScroll.y(page));
  return documentScroll.y(page);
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
