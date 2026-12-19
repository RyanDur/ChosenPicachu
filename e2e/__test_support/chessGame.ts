import type {Locator, Page} from '@playwright/test';

const board = (page: Page): Locator => page.getByRole('group', {name: 'The board'});

export const chessGame = {
  region: (page: Page): Locator => page.getByRole('region', {name: 'A game of chess for two players at this screen'}),
  board,
  square: (page: Page, name: string): Locator => board(page).getByRole('button', {name: new RegExp(`^${name},`)}),
  stepsUnderTheBoard: (page: Page): Locator => page.getByRole('group', {name: 'Step through the game', exact: true}),
  movesCard: (page: Page): Locator => page.getByRole('region', {name: 'Moves', exact: true})
};
