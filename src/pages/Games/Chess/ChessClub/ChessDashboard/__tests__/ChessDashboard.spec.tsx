import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {freshBrowser, Tab} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {chessBoard} from '../../../ChessGame/ChessBoard/__test_support/chessBoard';
import {movesCard} from '../../../ChessGame/MovesCard/__test_support/movesCard';
import {chessSides} from '../../../ChessGame/ChessSides/__test_support/chessSides';
import {chessDashboard} from '../__test_support/chessDashboard';
import {openWithStorageBlocked} from '../../../__test_support/openWithStorageBlocked';
import {unopenedGameNote} from '../../../boards/KeptBoards/__test_support/unopenedGameNote';
import {KeptGame, keptGames} from '../../../keptGames';
import {keptBoards} from '../../../boards/KeptBoards/__test_support/keptBoards';
import {anonymousBoards} from '../../../boards/KeptBoards/__test_support/anonymousBoards';
import {newGame} from '../../../newGame/NewGame/__test_support/newGame';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const twoMoveGame: KeptGame = {
  type: 'local', id: 'two', lastPlayed: 2, moves: [{from: 'd2', to: 'd4'}, {from: 'd7', to: 'd5'}]
};

const tabHolding = (...games: readonly KeptGame[]): Tab => {
  const page = freshBrowser().tab();
  games.forEach(game => keptGames.writeTo(page, game));
  return page;
};

const tabWithUnreadable = (...entries: readonly (readonly [id: string, text: string])[]): Tab => {
  const page = freshBrowser().tab();
  entries.forEach(([id, text]) => page.localStorage.setItem(keptGames.keyOf(id), text));
  return page;
};

const open = (page: Tab, address: string = Paths.games): void => {
  render(<TestApp at={address} page={page}/>);
};

describe('the chess dashboard', () => {
  test('should start a game', async () => {
    open(tabHolding());

    await chessDashboard.starts();

    expect(await chessSides.inOrder()).toEqual(['White', 'Black']);
  });

  test('should say before a game that it is kept as an anonymous board while signed out', async () => {
    open(tabHolding());

    expect(await newGame.says('Both players share this screen. The game is kept as an anonymous board. ' +
      'Sign in first to keep it as yours.')).toBeVisible();
  });

  test('should not say a game is kept when the browser lets nothing be kept', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.boardsHeading();

    expect(await newGame.saysIfAny(/The game is kept/)).toBeNull();
  });

  test('should say when no games are kept', async () => {
    open(tabHolding());

    expect(await anonymousBoards.says('None yet.')).toBeVisible();
    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should say who can see the anonymous games', async () => {
    open(tabHolding(oneMoveGame));

    expect(await anonymousBoards.says('Games played at this screen while signed out. ' +
      'Everyone who uses this browser can see them, play them back and remove them.')).toBeVisible();
  });

  test('should say, in place of any list, that a browser keeps no games when it lets nothing be kept', async () => {
    openWithStorageBlocked(Paths.games);

    expect(await keptBoards.announces('This browser does not let this site keep games. ' +
      'You can still play, but a game is gone when you leave it.')).toBeVisible();
    expect(await chessDashboard.headings()).toEqual(['Boards']);
  });

  test('should not say the game a link asks for is not kept when the browser lets nothing be read', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=one`);
    await chessDashboard.boardsHeading();

    expect(await unopenedGameNote.saysIfAny('That game is not kept in this browser.')).toBeNull();
  });

  test('should still ask for a sign-in to open a game on Lichess when the browser lets nothing be read', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=Xe0KZgVJ`);

    expect(await unopenedGameNote.announces('Sign in to open that game.')).toBeVisible();
  });

  test('should list a kept game with whose move it is and how many were played', async () => {
    open(tabHolding(oneMoveGame));

    const [card] = await chessDashboard.cards();

    expect(card).toHaveTextContent('White against Black');
    expect(card).toHaveTextContent('Black to move');
    expect(card).toHaveTextContent('1 move played.');
  });

  test('should list the game played last first', async () => {
    open(tabHolding(oneMoveGame, twoMoveGame));

    expect(await chessDashboard.diagrams()).toEqual(['The board after 2 moves', 'The board after 1 move']);
  });

  test('should list a finished game after the games still going, with nobody to move', async () => {
    open(tabHolding({...oneMoveGame, id: 'over', lastPlayed: 3, ending: {type: 'drawn'}}, twoMoveGame));

    const [, finished] = await chessDashboard.cards();

    expect(finished).toHaveTextContent('1 move played.');
    expect(finished).not.toHaveTextContent('to move');
  });

  test('should say how a finished game ended', async () => {
    open(tabHolding({...oneMoveGame, ending: {type: 'resigned', side: 'black'}}));

    const [finished] = await chessDashboard.cards();

    expect(finished).toHaveTextContent('Black resigned. White wins.');
  });

  test('should describe the link back to a game by whose move it is and how many were played', async () => {
    open(tabHolding(oneMoveGame));

    expect(await chessDashboard.linkOfFirst()).toHaveAccessibleDescription('Black to move 1 move played.');
  });

  test('should describe the link to a finished game by how it ended and how many moves were played', async () => {
    open(tabHolding({...oneMoveGame, ending: {type: 'resigned', side: 'black'}}));

    expect(await chessDashboard.linkOfFirst())
      .toHaveAccessibleDescription('Black resigned. White wins. 1 move played.');
  });

  test('should name the kept games as a part of the page a screen reader can go to', async () => {
    open(tabHolding(oneMoveGame));

    expect(await chessDashboard.part('Boards')).toContainElement((await chessDashboard.cards())[0]);
  });

  test('should tag a game played at this screen as local', async () => {
    open(tabHolding(oneMoveGame));

    expect(await chessDashboard.tagsOfFirst()).toEqual(['local', 'no clock']);
  });

  test('should open a finished game to look at, with no piece to pick up', async () => {
    open(tabHolding({...oneMoveGame, ending: {type: 'resigned', side: 'black'}}));

    await chessDashboard.replaysFirst();
    await chessBoard.press('e4');

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should bring the players back to a game as it stood', async () => {
    open(tabHolding(oneMoveGame));

    await chessDashboard.continuesFirst();

    expect(await chessBoard.squareNames()).toContain('e4, white pawn');
    expect(await movesCard.turnSaid()).toBe('Black to move');
  });

  test('should say a game is not kept here when its link comes from elsewhere', async () => {
    open(tabHolding(), `${Paths.games}?games-board=elsewhere`);

    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();
  });

  test('should say a game could not be read when its link leads to one', async () => {
    open(tabWithUnreadable(['torn', '{"moves":']), `${Paths.games}?games-board=torn`);

    expect(await unopenedGameNote.says('That game could not be read.')).toBeVisible();
  });

  test('should count one kept game it cannot read', async () => {
    open(tabWithUnreadable(['torn', '{"moves":']));

    expect(await keptBoards.says('One kept game could not be read, so it is not listed.')).toBeVisible();
  });

  test('should not say that no games are kept when it cannot read the one there is', async () => {
    open(tabWithUnreadable(['torn', '{"moves":']));

    await chessDashboard.boardsHeading();
    expect(await anonymousBoards.saysIfAny('None yet.')).toBeNull();
  });

  test('should count the kept games it cannot read', async () => {
    open(tabWithUnreadable(['torn', '{"moves":'], ['odd', '{}']));

    expect(await keptBoards.says('2 kept games could not be read, so they are not listed.')).toBeVisible();
  });
});
