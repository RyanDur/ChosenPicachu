import {FC, KeyboardEvent} from 'react';
import {not, nothing} from '@ryandur/sand';
import {classes} from '@components';
import {modifiers} from '@components/modifiers';
import {game, Offer, pieces, Square, squares} from '@components/chess';
import {useChessGame} from '../../game';
import {arrowSteps} from './arrowSteps';
import {gameSetUp} from '../../gameSetUp';
import {pieceLook} from '../../pieceLook';
import {pieceSlide} from './pieceSlide';
import {promotionId} from '../promotionId';
import {squareWood} from '../../squareWood';
import './ChessBoard.css';

const offerLook: Readonly<Record<Offer, string>> = {
  canMove: 'open-to-move move-dotted',
  canTake: 'open-to-take take-ringed',
  none: ''
};

export const ChessBoard: FC = () => {
  const {kind, played, reading, hasCaughtUp, pieceSlid, focusOnTheBoard, dispatch} = useChessGame();
  const {place} = played;
  const playedHere = gameSetUp.isPlayedHere(kind);
  const mayMove = gameSetUp.mayMove(kind, reading, hasCaughtUp);
  const takesAPress = playedHere || mayMove;
  const placeMoved = (to: Square): void => dispatch(game.placeMoved({to}));
  const keyPressed = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    if (event.key === 'Escape') dispatch(game.letGo());
    (modifiers.leftToTheBrowser(event) ? nothing() : arrowSteps.on(event.currentTarget, event.key)).map(step => {
      event.preventDefault();
      const to = squares.stepped(place, step);
      placeMoved(to);
      focusOnTheBoard.stepped(place, to);
    });
  };
  return <fieldset onKeyDown={keyPressed} onFocus={focusOnTheBoard.cameIn} aria-describedby="chess-board-keys"
    className={classes.of('chess-board wood-framed rounded-corners borderless', gameSetUp.boardTurned(kind))}>
    <legend className="off-screen">The board</legend>
    <p className="off-screen" id="chess-board-keys">
      {mayMove
        ? 'Arrow keys move between squares, Enter picks up a piece or puts it down, Escape lets go of it.'
        : 'Arrow keys move between squares.'}
    </p>
    {squares.inOrder.map(square => {
      const onTheSquare = reading.on(square);
      const asksWhatItBecomes = takesAPress && onTheSquare.promotes();
      const slide = pieceSlide(onTheSquare.cameFrom(), square);
      const focus = focusOnTheBoard.on(square);
      return <button type="button" key={focus.focusKey()} autoFocus={focus.takesTheFocus()}
        className={classes.of('chess-square borderless wood-focus-ringed', squareWood.on(square),
          square === played.picked ? 'picked-ringed' : '', offerLook[onTheSquare.offer()],
          onTheSquare.isInCheck() ? 'king-in-check check-ringed' : '')}
        tabIndex={square === place ? 0 : -1} aria-label={onTheSquare.named()} aria-disabled={not(mayMove)}
        commandfor={asksWhatItBecomes ? promotionId : undefined}
        command={asksWhatItBecomes ? 'show-modal' : undefined}
        onFocus={() => placeMoved(square)} onClick={event => {
          dispatch(takesAPress ? game.pressed({square}) : game.placeMoved({to: square}));
          event.currentTarget.focus();
        }}>
        {onTheSquare.whenOccupied(piece =>
          // CSS starts an animation when an element arrives
          <span key={piece.side} className={classes.of(pieceLook.of(piece.side), slide.className())}
            style={slide.startingPlace()} onAnimationEnd={pieceSlid} aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
