import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {FreshBrowser, freshBrowser, Tab} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import {TestApp} from '@__test_support/TestApp';
import {listedGames, playersAccess} from '@components/lichess/__test_support';
import {chessDashboard} from '../../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {chessReplay} from '../../../../ChessGame/MovesCard/__test_support/chessReplay';
import {newGame} from '../../../../newGame/NewGame/__test_support/newGame';
import {removalQuestion} from '../__test_support/removalQuestion';
import {signIn} from '../../../../seat/__test_support/signIn';
import {unopenedGameNote} from '../../__test_support/unopenedGameNote';
import {KeptGame, keptGames} from '../../../../keptGames';
import {anonymousBoards} from '../../__test_support/anonymousBoards';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const twoMoveGame: KeptGame = {
  type: 'local', id: 'two', lastPlayed: 2, moves: [{from: 'd2', to: 'd4'}, {from: 'd7', to: 'd5'}]
};

const openWithTwoGames = (): Tab => {
  const page = freshBrowser().tab();
  keptGames.writeTo(page, oneMoveGame);
  keptGames.writeTo(page, twoMoveGame);
  render(<TestApp at={Paths.games} page={page}/>);
  return page;
};

const openWithOneGame = (): FreshBrowser => {
  const browser = freshBrowser();
  const page = browser.tab();
  keptGames.writeTo(page, oneMoveGame);
  render(<TestApp at={Paths.games} page={page}/>);
  return browser;
};

const openAsRyan = (game: KeptGame): FreshBrowser => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  listedGames.areAt(environment.lichessDomain, {});
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(Paths.games, signIn.asItIs, browser);
  return browser;
};

const openWhereNothingCanBeRemoved = (): void => {
  const page = freshBrowser().tab();
  keptGames.writeTo(page, oneMoveGame);
  render(<TestApp at={Paths.games} page={blockedStorage.whenRemoving(page)}/>);
};

describe('removing a kept game', () => {
  test('should ask before it removes a game', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.askedOn()).toEqual([true, false]);
    expect(await chessDashboard.diagrams()).toEqual(['The board after 2 moves', 'The board after 1 move']);
  });

  test('should describe the button that asks by the game it is about', async () => {
    openWithTwoGames();

    expect(await removalQuestion.asker(0)).toHaveAccessibleDescription('White to move 2 moves played.');
    expect(await removalQuestion.asker(1)).toHaveAccessibleDescription('Black to move 1 move played.');
  });

  test('should say a removed game cannot be brought back', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.shown()).toHaveAccessibleName('Remove this game? It cannot be brought back.');
  });

  test('should put the question in place of the way into the game', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.leavesWayInto(0)).toBe(false);
    expect(await removalQuestion.leavesWayInto(1)).toBe(true);
  });

  test('should ask about one game at a time', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(0);

    await removalQuestion.asksAbout(1);

    expect(await removalQuestion.askedOn()).toEqual([false, true]);
  });

  test('should put the focus on keeping the game when it asks', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.keepButton()).toHaveFocus();
  });

  test('should keep every game when the player keeps it', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(0);

    await removalQuestion.keepsIt();

    expect(await removalQuestion.askedOn()).toEqual([false, false]);
  });

  test('should give the focus back to the button that asked when the player keeps the game', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(1);

    await removalQuestion.keepsIt();

    expect(await removalQuestion.asker(1)).toHaveFocus();
  });

  test('should remove only the game it asked about', async () => {
    const page = openWithTwoGames();

    await removalQuestion.removesFirst();

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
    expect(keptGames.readFrom(page).map(({games}) => games).orElse([])).toEqual([oneMoveGame]);
  });

  test('should leave the focus where the player put it when they are signed in again after a removal they turned down', async () => {
    const browser = openAsRyan({...oneMoveGame, owner: 'Ryan_D'});
    await removalQuestion.asksAbout(0, 'Your boards');
    await removalQuestion.keepsIt();
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    await newGame.forTwoPlayers();

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    await removalQuestion.asker(0, 'Your boards');

    expect(await newGame.players('2')).toHaveFocus();
  });

  test('should not go on asking about a player’s game once they have signed out and in again', async () => {
    const browser = openAsRyan({...oneMoveGame, owner: 'Ryan_D'});
    playersAccess.taken();
    await removalQuestion.asksAbout(0, 'Your boards');
    await signIn.opensAccount();
    await signIn.signsOut();
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');

    expect(await removalQuestion.askedOn('Your boards')).toEqual([false]);
  });

  test('should go on asking about an anonymous game when the player signs out in another tab', async () => {
    const browser = openAsRyan(oneMoveGame);
    await removalQuestion.asksAbout(0);

    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    expect(await removalQuestion.keepButton()).toHaveFocus();
  });

  test('should put the focus on the Boards heading once a game is removed', async () => {
    openWithTwoGames();

    await removalQuestion.removesFirst();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should put the focus on the Boards heading once the last game is removed', async () => {
    openWithTwoGames();
    await removalQuestion.removesFirst();

    await removalQuestion.removesFirst();

    expect(chessDashboard.hasNoBoards()).toBe(true);
    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should say there are no games yet once the last one is removed', async () => {
    openWithOneGame();

    await removalQuestion.removesFirst();

    expect(await anonymousBoards.says('None yet.')).toBeVisible();
  });

  test('should tell a screen reader the game is removed', async () => {
    openWithTwoGames();

    await removalQuestion.removesFirst();

    expect(chessDashboard.heard()).toEqual(['Game removed.']);
  });

  test('should have nothing to tell while it asks about the next game', async () => {
    openWithTwoGames();
    await removalQuestion.removesFirst();

    await removalQuestion.asksAbout(0);

    expect(chessDashboard.heard()).toEqual([]);
  });

  test('should open the next game at its last move when the removed one was open at an earlier move', async () => {
    const page = freshBrowser().tab();
    keptGames.writeTo(page, {...twoMoveGame, ending: {type: 'resigned', side: 'white'}});
    render(<TestApp at={`${Paths.games}?games-board=removed&games-move=1`} page={page}/>);
    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();

    await chessDashboard.replaysFirst();

    expect(await chessReplay.heading()).toBe('Moves 2 of 2');
  });

  test('should say so when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await removalQuestion.removesFirst();

    expect(chessDashboard.heard()).toEqual([removalQuestion.refusal]);
    expect(await removalQuestion.askedOn()).toEqual([true]);
  });

  test('should leave the focus where it is when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await removalQuestion.removesFirst();

    expect(await removalQuestion.removeButton()).toHaveFocus();
  });

  test('should say it again when the browser refuses a second time', async () => {
    openWhereNothingCanBeRemoved();
    await removalQuestion.removesFirst();
    const first = await removalQuestion.refusalSaid();

    await removalQuestion.removesIt();

    expect(first).not.toBeInTheDocument();
    expect(await removalQuestion.refusalSaid()).toBeVisible();
  });

  test('should put the focus on the Boards heading when the browser blocks every game instead of removing one', async () => {
    const browser = openWithOneGame();
    await removalQuestion.asksAbout(0);
    browser.blocksStorage();

    await removalQuestion.removesIt();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should not go on asking about a removal the browser blocked, once it lets the games be read again', async () => {
    const browser = openWithOneGame();
    await removalQuestion.asksAbout(0);
    browser.blocksStorage();
    await removalQuestion.removesIt();
    browser.allowsStorageAgain();

    keptGames.writeTo(browser.tab(), twoMoveGame);

    expect(await removalQuestion.askedOn()).toEqual([false, false]);
  });
});
