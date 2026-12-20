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

const boards = (page: Page, listed: BoardsListed): Locator =>
  page.getByRole('list', {name: listed}).getByRole('listitem').filter({has: page.getByRole('heading')});

const clockMenu = (page: Page): Locator => page.getByRole('region', {name: 'Clock', exact: true});

const copyButton = (page: Page): Locator =>
  boards(page, 'Anonymous boards on this browser').getByRole('button', {name: 'Copy to my boards'});

export const chessDashboard = {
  opens,
  startsAGame,
  playsAGameSignedIn: async (page: Page): Promise<void> => {
    await opens(page);
    await playerSeat.signsIn(page);
    await startsAGame(page);
    await chessGame.whiteOpens(page);
  },
  goesOnWithTheirGame: (page: Page): Promise<void> =>
    boards(page, 'Your boards').getByRole('link', {name: 'Continue'}).click(),
  replayOfTheirGame: (page: Page): Locator => boards(page, 'Your boards').getByRole('link', {name: 'Replay'}),
  copyButton,
  copiesToTheirBoards: (page: Page): Promise<void> => copyButton(page).press('Enter'),
  noBoardsYet: (page: Page): Locator =>
    page.getByText('None yet. Start a game while you are signed in, and it is listed here.'),
  newGameChoices: (page: Page): Locator =>
    page.getByRole('region', {name: 'New game'}).getByRole('group').filter({hasNot: page.getByRole('group')}),
  opensTheClock: (page: Page): Promise<void> => page.getByRole('button', {name: /^The clock: /}).click(),
  saysInTheClockMenu: (page: Page, words: string): Locator => clockMenu(page).getByText(words, {exact: true}),
  boardNamed: (page: Page, name: string): Locator => page.getByRole('heading', {name}),
  boards
};
