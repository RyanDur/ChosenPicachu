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

const offerOfTheMenu = (page: Page): Locator => page.getByRole('button', {name: 'Game', exact: true});

const opensTheMenu = (page: Page): Promise<void> => offerOfTheMenu(page).click();

const menu = (page: Page): Locator => page.getByRole('list', {name: 'Game', exact: true});

const menuItem = (page: Page, name: string): Locator => menu(page).getByRole('button', {name});

const movesListed = (page: Page): Locator => page.getByRole('region', {name: 'Moves so far', exact: true});

const stepsUnderTheBoard = (page: Page): Locator => page.getByRole('group', {name: 'Step through the game', exact: true});

const region = (page: Page): Locator =>
  page.getByRole('region', {name: 'A game of chess for two players at this screen'});

type Told = {readonly expanded?: boolean};

const offerToHideDetails = (page: Page, told: Told = {}): Locator =>
  page.getByRole('button', {name: 'Hide details', ...told});

const offerToShowDetails = (page: Page, told: Told = {}): Locator =>
  page.getByRole('button', {name: 'Show details', ...told});

export const chessGame = {
  region,
  saysInTheGame: (page: Page, words: string | RegExp): Locator => region(page).getByRole('paragraph').filter({hasText: words}),
  readsInTheGame: (page: Page, words: string): Locator => region(page).getByText(words),
  saysOnThePage: (page: Page, words: string): Locator => page.getByRole('paragraph').filter({hasText: words}),
  saysOfAMissingGame: (page: Page): Locator => page.getByText('That game is not kept in this browser.'),
  announced: (page: Page): Locator => region(page).getByRole('status'),
  sides: (page: Page): Locator => page.getByRole('list', {name: 'The two sides'}).getByRole('listitem'),
  nameOfASide: (page: Page, name: 'White' | 'Black'): Locator =>
    page.getByRole('list', {name: 'The two sides'}).getByText(name),
  offerToHideDetails,
  offerToShowDetails,
  hidesTheDetails: (page: Page): Promise<void> => offerToHideDetails(page).click(),
  showsTheDetails: (page: Page): Promise<void> => offerToShowDetails(page).click(),
  piece,
  board,
  everySquare: (page: Page): Locator => board(page).getByRole('button'),
  squareSaying,
  square,
  presses,
  whiteReachesTheLastRow: (page: Page): Promise<void> => presses(page,
    'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6', 'b7', 'b8'),
  stepsUnderTheBoard,
  everyStepUnderTheBoard: (page: Page): Locator => stepsUnderTheBoard(page).getByRole('button'),
  stepUnderTheBoard: (page: Page, name: string): Locator => stepsUnderTheBoard(page).getByRole('button', {name}),
  step: (page: Page, name: string): Locator =>
    page.getByRole('group', {name: 'Go back through the game', exact: true}).getByRole('button', {name, exact: true}),
  waysBackOneMove: (page: Page): Locator => page.getByRole('button', {name: 'Back one move', exact: true}),
  waysToPlayItThrough: (page: Page): Locator => page.getByRole('button', {name: /^Play it through/}),
  moveShown: (page: Page): Locator => movesCard(page).getByRole('heading', {level: 3}),
  moveLine: (page: Page): Locator => page.getByRole('slider', {name: 'Move shown'}),
  sideToMove: (page: Page, words: string): Locator => page.getByText(words, {exact: true}),
  movesListed: (page: Page): Locator => movesListed(page).getByRole('button'),
  focusesTheFirstMoveListed: (page: Page): Promise<void> => movesListed(page).getByRole('button').last().press('Home'),
  focusesTheLastMoveListed: (page: Page): Promise<void> => movesListed(page).getByRole('button').first().press('End'),
  moveListedAt: (page: Page, place: number): Locator => movesListed(page).getByRole('button').nth(place - 1),
  moveListed: (page: Page, name: string): Locator => movesListed(page).getByRole('button', {name, exact: true}),
  moveScored: (page: Page, name: string): Locator => region(page).getByRole('button', {name}),
  scored: (page: Page, turn: number, move: string): Locator => region(page).getByRole('row')
    .filter({has: page.getByRole('rowheader', {name: `${turn}.`, exact: true})}).getByText(move, {exact: true}),
  movesCard,
  menuOnTheMovesCard: (page: Page): Locator => movesCard(page).getByRole('button', {name: 'Game', exact: true}),
  movesHeading: (page: Page): Locator => region(page).getByRole('heading', {name: 'Moves'}),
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
  offerToDeclineTheDraw: (page: Page): Locator => movesCard(page).getByRole('button', {name: 'Decline'}),
  offerToDeclineBesideTheBoard: (page: Page): Locator => page.getByRole('button', {name: 'Decline'}),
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
  offerOfTheMenu,
  menuItem,
  menuPutAway: (page: Page): Locator => page.getByRole('button', {includeHidden: true}).filter({hasText: /^Game/}),
  resigns: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'Resign'}).click();
  },
  playsTheComputerAgain: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('button', {name: 'Play again'}).click();
  },
  playsAgain: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('link', {name: 'Play again'}).click();
  },
  opensTheMenu,
  returnsToTheDashboard: async (page: Page): Promise<void> => {
    await opensTheMenu(page);
    await page.getByRole('link', {name: 'Back to the dashboard'}).click();
  }
};
