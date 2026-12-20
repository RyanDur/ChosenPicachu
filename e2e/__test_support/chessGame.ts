import type {Locator, Page} from '@playwright/test';
import {chessMoves} from './chess-moves';

const board = (page: Page): Locator => page.getByRole('group', {name: 'The board'});

const promotion = (page: Page): Locator => page.getByRole('dialog', {name: 'The pawn becomes a'});

const movesCard = (page: Page): Locator => page.getByRole('region', {name: 'Moves', exact: true});

const opensTheMenu = (page: Page): Promise<void> => page.getByRole('button', {name: 'Game', exact: true}).click();

const region = (page: Page): Locator =>
  page.getByRole('region', {name: 'A game of chess for two players at this screen'});

export const chessGame = {
  region,
  saysInTheGame: (page: Page, words: string): Locator => region(page).getByRole('paragraph').filter({hasText: words}),
  announced: (page: Page): Locator => region(page).getByRole('status'),
  sides: (page: Page): Locator => page.getByRole('list', {name: 'The two sides'}).getByRole('listitem'),
  showDetails: (page: Page): Locator => page.getByRole('button', {name: 'Show details'}),
  piece: (page: Page, name: string): Locator => board(page).getByRole('button', {name, exact: true}),
  board,
  square: (page: Page, name: string): Locator => board(page).getByRole('button', {name: new RegExp(`^${name},`)}),
  stepsUnderTheBoard: (page: Page): Locator => page.getByRole('group', {name: 'Step through the game', exact: true}),
  movesCard,
  asksToSignIn: (page: Page): Locator => page.getByText('Sign in to open that game.'),
  saysOnTheMovesCard: (page: Page, words: string | RegExp): Locator => movesCard(page).getByText(words),
  drawOffered: (page: Page): Locator => movesCard(page).getByRole('alert'),
  blackResigns: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'Black resigns'}).click();
  },
  whiteResigns: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'White resigns'}).click();
  },
  claimsADraw: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'Claim a draw'}).click();
  },
  offersADraw: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'Offer a draw'}).click();
  },
  acceptsTheDraw: (page: Page): Promise<void> => movesCard(page).getByRole('button', {name: 'Accept'}).click(),
  clock: (page: Page, name: string): Locator => page.getByRole('timer', {name}),
  blackAnswers: async (page: Page): Promise<void> => {
    await chessMoves.pressed(board(page), /^e7,/, /^e5,/);
    await board(page).getByRole('button', {name: 'e5, black pawn', exact: true}).waitFor();
  },
  whiteOpens: async (page: Page): Promise<void> => {
    await chessMoves.pressed(board(page), /^e2,/, /^e4,/);
    await board(page).getByRole('button', {name: 'e4, white pawn', exact: true}).waitFor();
    await page.waitForURL(address => address.searchParams.get('games-board') !== 'new');
  },
  promotion,
  becomes: (page: Page, piece: string): Promise<void> => promotion(page).getByRole('button', {name: piece}).click(),
  opensTheMenu,
  returnsToTheDashboard: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('link', {name: 'Back to the dashboard'}).click();
  }
};
