import {type BrowserContext, expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, gameChat, playerSeat, scrolling, standInGames, standInLichess, wheel} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

const opensAGameWhereTheOpponentSaidHi = async (page: Page, context: BrowserContext) => {
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  game.says('hi');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);
  const lines = gameChat.linesWith(page, 'iris_mori');
  await expect(lines).toHaveText([/iris_mori\s*hi/]);
  return {game, lines};
};

test('a player reads what their opponent says as it arrives', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const {game, lines} = await opensAGameWhereTheOpponentSaidHi(page, context);

  game.says('good luck');

  await expect(lines).toHaveText([/iris_mori\s*hi/, /iris_mori\s*good luck/]);
});

test('a player answers their opponent and goes on typing', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const {lines} = await opensAGameWhereTheOpponentSaidHi(page, context);
  await gameChat.types(page, 'good luck');

  await gameChat.pressesEnter(page);

  await expect(lines).toHaveText([/iris_mori\s*hi/, /you\s*good luck/]);
  await expect(gameChat.message(page)).toHaveValue('');
  await expect(gameChat.message(page)).toBeFocused();
});

const opensALongChat = async (page: Page, context: BrowserContext) => {
  const opened = await opensAGameWhereTheOpponentSaidHi(page, context);
  Array.from({length: 30}, (_, at) => `line ${at + 1}`).forEach(line => opened.game.says(line));
  await expect(opened.lines).toHaveCount(31);
  return opened;
};

const scrollsBackToTheFirstLine = async (page: Page) => {
  await gameChat.scrollsBack(page, 'iris_mori');
  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
};

test('a player at the chat\'s newest line sees the next line their opponent sends', async ({page, context}) => {
  const {game} = await opensALongChat(page, context);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();

  game.says('your move');

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/iris_mori\s*your move/);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who scrolled back to read earlier lines stays there when their opponent says something new', async ({page, context}) => {
  const {game} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page);

  game.says('your move');

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/iris_mori\s*your move/);
  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
});

const phoneWithItsKeyboardUp = {width: 390, height: 400};

test('a player typing on a phone when the game ends is at the Chat heading, with the page where it was', async ({page, context}) => {
  await page.setViewportSize(phoneWithItsKeyboardUp);
  const {game} = await opensAGameWhereTheOpponentSaidHi(page, context);
  await gameChat.types(page, 'good g');
  await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
  await wheel.toTheTop(page);
  await expect.poll(() => scrolling.documentY(page)).toBe(0);

  game.theirResignation();

  await expect(gameChat.message(page)).toBeHidden();
  await expect(gameChat.heading(page)).toBeFocused();
  expect(await scrolling.documentY(page)).toBe(0);
});
