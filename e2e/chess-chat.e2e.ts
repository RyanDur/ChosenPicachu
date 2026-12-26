import {type BrowserContext, expect, type Locator, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, gameChat, playerSeat, standInGames, standInLichess} from './__test_support';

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

test('a player reads what their opponent says as it arrives', async ({page, context}) => {
  const {game, lines} = await opensAGameWhereTheOpponentSaidHi(page, context);

  game.says('good luck');

  await expect(lines).toHaveText([/iris_mori\s*hi/, /iris_mori\s*good luck/]);
});

test('a player answers their opponent and goes on typing', async ({page, context}) => {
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

const scrollsBackToTheFirstLine = async (page: Page, lines: Locator) => {
  await gameChat.scrollsBack(page, 'iris_mori');
  await expect(lines.first()).toBeInViewport();
  await expect(lines.last()).not.toBeInViewport();
};

test('a player who scrolled back to read earlier lines sees their own line arrive once they send it', async ({page, context}) => {
  const {lines} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page, lines);
  await gameChat.types(page, 'good luck');

  await gameChat.pressesEnter(page);

  await expect(lines.last()).toHaveText(/you\s*good luck/);
  await expect(lines.last()).toBeInViewport();
});

test('a player who scrolled back to read earlier lines stays there when Enter sends nothing but spaces', async ({page, context}) => {
  const {lines} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page, lines);
  await gameChat.types(page, '   ');

  await gameChat.pressesEnter(page);

  await expect(lines.first()).toBeInViewport();
});

test('a player who sent a line Lichess never shows stays where they scroll back to while it waits', async ({page, context}) => {
  const {game, lines} = await opensALongChat(page, context);
  await game.dropsThePlayersLines();
  await gameChat.types(page, 'good luck');
  await gameChat.pressesEnter(page);

  await gameChat.scrollsBack(page, 'iris_mori');

  await expect(lines.first()).toBeInViewport();
});

test('a player who scrolled back to read earlier lines stays there when their opponent says something new', async ({page, context}) => {
  const {game, lines} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page, lines);

  game.says('your move');

  await expect(lines.last()).toHaveText(/iris_mori\s*your move/);
  await expect(lines.first()).toBeInViewport();
});
