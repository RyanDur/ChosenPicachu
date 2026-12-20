import type {Locator, Page} from '@playwright/test';
import {chessGame} from './chessGame';
import {openAChessGame} from './open-a-chess-game';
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

const copyButton = (page: Page): Locator =>
  boards(page, 'Anonymous boards on this browser').getByRole('button', {name: 'Copy to my boards'});

const newGame = (page: Page): Locator => page.getByRole('region', {name: 'New game'});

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
  signsInWithAnAnonymousBoard: async (page: Page): Promise<void> => {
    await openAChessGame(page);
    await chessGame.whiteOpens(page);
    await chessGame.returnsToTheDashboard(page);
    await playerSeat.signsIn(page);
  },
  copyButton,
  copiesToTheirBoards: (page: Page): Promise<void> => copyButton(page).press('Enter'),
  noBoardsYet: (page: Page): Locator =>
    page.getByText('None yet. Start a game while you are signed in, and it is listed here.'),
  boardNamed: (page: Page, name: string): Locator => page.getByRole('heading', {name}),
  playHeading: (page: Page): Locator => page.getByRole('heading', {name: 'Play', exact: true}),
  says: (page: Page, words: string): Locator => page.getByText(words),
  gamesTab: (page: Page, name: string): Locator =>
    page.getByRole('navigation', {name: 'Chess club'}).getByRole('link', {name}),
  boards,
  where: (page: Page, chosen: 'local' | 'online'): Locator => newGame(page).getByRole('radio', {name: chosen}),
  friend: (page: Page): Locator => newGame(page).getByRole('combobox', {name: 'Friend'}),
  challenges: (page: Page): Promise<void> => newGame(page).getByRole('button', {name: 'Challenge'}).click(),
  saidOfTheChallenge: (page: Page): Locator => newGame(page).getByRole('status'),
  goesToTheGame: (page: Page): Promise<void> =>
    newGame(page).getByRole('link', {name: 'Go to the game.'}).click()
};
