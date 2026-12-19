import {FC} from 'react';
import {waitFor} from '@testing-library/react';
import {Link, Route, useLocation, useNavigate} from 'react-router';
import {Paths} from '@navigation';
import {GalleryPaths} from '@pages/Gallery';
import {appAddress} from '@__test_support/address';
import {heldClock} from '@__test_support/heldClock';
import {site} from '@pages/__test_support/site';
import {GamesPage} from '../GamesPage';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {chessReplay} from '../Chess/__test_support/chessReplay';

const longerThanAStepSettles = 400;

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

const besideALinkToTheFirstMove = <Route path={Paths.games} element={<>
  <GamesPage/>
  <Link to="?games-board=finished&games-move=1">after the first move</Link>
</>}/>;

const besideALinkToTheBoard = <Route path={Paths.games} element={<>
  <GamesPage/>
  <Link to={{search: '?games-board=finished', hash: '#chess-game'}}>to the board</Link>
</>}/>;

const besideALinkToTheBoardAtTheSecondMove = <Route path={Paths.games} element={<>
  <GamesPage/>
  <Link to={{search: '?games-board=finished&games-move=2', hash: '#chess-game'}}>to the board</Link>
</>}/>;

describe('going back through a finished game', () => {
  afterEach(() => window.localStorage.clear());

  test('should wait until the game is over', async () => {
    chessReplay.opensUnfinished();

    await chessBoard.found();

    expect(chessReplay.controlsIfAny()).toBeNull();
  });

  test('should open at the last move', async () => {
    chessReplay.opensFinished();

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
  });

  test('should show the board as it stood one move back', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessBoard.nameOf('b8')).toBe('b8, black knight');
  });

  test('should count the move shown', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.title()).toBe('Moves 3 of 4');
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

    expect(await chessBoard.resultSaid('White resigned. Black wins.')).toBeVisible();
  });

  test('should say so at the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.says('Before the first move')).toBeVisible();
  });

  test('should dim the arrows back at the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.arrow('Back one move')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should go nowhere from a dimmed arrow', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Forward one move');

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
  });

  test('should keep the focus on an arrow that has just dimmed', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessReplay.arrow('To the start of the game')).toHaveFocus();
  });

  test('should go to a move pressed in the list', async () => {
    chessReplay.opensFinished();

    await chessReplay.pressesMove('Go to move 2, pawn to e5, e5');

    expect(await chessReplay.title()).toBe('Moves 2 of 4');
  });

  test('should mark the move shown in the list', async () => {
    chessReplay.opensFinished();

    await chessReplay.pressesMove('Go to move 2, pawn to e5, e5');

    expect(await chessReplay.marked()).toEqual(['e5']);
  });

  test('should be heard as the move gone to', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessBoard.heard()).toBe('Move 3 of 4, knight to f3');
  });

  test('should be heard as the starting position at the start', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('To the start of the game');

    expect(await chessBoard.heard()).toBe('The starting position');
  });

  test('should be heard turning away a piece pressed on the way', async () => {
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await chessBoard.press('b8');

    expect(await chessBoard.heard()).toBe('Black knight, b8. The game is over, so no piece can move.');
  });

  test('should tell the move shown on its marker', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');

    expect(await chessReplay.marker()).toHaveAttribute('aria-valuetext', 'Move 3 of 4, knight to f3');
  });
});

describe('the address of a move', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  test('should open the game at that move', async () => {
    chessReplay.opensFinished('&games-move=1');

    expect(await chessReplay.title()).toBe('Moves 1 of 4');
  });

  test('should open the starting position at 0', async () => {
    chessReplay.opensFinished('&games-move=0');

    expect(await chessReplay.title()).toBe('Moves 0 of 4');
  });

  test('should open the last move for one the game does not have', async () => {
    chessReplay.opensFinished('&games-move=99');

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
  });

  test('should open the last move for a word', async () => {
    chessReplay.opensFinished('&games-move=first');

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
  });

  test('should not take effect when an unfinished game ends', async () => {
    chessReplay.opensUnfinished('&games-move=1');

    await chessBoard.chooseFromTheMenu('White resigns');

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
  });

  test('should be the move shown once the steps are still', async () => {
    chessReplay.opensFinished();

    await chessReplay.presses('Back one move');
    await chessReplay.presses('Back one move');

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=finished&games-move=2'));
  });

  test('should name no move at the last one', async () => {
    chessReplay.opensFinished('&games-move=3');

    await chessReplay.presses('Forward one move');

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=finished'));
  });

  test('should leave the next page alone when the players leave before the steps are still', async () => {
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await chessBoard.followFromTheMenu('Back to the dashboard');
    await chessDashboard.part('Play');
    await new Promise(settled => setTimeout(settled, longerThanAStepSettles));

    expect(chessReplay.address()).toBe('');
  });

  test('should not bring the players back from a page that is still loading', async () => {
    vi.useFakeTimers({shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout']});
    const later = laterPage();
    chessReplay.opensFinishedAmong('',
      <Route key="games" path={Paths.games} element={<GamesPage/>}/>,
      <Route key="gallery" path={gallery} lazy={() => later.loaded}/>
    );
    await chessReplay.presses('Back one move');
    chessReplay.stepsAreStillDuringThePressOf('Gallery');

    await site.followRail('Gallery');
    later.loads();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(gallery));
  });

  test('should not bring the players back from an address they have already gone to', async () => {
    vi.useFakeTimers({shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout']});
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');
    chessReplay.stepsAreStillDuringThePressOf('Back to the dashboard');

    await chessBoard.followFromTheMenu('Back to the dashboard');

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(chessReplay.address()).toBe('');
  });

  test('should still be written when the address is replaced in place as the steps become still', async () => {
    vi.useFakeTimers({shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout']});
    chessReplay.opensFinishedAmong('',
      <Route path={Paths.games} element={<><GamesPage/><ReplacedInPlace/></>}/>);
    await chessReplay.presses('Back one move');
    chessReplay.stepsAreStillDuringThePressOf('replace the address');

    await chessReplay.replacesTheAddressInPlace();

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=finished&games-move=3'));
  });

  test('should leave the move shown when a player presses Games before the steps are still', async () => {
    chessReplay.opensFinished('#chess-game');
    await chessReplay.presses('Back one move');

    await site.followRail('Games');

    expect(await chessReplay.title()).toBe('Moves 3 of 4');
  });

  test('should be written where Games leads when the steps are still', async () => {
    chessReplay.opensFinished('#chess-game');
    await chessReplay.presses('Back one move');

    await site.followRail('Games');

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=finished&games-move=3'));
  });

  test('should go to the move a link asks for', async () => {
    chessReplay.opensFinishedAmong('', besideALinkToTheFirstMove);
    await chessReplay.presses('Back one move');

    await chessReplay.followsTheLinkToTheFirstMove();

    expect(await chessReplay.title()).toBe('Moves 1 of 4');
  });

  test('should go back to the move an earlier address asks for', async () => {
    chessReplay.opensFinishedAmong('&games-move=2', besideALinkToTheFirstMove);
    await chessReplay.title();
    await chessReplay.followsTheLinkToTheFirstMove();

    await appAddress.back();

    await waitFor(async () => expect(await chessReplay.title()).toBe('Moves 2 of 4'));
  });

  test('should be the move shown when the players go Back to it straight after a step', async () => {
    heldClock.hold();
    chessReplay.opensFinishedAmong('&games-move=2', besideALinkToTheBoardAtTheSecondMove);
    await chessReplay.title();
    await chessReplay.followsTheLinkToTheBoard();
    await chessReplay.presses('Back one move');

    await appAddress.back();
    await heldClock.moves(longerThanAStepSettles);

    expect(await chessReplay.title()).toBe('Moves 2 of 4');
    expect(chessReplay.address()).toBe('?games-board=finished&games-move=2');
  });

  test('should be the move shown when the players go Forward to it straight after a step', async () => {
    heldClock.hold();
    chessReplay.opensFinishedAmong('&games-move=2', besideALinkToTheBoardAtTheSecondMove);
    await chessReplay.title();
    await chessReplay.followsTheLinkToTheBoard();
    await appAddress.back();
    await chessReplay.presses('Back one move');

    await appAddress.forward();
    await heldClock.moves(longerThanAStepSettles);

    expect(await chessReplay.title()).toBe('Moves 2 of 4');
    expect(chessReplay.address()).toBe('?games-board=finished&games-move=2');
  });

  test('should show the last move again when the players go Back to one that names none', async () => {
    heldClock.hold();
    chessReplay.opensFinishedAmong('', besideALinkToTheBoard);
    await chessReplay.title();
    await chessReplay.followsTheLinkToTheBoard();
    await chessReplay.presses('Back one move');

    await appAddress.back();
    await heldClock.moves(longerThanAStepSettles);

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
    expect(chessReplay.address()).toBe('?games-board=finished');
  });

  test('should show the last move again when the players go Forward to one that names none', async () => {
    heldClock.hold();
    chessReplay.opensFinishedAmong('', besideALinkToTheBoard);
    await chessReplay.title();
    await chessReplay.followsTheLinkToTheBoard();
    await appAddress.back();
    await chessReplay.presses('Back one move');

    await appAddress.forward();
    await heldClock.moves(longerThanAStepSettles);

    expect(await chessReplay.title()).toBe('Moves 4 of 4');
    expect(chessReplay.address()).toBe('?games-board=finished');
  });

  test('should stay behind when the players play again', async () => {
    chessReplay.opensFinished('&games-move=1');

    await chessBoard.found();
    await chessBoard.followFromTheMenu('Play again');

    await waitFor(() => expect(chessReplay.address()).toBe('?games-board=new'));
  });
});
