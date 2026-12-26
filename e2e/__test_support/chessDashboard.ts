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

const offerToStartAGame = (page: Page): Locator => page.getByRole('link', {name: 'Start a game'});

const startsAGame = async (page: Page): Promise<void> => {
  await offerToStartAGame(page).click();
  await chessGame.board(page).waitFor();
};

const boards = (page: Page, listed: BoardsListed): Locator =>
  page.getByRole('list', {name: listed}).getByRole('listitem').filter({has: page.getByRole('heading')});

const keptGames = (page: Page): Locator => boards(page, 'Anonymous boards on this browser');

const offerToRemoveIt = (page: Page): Locator => keptGames(page).getByRole('button', {name: 'Remove'});

const asksToRemoveIt = (page: Page): Promise<void> => offerToRemoveIt(page).press('Enter');

const offerToCopyIt = (page: Page): Locator => keptGames(page).getByRole('button', {name: 'Copy to my boards'});

const clockSetting = (page: Page): Locator => page.getByRole('button', {name: /^The clock: /});

const newGame = (page: Page): Locator => page.getByRole('region', {name: 'New game'});

export const chessDashboard = {
  opens,
  offerToStartAGame,
  startsAGame,
  startsAgainstTheComputer: async (page: Page): Promise<void> => {
    await page.getByRole('button', {name: 'Start a game'}).click();
    await chessGame.board(page).waitFor();
  },
  signInToPlay: (page: Page): Locator => page.getByRole('button', {name: 'Sign in to play'}),
  asksToSignInFromTheBoards: (page: Page): Promise<void> =>
    page.getByRole('region', {name: 'Boards'}).getByRole('button', {name: 'Sign in'}).click(),
  clockSetting,
  clockSetTo: (page: Page, time: string): Locator => page.getByRole('button', {name: `The clock: ${time}`}),
  opensTheClockSetting: (page: Page): Promise<void> => clockSetting(page).click(),
  startingTime: (page: Page): Locator => page.getByRole('spinbutton', {name: 'Each player starts with'}),
  closesTheClock: (page: Page): Promise<void> => page.getByRole('button', {name: 'Done'}).click(),
  theirBoards: (page: Page): Locator => page.getByRole('list', {name: 'Your boards'}),
  keptGames,
  goesOnWithTheKeptGame: (page: Page): Promise<void> =>
    keptGames(page).getByRole('link', {name: 'Continue'}).press('Enter'),
  replaysTheKeptGame: (page: Page): Promise<void> => keptGames(page).getByRole('link', {name: 'Replay'}).click(),
  offerToRemoveIt,
  asksToRemoveIt,
  removesIt: async (page: Page): Promise<void> => {
    await asksToRemoveIt(page);
    await page.getByRole('group', {name: 'Remove this game?'}).getByRole('button', {name: 'Remove'}).press('Enter');
  },
  offerToKeepIt: (page: Page): Locator => page.getByRole('button', {name: 'Keep it'}),
  noGamesKept: (page: Page): Locator => page.getByText('None yet.'),
  boardsHeading: (page: Page): Locator => page.getByRole('heading', {name: 'Boards', exact: true}),
  playRegion: (page: Page): Locator => page.getByRole('region', {name: 'Play', exact: true}),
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
  offerToCopyIt,
  copiesToTheirBoards: (page: Page): Promise<void> => offerToCopyIt(page).press('Enter'),
  noBoardsYet: (page: Page): Locator =>
    page.getByText('None yet. Start a game while you are signed in, and it is listed here.'),
  boardNamed: (page: Page, name: string): Locator => page.getByRole('heading', {name}),
  playHeading: (page: Page): Locator => page.getByRole('heading', {name: 'Play', exact: true}),
  says: (page: Page, words: string): Locator => page.getByText(words),
  gamesTab: (page: Page, name: string): Locator =>
    page.getByRole('navigation', {name: 'Chess club'}).getByRole('link', {name}),
  boards,
  challengeButton: (page: Page): Locator => newGame(page).getByRole('button', {name: 'Challenge'}),
  friend: (page: Page): Locator => newGame(page).getByRole('combobox', {name: 'Friend'}),
  challenges: (page: Page): Promise<void> => chessDashboard.challengeButton(page).click(),
  typesAFriend: async (page: Page, name: string): Promise<void> => {
    // fill never scrolls, and WebKit opens the suggestion list of a field below the window and never closes it
    await chessDashboard.friend(page).scrollIntoViewIfNeeded();
    await chessDashboard.friend(page).fill(name);
  },
  sendsTheTypedName: async (page: Page, browserName: string): Promise<void> => {
    // WebKit's datalist spends the first Enter after an edit closing its suggestion list, as Safari does for a reader
    if (browserName === 'webkit') await chessDashboard.friend(page).press('Enter');
    await chessDashboard.friend(page).press('Enter');
  },
  saidOfTheChallenge: (page: Page): Locator => newGame(page).getByRole('status'),
  goesToTheGame: (page: Page): Promise<void> =>
    newGame(page).getByRole('link', {name: 'Go to the game.'}).click()
};
