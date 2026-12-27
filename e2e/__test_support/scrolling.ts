import {expect, type Locator, type Page} from '@playwright/test';
import {boxOf} from './box';
import {arrivalPatience} from './patience';

export type ReadsWhereItIs = () => Promise<number>;

const documentY = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

const leftBelow = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const {scrollHeight, clientHeight} = document.documentElement;
    return scrollHeight - clientHeight - window.scrollY;
  });

const leftBeside = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const {scrollWidth, clientWidth} = document.documentElement;
    return scrollWidth - clientWidth;
  });

const clickWhereItIs = async (page: Page, target: Locator): Promise<void> => {
  const box = await boxOf(target, 'nothing on screen to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

const twoFramesLater = (page: Page): Promise<unknown> =>
  page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))));

const readingsOfAStop = 5;

// a page on its way can pause for a frame, so one reading like the last is not yet a stop; WebKit on Linux draws the
// menu's page so slowly that the readings alone can take longer than an assertion waits (160801459407)
const comesToRest = (page: Page, whereItIs: ReadsWhereItIs): Promise<void> => expect(async () => {
  const resting = await whereItIs();
  for (let reading = 1; reading < readingsOfAStop; reading++) {
    await twoFramesLater(page);
    expect(await whereItIs(), 'the page is still moving').toBe(resting);
  }
}).toPass({timeout: arrivalPatience, intervals: [50]});

const documentAtRest = async (page: Page): Promise<number> => {
  await comesToRest(page, () => documentY(page));
  return documentY(page);
};

export const scrolling = {
  clickWhereItIs, comesToRest, documentAtRest, documentY, leftBelow, leftBeside, twoFramesLater
};
