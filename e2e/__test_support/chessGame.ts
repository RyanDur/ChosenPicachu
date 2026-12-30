import type {Locator, Page} from '@playwright/test';

const board = (page: Page): Locator => page.getByRole('group', {name: 'The board'});

const against = (page: Page, opponent: string): Locator =>
  page.getByRole('region', {name: `A game of chess against ${opponent}`, exact: true});

const piece = (page: Page, name: string): Locator => board(page).getByRole('button', {name, exact: true});

const squareSaying = (page: Page, words: string | RegExp): Locator => board(page).getByRole('button', {name: words});

const square = (page: Page, name: string): Locator => board(page).getByRole('button', {name: new RegExp(`^${name},`)});

const presses = async (page: Page, ...squares: readonly string[]): Promise<void> => {
  for (const name of squares) await square(page, name).click();
};

const promotion = (page: Page): Locator => page.getByRole('dialog', {name: 'The pawn becomes a'});

const movesCard = (page: Page): Locator => page.getByRole('region', {name: 'Moves', exact: true});

const offerOfMenu = (page: Page): Locator => page.getByRole('button', {name: 'Game', exact: true});

const opensMenu = (page: Page): Promise<void> => offerOfMenu(page).click();

const menu = (page: Page): Locator => page.getByRole('list', {name: 'Game', exact: true});

const menuItem = (page: Page, name: string): Locator => menu(page).getByRole('button', {name});

const movesListed = (page: Page): Locator => page.getByRole('region', {name: 'Moves so far', exact: true});

const stepsUnderBoard = (page: Page): Locator => page.getByRole('group', {name: 'Step through the game', exact: true});

const region = (page: Page): Locator =>
  page.getByRole('region', {name: 'A game of chess for two players at this screen'});

const offerToHideDetails = (page: Page): Locator => page.getByRole('button', {name: 'Hide details'});

const offerToShowDetails = (page: Page): Locator => page.getByRole('button', {name: 'Show details'});

export const chessGame = {
  says: (page: Page, words: string | RegExp): Locator => region(page).getByRole('paragraph').filter({hasText: words}),
  moveInWords: (page: Page, words: string): Locator => region(page).getByText(words),
  announced: (page: Page): Locator => region(page).getByRole('status'),
  sides: (page: Page): Locator => page.getByRole('list', {name: 'The two sides'}).getByRole('listitem'),
  sideName: (page: Page, name: 'White' | 'Black'): Locator =>
    page.getByRole('list', {name: 'The two sides'}).getByText(name),
  offerToShowDetails,
  hidesDetails: (page: Page): Promise<void> => offerToHideDetails(page).click(),
  showsDetails: (page: Page): Promise<void> => offerToShowDetails(page).click(),
  piece,
  board,
  squareSaying,
  square,
  presses,
  whiteReachesLastRow: (page: Page): Promise<void> => presses(page,
    'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6', 'b7', 'b8'),
  stepsUnderBoard,
  everyStepUnderBoard: (page: Page): Locator => stepsUnderBoard(page).getByRole('button'),
  stepUnderBoard: (page: Page, name: string): Locator => stepsUnderBoard(page).getByRole('button', {name}),
  step: (page: Page, name: string): Locator =>
    page.getByRole('group', {name: 'Go back through the game', exact: true}).getByRole('button', {name, exact: true}),
  waysBackOneMove: (page: Page): Locator => page.getByRole('button', {name: 'Back one move', exact: true}),
  waysToPlayItThrough: (page: Page): Locator => page.getByRole('button', {name: /^Play it through/}),
  moveShown: (page: Page): Locator => movesCard(page).getByRole('heading', {level: 3}),
  moveLine: (page: Page): Locator => page.getByRole('slider', {name: 'Move shown'}),
  movesListed: (page: Page): Locator => movesListed(page).getByRole('button'),
  focusesFirstMoveListed: (page: Page): Promise<void> => movesListed(page).getByRole('button').last().press('Home'),
  focusesLastMoveListed: (page: Page): Promise<void> => movesListed(page).getByRole('button').first().press('End'),
  moveListedAt: (page: Page, place: number): Locator => movesListed(page).getByRole('button').nth(place - 1),
  moveScored: (page: Page, name: string): Locator => region(page).getByRole('button', {name}),
  movesCard,
  menuOnMovesCard: (page: Page): Locator => movesCard(page).getByRole('button', {name: 'Game', exact: true}),
  movesHeading: (page: Page): Locator => region(page).getByRole('heading', {name: 'Moves'}),
  asksToSignIn: (page: Page): Locator => page.getByText('Sign in to open that game.'),
  saysOnMovesCard: (page: Page, words: string | RegExp): Locator => movesCard(page).getByText(words),
  whiteResigns: async (page: Page): Promise<void> => {
    await opensMenu(page);
    await page.getByRole('button', {name: 'White resigns'}).click();
  },
  claimsDraw: async (page: Page): Promise<void> => {
    await opensMenu(page);
    await page.getByRole('button', {name: 'Claim a draw'}).click();
  },
  offerToDeclineDraw: (page: Page): Locator => movesCard(page).getByRole('button', {name: 'Decline'}),
  offerToDeclineBesideBoard: (page: Page): Locator => page.getByRole('button', {name: 'Decline'}),
  against,
  announcesAgainst: (page: Page, opponent: string, words: string): Locator =>
    against(page, opponent).getByRole('status').filter({hasText: words}),
  clock: (page: Page, name: string): Locator => page.getByRole('timer', {name}),
  blackAnswers: async (page: Page): Promise<void> => {
    await presses(page, 'e7', 'e5');
    await piece(page, 'e5, black pawn').waitFor();
  },
  whiteOpens: async (page: Page): Promise<void> => {
    await presses(page, 'e2', 'e4');
    await piece(page, 'e4, white pawn').waitFor();
    await page.waitForURL(address => address.searchParams.get('games-board') !== 'new');
  },
  promotion,
  promotionChoice: (page: Page, name: string): Locator => promotion(page).getByRole('button', {name}),
  becomes: (page: Page, piece: string): Promise<void> => promotion(page).getByRole('button', {name: piece}).click(),
  menu,
  offerOfMenu,
  menuItem,
  menuPutAway: (page: Page): Locator => page.getByRole('button', {includeHidden: true}).filter({hasText: /^Game/}),
  resigns: async (page: Page): Promise<void> => {
    await opensMenu(page);
    await page.getByRole('button', {name: 'Resign'}).click();
  },
  opensMenu,
  returnsToDashboard: async (page: Page): Promise<void> => {
    await opensMenu(page);
    await page.getByRole('link', {name: 'Back to the dashboard'}).click();
  }
};
