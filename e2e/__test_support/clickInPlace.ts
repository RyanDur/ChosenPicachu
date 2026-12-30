import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {middleOf} from './middleOf';

export const clickInPlace = async (page: Page, target: Locator): Promise<void> => {
  const {x, y} = middleOf(await boxOf(target, 'nothing on screen to click'));
  await page.mouse.click(x, y);
};
