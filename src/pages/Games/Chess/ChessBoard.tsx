import {FC, KeyboardEvent} from 'react';
import {not, nothing} from '@ryandur/sand';
import {classes, modifiers} from '@components';
import {game, Offer, pieces, Square, squares} from './model';
import {useChessGame} from './Context';
import {arrowSteps} from './arrowSteps';
import {boardButtons} from './boardButtons';
import {gameSetUp} from './gameSetUp';
import {pieceLook} from './pieceLook';
import {pieceSlide} from './pieceSlide';
import {promotionId} from './promotionId';
import {squareWood} from './squareWood';
import {turnedBoard} from './turnedBoard';
import './ChessBoard.css';

const offerLook: Readonly<Record<Offer, string>> = {
  canMove: 'open-to-move move-dotted',
  canTake: 'open-to-take take-ringed',
  none: ''
};

export const ChessBoard: FC = () => {
  const {kind, played, reading, dispatch} = useChessGame();
  const {place} = played;
  const playedHere = gameSetUp.isPlayedHere(kind);
  const mayMove = gameSetUp.mayMove(kind, reading);
  const turned = gameSetUp.sideAtTheBottom(kind).map(turnedBoard.withAtTheBottom).orElse('');
  const placeMoved = (to: Square): void => dispatch(game.placeMoved(to));
  const keyPressed = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    if (event.key === 'Escape') dispatch(game.letGo());
    (modifiers.leftToTheBrowser(event) ? nothing() : arrowSteps.on(event.currentTarget, event.key)).map(step => {
      event.preventDefault();
      const to = squares.stepped(place, step);
      placeMoved(to);
      boardButtons.on(event.currentTarget, to).map(button => button.focus());
    });
  };
  return <fieldset className={classes.of('chess-board wood-framed rounded-corners borderless', turned)}
    onKeyDown={keyPressed}
    aria-describedby="chess-board-keys">
    <legend className="off-screen">The board</legend>
    <p className="off-screen" id="chess-board-keys">
      {mayMove
        ? 'Arrow keys move between squares, Enter picks up a piece or puts it down, Escape lets go of it.'
        : 'Arrow keys move between squares.'}
    </p>
    {squares.inOrder.map(square => {
      const onTheSquare = reading.on(square);
      const asksWhatItBecomes = playedHere && onTheSquare.promotes();
      const slide = pieceSlide(onTheSquare.cameFrom(), square);
      return <button type="button" key={square}
        className={classes.of('chess-square borderless wood-focus-ringed', squareWood.on(square),
          square === played.picked ? 'picked-ringed' : '', offerLook[onTheSquare.offer()],
          onTheSquare.isInCheck() ? 'king-in-check check-ringed' : '')}
        tabIndex={square === place ? 0 : -1} aria-label={onTheSquare.named()} aria-disabled={not(mayMove)}
        commandfor={asksWhatItBecomes ? promotionId : undefined}
        command={asksWhatItBecomes ? 'show-modal' : undefined}
        onFocus={() => placeMoved(square)} onClick={event => {
          dispatch(playedHere || mayMove ? game.pressed(square) : game.placeMoved(square));
          event.currentTarget.focus();
        }}>
        {onTheSquare.whenOccupied(piece =>
          // CSS starts an animation when an element arrives
          <span key={piece.side} className={classes.of(pieceLook.of(piece.side), slide.className())}
            style={slide.startingPlace()} aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
