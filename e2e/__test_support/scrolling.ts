import {expect, type Locator, type Page} from '@playwright/test';
import {boxOf} from './box';
import {assertionPatience} from './patience';

type Position = () => Promise<number>;

const documentY = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

const leftBelow = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - window.scrollY);

const clickWhereItIs = async (page: Page, target: Locator): Promise<void> => {
  const box = await boxOf(target, 'nothing on screen to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

const twoFramesLater = (page: Page): Promise<unknown> =>
  page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))));

const readingsOfAStop = 5;

// a page on its way can pause for a frame, so one reading like the last is not yet a stop
const comesToRest = (page: Page, position: Position): Promise<void> => expect(async () => {
  const resting = await position();
  for (let reading = 1; reading < readingsOfAStop; reading++) {
    await twoFramesLater(page);
    expect(await position(), 'the page is still moving').toBe(resting);
  }
}).toPass({timeout: assertionPatience, intervals: [50]});

const documentAtRest = async (page: Page): Promise<number> => {
  await comesToRest(page, () => documentY(page));
  return documentY(page);
};

export const scrolling = {clickWhereItIs, comesToRest, documentAtRest, documentY, leftBelow, twoFramesLater};
