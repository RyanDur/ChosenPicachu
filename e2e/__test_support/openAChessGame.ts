import type {Page} from '@playwright/test';
import {siteFrame} from './siteFrame';

export const openAChessGame = async (page: Page): Promise<void> => {
  await page.goto('games/?games-board=new');
  await siteFrame(page).hydrated();
};
