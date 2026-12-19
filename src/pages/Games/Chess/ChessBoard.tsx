import {FC, KeyboardEvent} from 'react';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {classes, modifiers} from '@components';
import {game, Offer, pieces, Shade, Side, Square, squares, Step} from './model';
import {useChessGame} from './Context';
import {pieceSlide} from './pieceSlide';
import './ChessBoard.css';

const steps: Readonly<Partial<Record<string, Step>>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const shadeLook: Readonly<Record<Shade, string>> = {light: 'light-wood', dark: 'dark-wood'};

const sideLook: Readonly<Record<Side, string>> = {white: 'white-piece', black: 'black-piece'};

const offerLook: Readonly<Record<Offer, string>> = {
  canMove: 'open-to-move move-dotted',
  canTake: 'open-to-take take-ringed',
  none: ''
};

const buttonOn = (board: HTMLFieldSetElement, square: Square): Maybe<HTMLButtonElement> =>
  maybe(board.elements[squares.inOrder.indexOf(square)])
    .mBind(control => maybe(control instanceof HTMLButtonElement ? control : undefined));

export const ChessBoard: FC = () => {
  const {played, dispatch} = useChessGame();
  const {place} = played;
  const board = game.boardOf(played);
  const ended = game.hasEnded(played);
  const placeMoved = (to: Square): void => dispatch(game.placeMoved(to));
  const keyPressed = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    if (event.key === 'Escape') dispatch(game.letGo());
    (modifiers.leftToTheBrowser(event) ? nothing() : maybe(steps[event.key])).map(step => {
      event.preventDefault();
      const to = squares.stepped(place, step);
      placeMoved(to);
      buttonOn(event.currentTarget, to).map(button => button.focus());
    });
  };
  return <fieldset className="chess-board wood-framed rounded-corners borderless" onKeyDown={keyPressed}
    aria-describedby="chess-board-keys">
    <legend className="off-screen">The board</legend>
    <p className="off-screen" id="chess-board-keys">
      {ended
        ? 'Arrow keys move between squares.'
        : 'Arrow keys move between squares, Enter picks up a piece or puts it down, Escape lets go of it.'}
    </p>
    {squares.inOrder.map(square => {
      const onTheSquare = board.on(square);
      const slide = pieceSlide(played, square);
      return <button type="button" key={square}
        className={classes.of('chess-square borderless wood-focus-ringed', shadeLook[squares.shadeOf(square)],
          square === played.picked ? 'picked-ringed' : '', offerLook[onTheSquare.offer()],
          onTheSquare.isInCheck() ? 'king-in-check check-ringed' : '')}
        tabIndex={square === place ? 0 : -1} aria-label={onTheSquare.named()} aria-disabled={ended}
        onFocus={() => placeMoved(square)} onClick={event => {
          dispatch(game.pressed(square));
          event.currentTarget.focus();
        }}>
        {onTheSquare.whenOccupied(piece =>
          // CSS starts an animation when an element arrives
          <span key={piece.side}
            className={classes.of('chess-piece chess-type', sideLook[piece.side], slide.className())}
            style={slide.startingPlace()} aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
