import type {Locator, Page} from '@playwright/test';
import {chessGame} from './chessGame';
import {playerSeat} from './playerSeat';
import {siteFrame} from './site';

type BoardsListed = 'Your boards' | 'Anonymous boards on this browser';

const opens = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};

const startsAGame = async (page: Page): Promise<void> => {
  await page.getByRole('link', {name: 'Start a game'}).click();
  await chessGame.board(page).waitFor();
};

export const chessDashboard = {
  opens,
  startsAGame,
  playsAGameSignedIn: async (page: Page): Promise<void> => {
    await opens(page);
    await playerSeat.signsIn(page);
    await startsAGame(page);
    await chessGame.whiteOpens(page);
  },
  boards: (page: Page, listed: BoardsListed): Locator =>
    page.getByRole('list', {name: listed}).getByRole('listitem').filter({has: page.getByRole('heading')})
};
