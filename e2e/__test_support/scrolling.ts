import {expect, type Locator, type Page} from '@playwright/test';
import {boxOf} from './box';
import {paintWait} from './paintWait';
import {arrivalPatience} from './patience';
import {reading} from './reading';

export type PixelReader = () => Promise<number>;

const documentY = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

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

const clickWhereItIs = async (page: Page, target: Locator): Promise<void> => {
  const box = await boxOf(target, 'nothing on screen to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

const documentAtRest = async (page: Page): Promise<number> => {
  await reading.stopsChanging(page, () => documentY(page));
  return documentY(page);
};

// WebKit saves the reader's place 300ms after the page last moved (pageScrollHysteresisDuration in its WebPage.cpp). It
// fires no event for it, and a reload any sooner finds no place saved and opens at the top
const restMilliseconds = 400;

const whereTheReaderStaysAMoment = async (page: Page): Promise<number> => {
  await expect(async () => {
    const resting = await documentY(page);
    const since = Date.now();
    while (Date.now() - since < restMilliseconds) {
      await paintWait.twoFrames(page);
      expect(await documentY(page), 'the page is still moving').toBe(resting);
    }
  }).toPass({timeout: arrivalPatience, intervals: [50]});
  return documentY(page);
};

export const scrolling = {
  clickWhereItIs, documentAtRest, documentY, leftBelow, leftBeside, reachesTheFoot, whereTheReaderStaysAMoment
};
