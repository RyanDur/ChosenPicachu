import type {Page} from '@playwright/test';

const twoFrames = (page: Page): Promise<unknown> =>
  page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))));

export const paintWait = {twoFrames};
