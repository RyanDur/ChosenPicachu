import type {Page} from '@playwright/test';
import {siteFrame} from './site';

export const openAChessGame = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};
