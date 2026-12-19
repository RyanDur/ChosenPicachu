import {FC, KeyboardEvent} from 'react';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {classes, modifiers} from '@components';
import {game, pieces, position, Shade, Side, Square, squares, Step} from './model';
import {useChessGame} from './Context';
import './ChessBoard.css';

const steps: Readonly<Partial<Record<string, Step>>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const shadeLook: Readonly<Record<Shade, string>> = {light: 'light-wood', dark: 'dark-wood'};

const sideLook: Readonly<Record<Side, string>> = {white: 'white-piece', black: 'black-piece'};

const buttonOn = (board: HTMLFieldSetElement, square: Square): Maybe<HTMLButtonElement> =>
  maybe(board.elements[squares.inOrder.indexOf(square)])
    .mBind(control => maybe(control instanceof HTMLButtonElement ? control : undefined));

export const ChessBoard: FC = () => {
  const {played, dispatch} = useChessGame();
  const {place} = played;
  const placed = game.position(played);
  const placeMoved = (to: Square): void => dispatch(game.placeMoved(to));
  const stepped = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    (modifiers.leftToTheBrowser(event) ? nothing() : maybe(steps[event.key])).map(step => {
      event.preventDefault();
      const to = squares.stepped(place, step);
      placeMoved(to);
      buttonOn(event.currentTarget, to).map(button => button.focus());
    });
  };
  return <fieldset className="chess-board wood-framed rounded-corners borderless" onKeyDown={stepped}>
    <legend className="off-screen">The board</legend>
    {squares.inOrder.map(square => {
      const onTheSquare = position.on(placed, square);
      return <button type="button" key={square}
        className={classes.of('chess-square borderless wood-focus-ringed', shadeLook[squares.shadeOf(square)])}
        tabIndex={square === place ? 0 : -1} aria-label={onTheSquare.named()}
        onFocus={() => placeMoved(square)} onClick={event => {
          placeMoved(square);
          event.currentTarget.focus();
        }}>
        {onTheSquare.whenOccupied(piece =>
          <span className={classes.of('chess-piece chess-type', sideLook[piece.side])}
            aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
