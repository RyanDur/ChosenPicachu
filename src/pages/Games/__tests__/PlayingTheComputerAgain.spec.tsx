import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/address';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {movesCardFold} from '../Chess/__test_support/movesCardFold';
import {newGame} from '../Chess/newGame/__test_support/newGame';
import {gameStepper} from '../Chess/ChessGame/GameStepper/__test_support/gameStepper';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const finished: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 6}, side: 'black', id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}], ending: {type: 'resigned', side: 'black'}
};

const boardOf = (id: string): string => `${Paths.games}?games-board=${id}#chess-game`;

const opensTheBoardOf = async (game: KeptGame) => {
  const streams = lichessGame.streamsAt(environment.lichessDomain);
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAfter(Paths.games, boardOf(game.id), browser);
  await chessBoard.gameFound();
  return {browser, streams};
};

describe('playing the computer again', () => {
  test('should ask Lichess for the same level and color', async () => {
    const asked = newGame.lichessStarts('aNewGame');
    await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    await waitFor(() => expect(asked).toEqual([{level: '6', color: 'black'}]));
  });

  test('should open the new game', async () => {
    newGame.lichessStarts('aNewGame');
    await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    await waitFor(() => expect(signIn.address()).toBe(boardOf('aNewGame')));
    expect(chessBoard.saidIfAny('You resigned. The computer wins.')).toBeNull();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should show the computer’s move in the new game as Lichess sends it', async () => {
    newGame.lichessStarts('aNewGame');
    const {streams} = await opensTheBoardOf(finished);
    const finishedOne = await streams.live();
    await chessBoard.chooseFromTheMenu('Play again');
    await signIn.reaches(boardOf('aNewGame'));
    await waitFor(async () => expect(await streams.live()).not.toBe(finishedOne));

    (await streams.live()).sends(lichessGame.full('e2e4', {side: 'black'}));

    await waitFor(async () => expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn'));
  });

  test('should keep the new game beside the finished one', async () => {
    newGame.lichessStarts('aNewGame');
    const {browser} = await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    await waitFor(() => expect(keptGames.readFrom(browser.tab()).map(({games}) => games.map(({id}) => id)).orElse([]))
      .toEqual(expect.arrayContaining(['Xe0KZgVJ', 'aNewGame'])));
  });

  test('should leave the finished game one step back', async () => {
    newGame.lichessStarts('aNewGame');
    await opensTheBoardOf(finished);
    await chessBoard.chooseFromTheMenu('Play again');
    await signIn.reaches(boardOf('aNewGame'));

    await appAddress.back();

    await signIn.reaches(boardOf('Xe0KZgVJ'));
    expect(await chessBoard.resultSaid('You resigned. The computer wins.')).toBeVisible();
  });

  test('should not be offered while the game is on', async () => {
    await opensTheBoardOf({...finished, ending: undefined});

    expect(await chessBoard.menuOffers()).not.toContain('Play again');
  });

  test('should say why, and leave the result in place, when Lichess does not start one', async () => {
    newGame.lichessAnswers(429);
    await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    expect(await chessBoard.resultSaid('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(await chessBoard.resultSaid('You resigned. The computer wins.')).toBeVisible();
  });

  test('should be heard when Lichess does not start one', async () => {
    newGame.lichessIsOutOfReach();
    await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    await waitFor(async () => expect(await chessBoard.heard())
      .toBe('Lichess did not answer, so no game opened here. Try again in a minute.'));
  });

  test('should be heard once when Lichess does not start one, though the details are hidden and shown since', async () => {
    const busy = 'Lichess is busy. Try again in a minute.';
    newGame.lichessAnswers(429);
    await opensTheBoardOf(finished);
    await chessBoard.chooseFromTheMenu('Play again');
    await waitFor(async () => expect(await chessBoard.heard()).toBe(busy));
    await gameStepper.presses('Back one move');
    await waitFor(async () => expect(await chessBoard.heard()).not.toBe(busy));
    const heardSince = await chessBoard.heard();

    await movesCardFold.hides();
    await movesCardFold.shows();

    expect(await chessBoard.heard()).toBe(heardSince);
  });

  test('should say Lichess is being asked until it answers', async () => {
    newGame.lichessHoldsItsAnswer();
    await opensTheBoardOf(finished);

    await chessBoard.chooseFromTheMenu('Play again');

    expect(await chessBoard.resultSaid('Asking Lichess for a game.')).toBeVisible();
    await waitFor(async () => expect(await chessBoard.heard()).toBe('Asking Lichess for a game.'));
  });

  test('should not be offered to a player who is signed out', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), {...finished, owner: undefined});
    signIn.gamesAt(boardOf(finished.id), signIn.asItIs, browser);
    await chessBoard.gameFound();

    expect(await chessBoard.menuOffers()).toEqual(['Back to the dashboard']);
  });

  test('should ask Lichess once, however often the player chooses it', async () => {
    const {asked, starts} = newGame.lichessHoldsItsAnswer();
    await opensTheBoardOf(finished);
    await chessBoard.chooseFromTheMenu('Play again');

    await chessBoard.chooseFromTheMenu('Play again');

    starts('aNewGame');
    await waitFor(() => expect(signIn.address()).toBe(boardOf('aNewGame')));
    expect(asked).toHaveLength(1);
  });
});
