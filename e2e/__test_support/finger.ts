import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragReadings} from './dragReadings';
import {paintWait} from './paintWait';

const fingerReachPixels = 44;

const missPixels = fingerReachPixels / 2 - 2;

const tap = async (page: Page, aimedAt: Locator): Promise<void> => {
  await aimedAt.click({trial: true});
  await dragReadings.centeredInView(aimedAt);
  // Chromium moves an anchored box to its scrolled place only when it next renders a frame.
  await paintWait.twoFrames(page);
  const box = await boxOf(aimedAt, 'nothing on screen to tap');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 + missPixels);
};

const wordsOf = (control: Locator): Locator => control.getByText(/\S/).first();

const tapTheWordsOf = (page: Page, control: Locator): Promise<void> => tap(page, wordsOf(control));

export const finger = {missPixels, tap, wordsOf, tapTheWordsOf};
