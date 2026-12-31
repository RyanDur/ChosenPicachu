import {FC} from 'react';
import {waitFor} from '@testing-library/react';
import {Link, Route, useLocation, useNavigate} from 'react-router';
import {Paths} from '@navigation';
import {GalleryPaths} from '@pages/Gallery';
import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {site} from '@pages/__test_support/site';
import {ChessClub} from '../Chess/ChessClub';
import {stillnessMilliseconds} from '../Chess/stillnessMilliseconds';
import {secondTab} from '../Chess/__test_support/secondTab';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {chessReplay} from '../Chess/ChessGame/MovesCard/__test_support/chessReplay';
import {playMilliseconds} from '../Chess/ChessGame/MovesCard/__test_support/playMilliseconds';
import {stepPauseWaitMilliseconds} from '../Chess/ChessGame/MovesCard/__test_support/stepPauseWaitMilliseconds';
import {unopenedGameNote} from '../Chess/boards/KeptBoards/__test_support/unopenedGameNote';

const beforeFirstMoveMilliseconds = 300;

const gallery = `${Paths.artGallery}${GalleryPaths.home}`;

type LaterPage = {readonly loaded: Promise<{element: string}>; readonly loads: () => void};

const laterPage = (): LaterPage => {
  let loads = (): void => undefined;
  const loaded = new Promise<{element: string}>(resolve => {
    loads = () => resolve({element: 'the gallery'});
  });
  return {loaded, loads: () => loads()};
};

const ReplacedInPlace: FC = () => {
  const {search} = useLocation();
  const navigate = useNavigate();
  return <button type="button" onClick={() => void navigate({search}, {replace: true})}>replace the address</button>;
};

const firstMoveLinkRoute = <Route path={Paths.games} element={<>
  <ChessClub/>
  <Link to="?games-board=aFinishedGame&games-move=1">after the first move</Link>
</>}/>;

const boardLinkRoute = <Route path={Paths.games} element={<>
  <ChessClub/>
  <Link to={{search: '?games-board=aFinishedGame', hash: '#chess-game'}}>to the board</Link>
</>}/>;

const secondMoveLinkRoute = <Route path={Paths.games} element={<>
  <ChessClub/>
  <Link to={{search: '?games-board=aFinishedGame&games-move=2', hash: '#chess-game'}}>to the board</Link>
</>}/>;

describe('going back through a finished game', () => {
  test('should wait until the game is over', async () => {
    chessReplay.opensUnfinished();

    await chessBoard.pressInTurn('f1', 'c4');

    expect(await chessBoard.nameOf('c4')).toBe('c4, white bishop');
    expect(chessReplay.controlsIfAny()).toBeNull();
  });

  test('should open at the last move', async () => {
    chessReplay.opensFinished();

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
  });

  test('should show the board as it stood one move back', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessBoard.nameOf('b8')).toBe('b8, black knight');
  });

  test('should count the move shown', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should say who made the move shown', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.says('White, move 2')).toBeVisible();
  });

  test('should say the move shown in words with its notation', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.says('Knight to King’s Bishop three (Nf3)')).toBeVisible();
  });

  test('should still say how the game ended', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessGame.said('White resigned. Black wins.')).toBeVisible();
  });

  test('should show the pieces unmoved at the start, and say so', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.says('Before the first move')).toBeVisible();
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should dim the arrows back at the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.arrow('Back one move')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should go nowhere from a dimmed arrow', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Forward one move');

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
  });

  test('should keep the focus on an arrow that has just dimmed', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.arrow('To the start of the game')).toHaveFocus();
  });

  test('should go to a move pressed in the list', async () => {
    chessReplay.opensFinished();

    await moveList.press('Go to move 2, pawn to e5, e5');

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
  });

  test('should mark the move shown in the list', async () => {
    chessReplay.opensFinished();

    await moveList.press('Go to move 2, pawn to e5, e5');

    expect(await chessReplay.marked()).toEqual(['e5']);
  });

  test('should be heard as the move gone to', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessGame.heard()).toBe('Move 3 of 4, knight to f3');
  });

  test('should be heard as the starting position at the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessGame.heard()).toBe('The starting position');
  });

  test('should be heard turning away a piece pressed on the way', async () => {
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await chessBoard.press('b8');

    expect(await chessGame.heard()).toBe('Black knight, b8. The game is over, so no piece can move.');
  });

  test('should tell the move shown on its slider', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.slider()).toHaveAttribute('aria-valuetext', 'Move 3 of 4, knight to f3');
  });
});

describe('the address of a move', () => {
  test('should open the game at that move', async () => {
    chessReplay.opensFinished('&games-move=1');

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(await chessBoard.nameOf('e7')).toBe('e7, black pawn');
  });

  test('should open the starting position at 0', async () => {
    chessReplay.opensFinished('&games-move=0');

    expect(await chessReplay.heading()).toBe('Moves 0 of 4');
  });

  test('should open the last move for one the game does not have', async () => {
    chessReplay.opensFinished('&games-move=99');

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
  });

  test('should open the last move for a word', async () => {
    chessReplay.opensFinished('&games-move=first');

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
  });

  test('should not take effect when an unfinished game ends', async () => {
    chessReplay.opensUnfinished('&games-move=1');

    await gameMenu.choose('White resigns');

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
  });

  test('should be the move shown once the steps are still', async () => {
    const {passes} = chessReplay.opensFinished();

    await chessReplay.presses('Back one move');
    await chessReplay.presses('Back one move');

    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=2');
  });

  test('should wait for the last of several steps to be still', async () => {
    const {passes} = chessReplay.opensFinished();

    await chessReplay.presses('Back one move');
    await chessReplay.presses('Back one move');
    await chessReplay.presses('Forward one move');
    await chessReplay.presses('Back one move');
    await chessReplay.presses('Forward one move');

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame');
    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=3');
  });

  test('should name no move at the last one', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=3');

    await chessReplay.presses('Forward one move');

    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame');
  });

  test('should leave the next page alone when the players leave before the steps are still', async () => {
    const {passes} = chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await gameMenu.follow('Back to the dashboard');
    await chessDashboard.part('Play');
    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('');
  });

  test('should not bring the players back from a page that is still loading', async () => {
    const later = laterPage();
    const {holdsStepsStillDuringPressOf} = chessReplay.opensFinishedAmong('',
      <Route key="games" path={Paths.games} element={<ChessClub/>}/>,
      <Route key="gallery" path={gallery} lazy={() => later.loaded}/>
    );
    await chessReplay.presses('Back one move');
    holdsStepsStillDuringPressOf('Gallery');

    await site.followRail('Gallery');
    later.loads();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(gallery));
  });

  test('should not bring the players back from an address they have already gone to', async () => {
    const {holdsStepsStillDuringPressOf} = chessReplay.opensFinished();
    await chessReplay.presses('Back one move');
    holdsStepsStillDuringPressOf('Back to the dashboard');

    await gameMenu.follow('Back to the dashboard');

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(chessReplay.address()).toBe('');
  });

  test('should still be written when the address is replaced in place as the steps become still', async () => {
    const {passes, waitStarts, holdsStepsStillDuringPressOf} = chessReplay.opensFinishedAmong('',
      <Route path={Paths.games} element={<><ChessClub/><ReplacedInPlace/></>}/>);
    await chessReplay.presses('Back one move');
    holdsStepsStillDuringPressOf('replace the address');

    await chessReplay.replacesAddressInPlace();
    await waitStarts(stillnessMilliseconds);

    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=3');
  });

  test('should leave the move shown when a player presses Games before the steps are still', async () => {
    chessReplay.opensFinished('#chess-game');
    await chessReplay.presses('Back one move');

    await site.followRail('Games');

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should be written where Games leads when the steps are still', async () => {
    const {passes} = chessReplay.opensFinished('#chess-game');
    await chessReplay.presses('Back one move');

    await site.followRail('Games');

    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=3');
  });

  test('should go to the move a link asks for', async () => {
    chessReplay.opensFinishedAmong('', firstMoveLinkRoute);
    await chessReplay.presses('Back one move');

    await chessReplay.followsLinkToFirstMove();

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
  });

  test('should go back to the move an earlier address asks for', async () => {
    chessReplay.opensFinishedAmong('&games-move=2', firstMoveLinkRoute);
    await chessReplay.heading();
    await chessReplay.followsLinkToFirstMove();

    await appAddress.back();

    await waitFor(async () => expect(await chessReplay.heading()).toBe('Moves 2 of 4'));
  });

  test('should be the move shown when the players go Back to it straight after a step', async () => {
    const {passes} = chessReplay.opensFinishedAmong('&games-move=2', secondMoveLinkRoute);
    await chessReplay.heading();
    await chessReplay.followsLinkToBoard();
    await chessReplay.presses('Back one move');

    await appAddress.back();
    await passes(stepPauseWaitMilliseconds);

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=2');
  });

  test('should be the move shown when the players go Forward to it straight after a step', async () => {
    const {passes} = chessReplay.opensFinishedAmong('&games-move=2', secondMoveLinkRoute);
    await chessReplay.heading();
    await chessReplay.followsLinkToBoard();
    await appAddress.back();
    await chessReplay.presses('Back one move');

    await appAddress.forward();
    await passes(stepPauseWaitMilliseconds);

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=2');
  });

  test('should show the last move again when the players go Back to one that names none', async () => {
    const {passes} = chessReplay.opensFinishedAmong('', boardLinkRoute);
    await chessReplay.heading();
    await chessReplay.followsLinkToBoard();
    await chessReplay.presses('Back one move');

    await appAddress.back();
    await passes(stepPauseWaitMilliseconds);

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
    expect(chessReplay.address()).toBe('?games-board=aFinishedGame');
  });

  test('should show the last move again when the players go Forward to one that names none', async () => {
    const {passes} = chessReplay.opensFinishedAmong('', boardLinkRoute);
    await chessReplay.heading();
    await chessReplay.followsLinkToBoard();
    await appAddress.back();
    await chessReplay.presses('Back one move');

    await appAddress.forward();
    await passes(stepPauseWaitMilliseconds);

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
    expect(chessReplay.address()).toBe('?games-board=aFinishedGame');
  });

  test('should stay behind when the players play again', async () => {
    chessReplay.opensFinished('&games-move=1');

    await chessBoard.found();
    await gameMenu.follow('Play again');

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=new&games-clock=none'));
  });
});

describe('playing a finished game through', () => {
  test('should be offered from the move shown', async () => {
    chessReplay.opensFinished('&games-move=2');

    expect(await chessReplay.playThrough('Play it through from here')).toBeVisible();
  });

  test('should be offered from the start at the last move', async () => {
    chessReplay.opensFinished();

    expect(await chessReplay.playThrough('Play it through from the start')).toBeVisible();
  });

  test('should wait until the game is over', async () => {
    chessReplay.opensUnfinished();

    await chessBoard.pressInTurn('f1', 'c4');

    expect(await chessBoard.nameOf('c4')).toBe('c4, white bishop');
    expect(await chessReplay.playThroughIfAny()).toBeNull();
  });

  test('should not be offered for a game that ended before any move', async () => {
    chessReplay.opensEndedBeforeAnyMove();

    expect(await chessGame.said('The players agreed a draw.')).toBeVisible();
    expect(await chessReplay.playThroughIfAny()).toBeNull();
  });

  test('should offer to stop while the moves play', async () => {
    chessReplay.opensFinished('&games-move=2');

    await chessReplay.pressesPlayThrough('Play it through from here');

    expect(await chessReplay.playThrough('Stop')).toHaveFocus();
  });

  test('should show the next move after half a second', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');

    await passes(playMilliseconds.untilFirstMove);

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
  });

  test('should show one move after another', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should have stopped at the move shown once the player reloads', async () => {
    const {reloads, passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();
    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toContain('games-move=2');

    reloads();
    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
    expect(await chessReplay.playThrough('Play it through from here')).toBeVisible();
  });

  test('should go to the starting position first when it plays from the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.pressesPlayThrough('Play it through from the start');

    expect(await chessReplay.heading()).toBe('Moves 0 of 4');
  });

  test('should still offer to stop as the last move shows', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=3');
    await chessReplay.pressesPlayThrough('Play it through from here');

    await passes(playMilliseconds.untilFirstMove);

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
    expect(await chessReplay.playThrough('Stop')).toBeVisible();
  });

  test('should stay at the last move when a player stops it there', async () => {
    const {firstMovePlays} = chessReplay.opensFinished('&games-move=3');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();

    await chessReplay.pressesPlayThrough('Stop');

    expect(await chessReplay.heading()).toBe('Moves 4 of 4');
    expect(await chessReplay.playThrough('Play it through from the start')).toHaveFocus();
  });

  test('should offer to play from the start again once it is over', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=3');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.playThrough('Play it through from the start')).toHaveFocus();
  });

  test('should stay at the move shown when a player stops it', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();
    await chessReplay.pressesPlayThrough('Stop');

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 2 of 4');
  });

  test('should bring the focus to the last move with End once the moves have played on past the one focused', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=2');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await moveList.tabInto();
    await firstMovePlays();
    await passes(playMilliseconds.betweenMoves);

    await moveList.key('End');

    expect(await moveList.named('Go to move 4, knight to c6, Nc6')).toHaveFocus();
  });

  test('should stop when a player presses an arrow', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=2');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await chessReplay.presses('Back one move');

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
  });

  test('should dim no arrow while the moves play, since each one stops them', async () => {
    chessReplay.opensFinished('&games-move=0');

    await chessReplay.pressesPlayThrough('Play it through from here');

    expect(await chessReplay.arrow('Back one move')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should stop when a player presses an arrow that goes nowhere', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=0');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await chessReplay.presses('Back one move');

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 0 of 4');
  });

  test('should stop when a player presses a move in the list', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=2');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await moveList.press('Go to move 1, pawn to e4, e4');

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
  });

  test('should stop when another tab plays the game on and ends it again', async () => {
    const browser = freshBrowser();
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=0', browser);
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();
    secondTab.changesGame(browser, game =>
      ({...game, ending: undefined, moves: [...game.moves, {from: 'f1', to: 'c4'}]}));
    secondTab.changesGame(browser, game => ({...game, ending: {type: 'resigned', side: 'black'}}));

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 1 of 5');
    expect(await chessReplay.playThrough('Play it through from here')).toBeVisible();
  });

  test('should say the game is not kept, and leave the address as it was, when another tab removes it', async () => {
    const browser = freshBrowser();
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1', browser);
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();
    await passes(stepPauseWaitMilliseconds);
    const addressAtRemoval = chessReplay.address();

    secondTab.removesGames(browser);
    await passes(playMilliseconds.betweenMoves);

    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();
    expect(chessReplay.address()).toBe(addressAtRemoval);
  });

  test('should play on when a player presses a piece', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=2');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await chessBoard.press('b8');

    await passes(playMilliseconds.untilFirstMove);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should stop at the move a link asks for', async () => {
    const {passes} = chessReplay.opensFinishedAmong('&games-move=2', firstMoveLinkRoute);
    await chessReplay.pressesPlayThrough('Play it through from here');
    await chessReplay.followsLinkToFirstMove();

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
  });

  test('should play on when a player presses Games', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=2#chess-game');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await site.followRail('Games');

    await passes(playMilliseconds.untilFirstMove);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should play on when a player presses Games at the address it leads to', async () => {
    const {passes} = chessReplay.opensFinished('&games-move=2#chess-game');
    await chessReplay.heading();
    await site.followRail('Games');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await site.followRail('Games');

    await passes(playMilliseconds.untilFirstMove);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should play on when a player presses Games just as the next move is due', async () => {
    const {passes, waitStarts, holdsStepsStillDuringPressOf} = chessReplay.opensFinished('&games-move=1#chess-game');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await passes(beforeFirstMoveMilliseconds);
    holdsStepsStillDuringPressOf('Games');
    await site.followRail('Games');

    await waitStarts(playMilliseconds.betweenMoves);
    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should stop when the players leave for a page that is still loading', async () => {
    const later = laterPage();
    const {passes} = chessReplay.opensFinishedAmong('&games-move=1',
      <Route key="games" path={Paths.games} element={<ChessClub/>}/>,
      <Route key="gallery" path={gallery} lazy={() => later.loaded}/>
    );
    await chessReplay.pressesPlayThrough('Play it through from here');
    await site.followRail('Gallery');

    await passes(playMilliseconds.betweenMoves);

    expect(await chessReplay.heading()).toBe('Moves 1 of 4');
  });

  test('should leave the dashboard’s address alone when the players leave', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();
    await gameMenu.follow('Back to the dashboard');

    await passes(playMilliseconds.betweenMoves);

    expect(chessReplay.address()).toBe('');
  });

  test('should put the move shown in the address', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');

    await firstMovePlays();

    await passes(stepPauseWaitMilliseconds);

    expect(chessReplay.address()).toBe('?games-board=aFinishedGame&games-move=2');
  });

  test('should say nothing of the moves as they play', async () => {
    const {firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');

    await firstMovePlays();

    expect(await chessGame.heard()).toBe('');
  });

  test('should say the last move once it is over', async () => {
    const {passes, firstMovePlays} = chessReplay.opensFinished('&games-move=3');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();

    await passes(playMilliseconds.betweenMoves);

    expect(await chessGame.heard()).toBe('Move 4 of 4, knight to c6');
  });

  test('should say the move shown when a player stops it', async () => {
    const {firstMovePlays} = chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await firstMovePlays();

    await chessReplay.pressesPlayThrough('Stop');

    expect(await chessGame.heard()).toBe('Move 2 of 4, pawn to e5');
  });

  test('should say the move shown when a piece was pressed on the way', async () => {
    chessReplay.opensFinished('&games-move=1');
    await chessReplay.pressesPlayThrough('Play it through from here');
    await chessBoard.press('b8');

    await chessReplay.pressesPlayThrough('Stop');

    expect(await chessGame.heard()).toBe('Move 1 of 4, pawn to e4');
  });

  test('should say only the move gone to when another step stops it', async () => {
    chessReplay.opensFinished('&games-move=2');
    await chessReplay.pressesPlayThrough('Play it through from here');

    await chessReplay.presses('Back one move');

    expect(await chessGame.heard()).toBe('Move 1 of 4, pawn to e4');
  });
});
