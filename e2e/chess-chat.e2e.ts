import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, gameChat, playerSeat, standInGames, standInLichess} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a player reads what their opponent says as it arrives', async ({page, context}) => {
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  game.says('hi');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);
  const lines = gameChat.linesWith(page, 'iris_mori');
  await expect(lines).toHaveText([/iris_mori\s*hi/]);

  game.says('good luck');

  await expect(lines).toHaveText([/iris_mori\s*hi/, /iris_mori\s*good luck/]);
});
