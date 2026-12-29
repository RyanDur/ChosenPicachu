import type {Locator, Page} from '@playwright/test';
import {chessGame} from './chessGame';
import {openAChessGame} from './openAChessGame';
import {playerSeat} from './playerSeat';
import {siteFrame} from './siteFrame';

type BoardsListed = 'Your boards' | 'Anonymous boards on this browser';

const opens = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};

const offerToStartAGame = (page: Page): Locator => page.getByRole('link', {name: 'Start a game'});

const startsAGame = async (page: Page): Promise<void> => {
  await offerToStartAGame(page).click();
  await chessGame.board(page).waitFor();
};

const boards = (page: Page, listed: BoardsListed): Locator =>
  page.getByRole('list', {name: listed}).getByRole('listitem').filter({has: page.getByRole('heading')});

const keptGames = (page: Page): Locator => boards(page, 'Anonymous boards on this browser');

const offerToCopyIt = (page: Page): Locator => keptGames(page).getByRole('button', {name: 'Copy to my boards'});

const clockSetting = (page: Page): Locator => page.getByRole('button', {name: /^The clock: /});

const newGame = (page: Page): Locator => page.getByRole('region', {name: 'New game'});

export const chessDashboard = {
  opens,
  newGame,
  startsAGame,
  startsAgainstTheComputer: async (page: Page): Promise<void> => {
    await page.getByRole('button', {name: 'Start a game'}).click();
    await chessGame.board(page).waitFor();
  },
  clockSetting,
  clockSetTo: (page: Page, time: string): Locator => page.getByRole('button', {name: `The clock: ${time}`}),
  opensTheClockSetting: (page: Page): Promise<void> => clockSetting(page).click(),
  startingTime: (page: Page): Locator => page.getByRole('spinbutton', {name: 'Each player starts with'}),
  startingUnit: (page: Page): Locator => page.getByRole('combobox', {name: 'Unit'}),
  secondsAdded: (page: Page): Locator => page.getByRole('spinbutton', {name: 'Added after each move'}),
  closesTheClock: (page: Page): Promise<void> => page.getByRole('button', {name: 'Done'}).click(),
  keptGames,
  goesOnWithTheKeptGame: (page: Page): Promise<void> => keptGames(page).getByRole('link', {name: 'Continue'}).click(),
  goesOnWithTheirGame: (page: Page): Promise<void> =>
    boards(page, 'Your boards').getByRole('link', {name: 'Continue'}).click(),
  signsInWithAnAnonymousBoard: async (page: Page): Promise<void> => {
    await openAChessGame(page);
    await chessGame.whiteOpens(page);
    await chessGame.returnsToTheDashboard(page);
    await playerSeat.signsIn(page);
  },
  copiesToTheirBoards: (page: Page): Promise<void> => offerToCopyIt(page).press('Enter'),
  playHeading: (page: Page): Locator => page.getByRole('heading', {name: 'Play', exact: true}),
  says: (page: Page, words: string): Locator => page.getByText(words),
  gamesTab: (page: Page, name: string): Locator =>
    page.getByRole('navigation', {name: 'Chess club'}).getByRole('link', {name}),
  boards,
  offerToRemoveTheirGame: (page: Page): Locator =>
    boards(page, 'Your boards').getByRole('button', {name: 'Remove'}),
  asksLichessForTheirGames: (page: Page): Locator => page.getByText('Asking Lichess for your games.'),
  challengeButton: (page: Page): Locator => newGame(page).getByRole('button', {name: 'Challenge'}),
  friend: (page: Page): Locator => newGame(page).getByRole('combobox', {name: 'Friend'}),
  challenges: (page: Page): Promise<void> => chessDashboard.challengeButton(page).click(),
  saidOfTheChallenge: (page: Page): Locator => newGame(page).getByRole('status'),
  goesToTheGame: (page: Page): Promise<void> =>
    newGame(page).getByRole('link', {name: 'Go to the game.'}).click()
};
