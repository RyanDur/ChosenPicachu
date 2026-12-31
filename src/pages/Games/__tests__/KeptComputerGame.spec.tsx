import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/appAddress';
import {lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {chessNote} from '../Chess/ChessGame/ChessNote/__test_support/chessNote';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {removalQuestion} from '../Chess/boards/KeptBoards/RemovalQuestion/__test_support/removalQuestion';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {boardStanding} from '../Chess/boards/KeptBoards/__test_support/boardStanding';

const asWhite: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white', id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]
};

const matedWithNoEndingKept: KeptGame = {...asWhite, moves: [
  {from: 'f2', to: 'f3'}, {from: 'e7', to: 'e5'}, {from: 'g2', to: 'g4'}, {from: 'd8', to: 'h4'}
]};

const knightsOutAndBack: KeptGame['moves'] = [
  {from: 'g1', to: 'f3'}, {from: 'g8', to: 'f6'}, {from: 'f3', to: 'g1'}, {from: 'f6', to: 'g8'}
];

const samePositionFiveTimes: KeptGame = {...asWhite, moves: Array.from({length: 4}, () => knightsOutAndBack).flat()};

const samePositionFiveTimesOnLichess = Array.from({length: 4}, () => 'g1f3 g8f6 f3g1 f6g8').join(' ');

const stalematedWithNoEndingKept: KeptGame = {...asWhite, moves: [
  {from: 'e2', to: 'e3'}, {from: 'a7', to: 'a5'}, {from: 'd1', to: 'h5'}, {from: 'a8', to: 'a6'},
  {from: 'h5', to: 'a5'}, {from: 'h7', to: 'h5'}, {from: 'h2', to: 'h4'}, {from: 'a6', to: 'h6'},
  {from: 'a5', to: 'c7'}, {from: 'f7', to: 'f6'}, {from: 'c7', to: 'd7'}, {from: 'e8', to: 'f7'},
  {from: 'd7', to: 'b7'}, {from: 'd8', to: 'd3'}, {from: 'b7', to: 'b8'}, {from: 'd3', to: 'h7'},
  {from: 'b8', to: 'c8'}, {from: 'f7', to: 'g6'}, {from: 'c8', to: 'e6'}
]};

const opensWith = (game: KeptGame, at: string, ...others: readonly KeptGame[]): void => {
  const browser = signIn.siteBrowser();
  [...others, game].forEach(one => keptGames.writeTo(browser.tab(), one));
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(at, signIn.asItIs, browser);
};

const opensDashboardWith = (game: KeptGame, ...others: readonly KeptGame[]): void =>
  opensWith(game, Paths.games, ...others);

const boardOf = (game: KeptGame): string => `${Paths.games}?games-board=${game.id}#chess-game`;

const opensDashboardAfterBoardOf = (game: KeptGame) => {
  const streams = lichessGame.streamsAt(environment.lichessDomain);
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAfter(boardOf(game), Paths.games, browser);
  return {
    streams,
    otherTab: browser.tab(),
    movesKept: (): readonly number[] =>
      keptGames.readFrom(browser.tab()).map(({games}) => games.map(({moves}) => moves.length)).orElse([])
  };
};

const opensBoardWith = (game: KeptGame) => {
  const streams = lichessGame.streamsAt(environment.lichessDomain);
  opensWith(game, boardOf(game));
  return streams;
};

describe('a kept game against the computer', () => {
  test('should be named for the player and the computer', async () => {
    opensDashboardWith(asWhite);

    await chessDashboard.boardsHeading();
    expect(await chessDashboard.headings()).toContain('You against the computer');
  });

  test('should be tagged with the computer’s level and the color played', async () => {
    opensDashboardWith({...asWhite, opponent: {type: 'computer', level: 6}, side: 'black'});

    expect(await chessDashboard.tagsOfFirst('Your boards')).toEqual(['computer, level 6', 'black', 'no clock']);
  });

  test('should say it is the player’s move', async () => {
    opensDashboardWith(asWhite);

    expect(await boardStanding.saysOnFirst('Your move')).toBeVisible();
  });

  test('should say it is the computer’s move', async () => {
    opensDashboardWith({...asWhite, side: 'black'});

    expect(await boardStanding.saysOnFirst('Computer to move')).toBeVisible();
  });

  test('should say how it ended', async () => {
    opensDashboardWith({...asWhite, ending: {type: 'resigned', side: 'white'}});

    expect(await boardStanding.saysOnFirst('You resigned. The computer wins.')).toBeVisible();
  });

  test('should say who won when its last move gave checkmate and no ending was kept', async () => {
    opensDashboardWith(matedWithNoEndingKept);

    expect(await boardStanding.saysOnFirst('Checkmate. The computer wins.')).toBeVisible();
  });

  test('should be a draw when its last move left no move and no ending was kept', async () => {
    opensDashboardWith(stalematedWithNoEndingKept);

    expect(await boardStanding.saysOnFirst('Stalemate. The game is a draw.')).toBeVisible();
  });

  test('should say whose move it is when only this site’s rules would end it', async () => {
    opensDashboardWith(samePositionFiveTimes);

    expect(await boardStanding.saysOnFirst('Your move')).toBeVisible();
  });

  test('should come after the games still going when it ended in checkmate and no ending was kept', async () => {
    opensDashboardWith({...matedWithNoEndingKept, lastPlayed: 2}, {...asWhite, id: 'aStillOn', lastPlayed: 1});

    const [first, second] = await chessDashboard.cards('Your boards');

    expect(first).toHaveTextContent('Your move');
    expect(second).toHaveTextContent('Checkmate. The computer wins.');
  });

  test('should be removed from this browser only, and say so', async () => {
    opensDashboardWith(asWhite);

    await removalQuestion.asksAbout(0, 'Your boards');

    expect(await removalQuestion.forComputerGame()).toBeVisible();
  });

  test('should be kept again when the player opens it after removing it', async () => {
    const {streams, movesKept} = opensDashboardAfterBoardOf(asWhite);
    await removalQuestion.removesComputerGame();
    await waitFor(() => expect(movesKept()).toEqual([]));

    await appAddress.back();
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

    await waitFor(() => expect(movesKept()).toEqual([2]));
  });

  test('should be kept again when the player opens it after another tab removed it', async () => {
    const {streams, otherTab, movesKept} = opensDashboardAfterBoardOf(asWhite);
    await chessDashboard.cards('Your boards');
    keptGames.removeFrom(otherTab, asWhite.id);
    await waitFor(() => expect(chessDashboard.hasNoBoards()).toBe(true));

    await appAddress.back();
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

    await waitFor(() => expect(movesKept()).toEqual([2]));
  });
});

describe('the board of a game against the computer', () => {
  test('should name the computer, then the player, each with their color', async () => {
    opensBoardWith(asWhite);

    expect(await chessSides.read()).toEqual(['Computer black', 'Ryan_D white to move']);
  });

  test('should say it is the player’s move, and the color they play', async () => {
    opensBoardWith(asWhite);

    expect(await chessGame.said('Your move. You play white.')).toBeVisible();
  });

  test('should say it is the computer’s move', async () => {
    opensBoardWith({...asWhite, side: 'black'});

    expect(await chessGame.said('Computer to move. You play black.')).toBeVisible();
  });

  test('should say the player is in check', async () => {
    opensBoardWith({...asWhite, moves: [
      {from: 'f2', to: 'f3'}, {from: 'e7', to: 'e5'}, {from: 'a2', to: 'a3'}, {from: 'd8', to: 'h4'}
    ]});

    expect(await chessGame.said('Check. Your move. You play white.')).toBeVisible();
  });

  test('should say who won before Lichess answers when it ended in checkmate and no ending was kept', async () => {
    opensBoardWith(matedWithNoEndingKept);

    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();
  });

  test('should go on until Lichess says it is a draw when only this site’s rules would end it', async () => {
    const streams = opensBoardWith(samePositionFiveTimes);
    expect(await chessGame.said('Your move. You play white.')).toBeVisible();

    (await streams.live()).sends(lichessGame.full(samePositionFiveTimesOnLichess, {status: 'draw'}));

    expect(await chessGame.said('The game is a draw.')).toBeVisible();
  });

  test('should let the player move when Lichess says it goes on and only this site’s rules would end it', async () => {
    const sending = lichessGame.movesAt(environment.lichessDomain);
    const streams = opensBoardWith(samePositionFiveTimes);

    (await streams.live()).sends(lichessGame.full(samePositionFiveTimesOnLichess));
    await waitFor(async () => expect(await chessBoard.found()).toHaveAccessibleDescription(/Enter picks up a piece/));
    await chessGame.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should go on when its board ended in checkmate and Lichess sends other moves and says it goes on', async () => {
    const sending = lichessGame.movesAt(environment.lichessDomain);
    const streams = opensBoardWith(matedWithNoEndingKept);
    expect(await chessGame.said('Checkmate. The computer wins.')).toBeVisible();

    (await streams.live()).sends(lichessGame.full(samePositionFiveTimesOnLichess));
    expect(await chessGame.said('Your move. You play white.')).toBeVisible();
    await chessGame.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
  });

  test('should tell a screen reader whose move it is', async () => {
    opensBoardWith(asWhite);

    expect(await chessGame.heard()).toBe('Your move.');
  });

  test('should leave a piece where it is when the player presses it on the computer’s move', async () => {
    const streams = opensBoardWith({...asWhite, side: 'black'});
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5 g1f3 b8c6', {side: 'black'}));
    await waitFor(async () => expect(await chessBoard.nameOf('c6')).toBe('c6, black knight'));

    await chessBoard.press('b1');

    expect(await chessBoard.nameOf('b1')).toBe('b1, white knight');
  });

  test('should offer resigning and the way back to the dashboard from its menu', async () => {
    opensBoardWith(asWhite);

    expect(await gameMenu.offers()).toEqual(['Resign', 'Back to the dashboard']);
  });

  test('should offer no claim of a draw when a position comes up a third time', async () => {
    const streams = opensBoardWith({...asWhite, moves: [...knightsOutAndBack, ...knightsOutAndBack]});

    (await streams.live()).sends(lichessGame.full('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'));

    await waitFor(async () => expect(await chessBoard.found()).toHaveAccessibleDescription(/Enter picks up a piece/));
    expect(chessNote.drawClaimIfAny()).toBeNull();
  });
});
