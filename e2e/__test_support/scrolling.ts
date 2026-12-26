import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';

const documentY = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

// Firefox moves the page only so far for one turn of the wheel, so a caller asks again until it reads 0
const towardTheTop = async (page: Page): Promise<number> => {
  await page.mouse.wheel(0, -3000);
  return documentY(page);
};

const clickWhereItIs = async (page: Page, target: Locator): Promise<void> => {
  const box = await boxOf(target, 'nothing on screen to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

const twoFramesLater = (page: Page): Promise<unknown> =>
  page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))));

export const scrolling = {clickWhereItIs, documentY, towardTheTop, twoFramesLater};
