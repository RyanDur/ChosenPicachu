import {expect, type Page} from '@playwright/test';
import {paintWait} from './paintWait';
import {arrivalPatience} from './patience';
import {waitUntilSteady} from './waitUntilSteady';

export type PixelReader = () => Promise<number>;

const y = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

const leftBelow = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const {scrollHeight, clientHeight} = document.documentElement;
    return scrollHeight - clientHeight - window.scrollY;
  });

const reachesTheFoot = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => {
    const {scrollHeight, clientHeight} = document.documentElement;
    return scrollHeight - clientHeight - window.scrollY < 1;
  }, undefined, {timeout: arrivalPatience});
};

const leftBeside = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const {scrollWidth, clientWidth} = document.documentElement;
    return scrollWidth - clientWidth;
  });

const atRest = async (page: Page): Promise<number> => {
  await waitUntilSteady(page, () => y(page));
  return y(page);
};

// WebKit saves the reader's place 300ms after the page last moved (pageScrollHysteresisDuration in its WebPage.cpp). It
// fires no event for it, and a reload any sooner finds no place saved and opens at the top
const restMilliseconds = 400;

const atRestForAMoment = async (page: Page): Promise<number> => {
  await expect(async () => {
    const resting = await y(page);
    const since = Date.now();
    while (Date.now() - since < restMilliseconds) {
      await paintWait.twoFrames(page);
      expect(await y(page), 'the page is still moving').toBe(resting);
    }
  }).toPass({timeout: arrivalPatience, intervals: [50]});
  return y(page);
};

export const documentScroll = {
  atRest, y, leftBelow, leftBeside, reachesTheFoot, atRestForAMoment
};
