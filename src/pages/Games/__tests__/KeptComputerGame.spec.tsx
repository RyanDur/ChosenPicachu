import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {removalQuestion} from '../Chess/__test_support/removalQuestion';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/kept';

const asWhite: KeptGame = {
  type: 'computer', level: 3, side: 'white', id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]
};

const opensWith = (game: KeptGame, at: string): void => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(at, signIn.asItIs, browser);
};

const opensTheDashboardWith = (game: KeptGame): void => opensWith(game, Paths.games);

const opensTheBoardWith = (game: KeptGame) => {
  const streams = lichessGame.streamsAt(environment.lichessDomain);
  opensWith(game, `${Paths.games}?games-board=${game.id}#chess-game`);
  return streams;
};

describe('a kept game against the computer', () => {
  test('should be named for the player and the computer', async () => {
    opensTheDashboardWith(asWhite);

    await chessDashboard.boardsHeading();
    expect(await chessDashboard.headings()).toContain('You against the computer');
  });

  test('should be tagged with the computer’s level and the color played', async () => {
    opensTheDashboardWith({...asWhite, level: 6, side: 'black'});

    expect(await chessDashboard.tagsOfTheFirst('Your boards')).toEqual(['computer, level 6', 'black']);
  });

  test('should say it is the player’s move', async () => {
    opensTheDashboardWith(asWhite);

    expect(await chessDashboard.says('Your move')).toBeVisible();
  });

  test('should say it is the computer’s move', async () => {
    opensTheDashboardWith({...asWhite, side: 'black'});

    expect(await chessDashboard.says('Computer to move')).toBeVisible();
  });

  test('should say how it ended', async () => {
    opensTheDashboardWith({...asWhite, ending: {type: 'resigned', side: 'white'}});

    expect(await chessDashboard.says('You resigned. The computer wins.')).toBeVisible();
  });

  test('should be removed from this browser only, and say so', async () => {
    opensTheDashboardWith(asWhite);

    await removalQuestion.asksAbout(0, 'Your boards');

    expect(await removalQuestion.shownForAComputerGame()).toBeVisible();
  });
});

describe('the board of a game against the computer', () => {
  test('should name the computer, then the player, each with their color', async () => {
    opensTheBoardWith(asWhite);

    expect(await chessBoard.sidesRead()).toEqual(['Computer black', 'Ryan_D white to move']);
  });

  test('should say it is the player’s move, and the color they play', async () => {
    opensTheBoardWith(asWhite);

    expect(await chessBoard.resultSaid('Your move. You play white.')).toBeVisible();
  });

  test('should say it is the computer’s move', async () => {
    opensTheBoardWith({...asWhite, side: 'black'});

    expect(await chessBoard.resultSaid('Computer to move. You play black.')).toBeVisible();
  });

  test('should say the player is in check', async () => {
    opensTheBoardWith({...asWhite, moves: [
      {from: 'f2', to: 'f3'}, {from: 'e7', to: 'e5'}, {from: 'a2', to: 'a3'}, {from: 'd8', to: 'h4'}
    ]});

    expect(await chessBoard.resultSaid('Check. Your move. You play white.')).toBeVisible();
  });

  test('should tell a screen reader whose move it is', async () => {
    opensTheBoardWith(asWhite);

    expect(await chessBoard.heard()).toBe('Your move.');
  });

  test('should leave a piece where it is when the player presses it on the computer’s move', async () => {
    const streams = opensTheBoardWith({...asWhite, side: 'black'});
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5 g1f3 b8c6', {side: 'black'}));
    await waitFor(async () => expect(await chessBoard.nameOf('c6')).toBe('c6, black knight'));

    await chessBoard.press('b1');

    expect(await chessBoard.nameOf('b1')).toBe('b1, white knight');
  });

  test('should offer resigning and the way back to the dashboard from its menu', async () => {
    opensTheBoardWith(asWhite);

    expect(await chessBoard.menuOffers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer no claim of a draw when a position comes up a third time', async () => {
    opensTheBoardWith({...asWhite, moves: [
      {from: 'g1', to: 'f3'}, {from: 'g8', to: 'f6'}, {from: 'f3', to: 'g1'}, {from: 'f6', to: 'g8'},
      {from: 'g1', to: 'f3'}, {from: 'g8', to: 'f6'}, {from: 'f3', to: 'g1'}, {from: 'f6', to: 'g8'}
    ]});
    await chessBoard.gameFound();

    expect(chessBoard.claimIfAny()).toBeNull();
  });
});
