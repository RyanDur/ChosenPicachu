import {FC, KeyboardEvent} from 'react';
import {not, nothing} from '@ryandur/sand';
import {classes} from '@components';
import {modifierKeys} from '@components/modifierKeys';
import {Square, squares} from '@components/chess';
import {gameChange, Offer} from '@components/chess/game';
import {pieces, Side} from '@components/chess/pieces';
import {useFollowedGame} from '../../game/followedGame';
import {useGameReading} from '../../game/gameReading';
import {useOpenGame} from '../../game/openGame';
import {useShownMove} from '../../game/shownMove';
import {useGameFocus} from '../../game/gameFocus';
import {arrowSteps} from './arrowSteps';
import {gameKind} from '../../gameKind';
import {pieceLook, squareLook} from '../../boardLook';
import {pieceSlide} from './pieceSlide';
import {promotionId} from '../promotionId';
import './ChessBoard.css';

const offerLook: Readonly<Record<Offer, string>> = {
  canMove: 'open-to-move move-dotted',
  canTake: 'open-to-take take-ringed',
  none: ''
};

const turnedLook: Readonly<Record<Side, string>> = {white: 'white-at-the-bottom', black: 'black-at-the-bottom'};

export const ChessBoard: FC = () => {
  const {kind, played, hasHeardFromLichess, dispatch} = useOpenGame();
  const {isFollowedInAnotherTab} = useFollowedGame();
  const {pieceSlid} = useShownMove();
  const reading = useGameReading();
  const {focusOnBoard} = useGameFocus();
  const {place} = played;
  const playedHere = gameKind.isPlayedHere(kind);
  const mayMove = gameKind.mayMove(kind, reading, hasHeardFromLichess || isFollowedInAnotherTab);
  const takesPress = playedHere || mayMove;
  const placeMoved = (to: Square): void => dispatch(gameChange.placeMoved({to}));
  const keyPressed = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    if (event.key === 'Escape') dispatch(gameChange.released());
    (modifierKeys.isBrowserShortcut(event) ? nothing() : arrowSteps.on(event.currentTarget, event.key)).map(step => {
      event.preventDefault();
      const to = squares.stepped(place, step);
      placeMoved(to);
      focusOnBoard.stepped(place, to);
    });
  };
  return <fieldset onKeyDown={keyPressed} onFocus={focusOnBoard.cameIn} aria-describedby="chess-board-keys"
    className={classes.of('chess-board wood-framed rounded-corners borderless',
      gameKind.playersSide(kind).map(side => turnedLook[side]).orElse(undefined))}>
    <legend className="off-screen">The board</legend>
    <p className="off-screen" id="chess-board-keys">
      {mayMove
        ? 'Arrow keys move between squares, Enter picks up a piece or puts it down, Escape lets go of it.'
        : 'Arrow keys move between squares.'}
    </p>
    {squares.inOrder.map(square => {
      const squareReading = reading.on(square);
      const asksForPromotion = takesPress && squareReading.promotes();
      const slide = pieceSlide(squareReading.cameFrom(), square);
      const focus = focusOnBoard.on(square);
      return <button type="button" key={focus.focusKey()} autoFocus={focus.isArriving()}
        className={classes.of('chess-square borderless wood-focus-ringed', squareLook.on(square),
          square === played.picked ? 'picked-ringed' : '', offerLook[squareReading.offer()],
          squareReading.isInCheck() ? 'king-in-check check-ringed' : '')}
        tabIndex={square === place ? 0 : -1} aria-label={squareReading.named()} aria-disabled={not(mayMove)}
        commandfor={asksForPromotion ? promotionId : undefined}
        command={asksForPromotion ? 'show-modal' : undefined}
        onFocus={() => placeMoved(square)} onClick={event => {
          dispatch(takesPress ? gameChange.pressed({square}) : gameChange.placeMoved({to: square}));
          event.currentTarget.focus();
        }}>
        {squareReading.whenOccupied(piece =>
          // CSS starts an animation when an element arrives
          <span key={piece.side} className={classes.of(pieceLook.of(piece.side), slide.className())}
            style={slide.startingPlace()} onAnimationEnd={pieceSlid} aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
