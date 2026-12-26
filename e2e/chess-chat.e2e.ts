import {type BrowserContext, expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, gameChat, playerSeat, standInGames, standInLichess} from './__test_support';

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

const scrollsBackToTheFirstLine = async (page: Page) => {
  await gameChat.scrollsBack(page, 'iris_mori');
  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
};

const sendsFromTheFirstLine = async (page: Page) => {
  await scrollsBackToTheFirstLine(page);
  await gameChat.types(page, 'good luck');
  await gameChat.pressesEnter(page);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();
};

const sendsALineFromEarlierInTheChat = async (page: Page, context: BrowserContext) => {
  const opened = await opensALongChat(page, context);
  await opened.game.dropsThePlayersLines();
  await sendsFromTheFirstLine(page);
  return opened;
};

const sendsALineLichessHasNotAnswered = async (page: Page, context: BrowserContext) => {
  const opened = await opensALongChat(page, context);
  await opened.game.holdsItsAnswerToThePlayersLines();
  await sendsFromTheFirstLine(page);
  return opened;
};

test('a player who scrolled back to read earlier lines sees their own line arrive once they send it', async ({page, context}) => {
  await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page);
  await gameChat.types(page, 'good luck');

  await gameChat.pressesEnter(page);

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/you\s*good luck/);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who scrolled back to read earlier lines stays there when Enter sends nothing but spaces', async ({page, context}) => {
  await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page);
  await gameChat.types(page, '   ');

  await gameChat.pressesEnter(page);

  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who sent a line from earlier in the chat, which Lichess has not answered, stays where they scroll back to while it waits', async ({page, context}) => {
  await sendsALineLichessHasNotAnswered(page, context);

  await gameChat.scrollsBack(page, 'iris_mori');

  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who scrolled back to read earlier lines stays there when their opponent says something new', async ({page, context}) => {
  const {game} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page);

  game.says('your move');

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/iris_mori\s*your move/);
  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who sent a line from earlier in the chat, which Lichess has not answered, stays where they wheel back to while it waits', async ({page, context}) => {
  await sendsALineLichessHasNotAnswered(page, context);

  await gameChat.wheelsBackToTheFirstLine(page, 'iris_mori');

  await expect(gameChat.firstLine(page, 'iris_mori')).toBeInViewport();
});

test('a player who sent a line from earlier in the chat, which Lichess has not answered, moves back with their first drag of a finger', {tag: '@iPhone'}, async ({page, context, browserName}) => {
  test.skip(browserName !== 'chromium', gameChat.fingerSkipReason);
  await sendsALineLichessHasNotAnswered(page, context);

  await gameChat.dragsBackOnceWithAFinger(page, 'iris_mori');

  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
});

test('a player who sent a line from earlier in the chat moves back with their first turn of the wheel', async ({page, context}) => {
  const {game} = await sendsALineFromEarlierInTheChat(page, context);

  await gameChat.turnsTheWheelBackOnce(page, 'iris_mori');
  game.says('your move');

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/iris_mori\s*your move/);
  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
});

test('a player who sent a line from the chat\'s end moves back with their first turn of the wheel', async ({page, context}) => {
  const {game} = await opensALongChat(page, context);
  await game.dropsThePlayersLines();
  await gameChat.types(page, 'good luck');
  await gameChat.pressesEnter(page);

  await gameChat.turnsTheWheelBackOnce(page, 'iris_mori');

  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
});

test('a player who scrolled back, left the game and came back to it moves back with their first turn of the wheel after sending from the chat\'s end', async ({page, context}) => {
  const {game} = await opensALongChat(page, context);
  await scrollsBackToTheFirstLine(page);
  await chessGame.returnsToTheDashboard(page);
  await chessDashboard.goesOnWithTheirGame(page);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();
  await game.dropsThePlayersLines();
  await gameChat.types(page, 'good luck');
  await gameChat.pressesEnter(page);

  await gameChat.turnsTheWheelBackOnce(page, 'iris_mori');

  await expect(gameChat.newestLine(page, 'iris_mori')).not.toBeInViewport();
});

test('a player who scrolled back to read earlier lines sees their own line arrive after the chat has come to its end', async ({page, context}) => {
  const {game} = await sendsALineFromEarlierInTheChat(page, context);

  game.showsThePlayersLineLate('good luck');

  await expect(gameChat.newestLine(page, 'iris_mori')).toHaveText(/you\s*good luck/);
  await expect(gameChat.newestLine(page, 'iris_mori')).toBeInViewport();
});
