import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, friendsTab, gameChat, playerSeat, siteFrame, standInFriends, standInGames, standInLichess
} from './__test_support';

test('a signed-in player challenges a friend to a game of chess, plays and talks with them, and finds how it ended', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const site = siteFrame(page);
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await standInGames.acceptsAChallenge(context);
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  await game.takesEachMove();
  await game.takesAResignation();
  await page.goto('');
  await site.hydrated();

  await test.step('chooses Games from the site’s pages, and signs in with Lichess', async () => {
    await site.bringsUpThePages();
    await site.railLink('Games').click();
    await expect(site.title).toHaveText('Games');
    await playerSeat.signsIn(page);

    await expect(playerSeat.account(page)).toBeVisible();
  });

  await test.step('chooses a friend to challenge, and finds them filled in for a new game', async () => {
    await friendsTab.tab(page, 'Friends').click();
    await friendsTab.challenge(page, 'iris_mori').click();

    await expect(chessDashboard.playHeading(page)).toBeFocused();
    await expect(chessDashboard.friend(page)).toHaveValue('iris_mori');
  });

  await test.step('sends the challenge, and goes to the game once they accept', async () => {
    await chessDashboard.challenges(page);
    await expect(chessDashboard.saidOfTheChallenge(page)).toContainText('Sent to iris_mori. They accepted.');
    await chessDashboard.goesToTheGame(page);

    await expect(chessGame.against(page, 'iris_mori')).toBeVisible();
    await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
  });

  await test.step('moves, waits for their friend, and sees their answer', async () => {
    await chessGame.presses(page, 'e2', 'e4');
    await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
    await expect(chessGame.saysOnTheMovesCard(page, 'iris_mori to move. You play white.')).toBeVisible();
    await expect.poll(game.movesPlayed).toEqual(['e2e4']);
    game.plays('e7e5');

    await expect(chessGame.square(page, 'e5')).toHaveAccessibleName('e5, black pawn');
    await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
  });

  await test.step('reads what their friend says, answers, and goes on typing', async () => {
    const lines = gameChat.linesWith(page, 'iris_mori');
    await expect(gameChat.nothingSaidYet(page, 'iris_mori')).toBeVisible();
    game.says('good luck');
    await expect(lines).toHaveText([/iris_mori\s*good luck/]);
    await gameChat.types(page, 'you too');
    await gameChat.pressesEnter(page);

    await expect(lines).toHaveText([/iris_mori\s*good luck/, /you\s*you too/]);
    await expect(gameChat.message(page)).toHaveValue('');
    await expect(gameChat.message(page)).toBeFocused();
  });

  await test.step('leaves for the dashboard, goes on with the game from there, and is answered again', async () => {
    await standInGames.listsOneGoing(context, 'person', {position: 'afterTwoMoves'});
    await chessGame.returnsToTheDashboard(page);
    await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You against iris_mori']);
    await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['Your move']);
    await chessDashboard.goesOnWithTheirGame(page);

    await expect(chessGame.square(page, 'e5')).toHaveAccessibleName('e5, black pawn');
    await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
    await chessGame.presses(page, 'g1', 'f3');
    await expect.poll(game.movesPlayed).toEqual(['e2e4', 'e7e5', 'g1f3']);
    game.plays('b8c6');

    await expect(chessGame.square(page, 'c6')).toHaveAccessibleName('c6, black knight');
    await expect(chessGame.square(page, 'f3')).toHaveAccessibleName('f3, white knight');
    await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
  });

  await test.step('resigns', async () => {
    await chessGame.resigns(page);

    await expect(chessGame.saysOnTheMovesCard(page, 'You resigned. iris_mori wins.')).toBeVisible();
  });

  await test.step('goes back, and finds how it ended before Lichess lists it', async () => {
    await standInGames.listsNoneGoing(context);
    await page.goBack();

    await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
    await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You resigned. iris_mori wins.']);
    await expect(chessDashboard.offerToRemoveTheirGame(page)).toBeVisible();
  });

  await test.step('finds it once, not twice, after a reload once Lichess lists it', async () => {
    await standInGames.listsOneResigned(context);
    const answered = standInGames.answersForTheFinishedOnes(page);
    await page.reload();
    await answered;

    await expect(chessDashboard.asksLichessForTheirGames(page)).toBeHidden();
    await expect(chessDashboard.offerToRemoveTheirGame(page)).toBeHidden();
    await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
    await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You resigned. iris_mori wins.']);
    await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['4 moves played.']);
  });
});
