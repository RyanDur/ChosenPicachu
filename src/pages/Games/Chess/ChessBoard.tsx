import {FC, KeyboardEvent} from 'react';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {classes} from '@components';
import {modifiers} from '@components/modifiers';
import {game, pieces, position, Square, squares, Step} from './model';
import {useChessGame} from './Context';
import './ChessBoard.css';

const steps: Readonly<Partial<Record<string, Step>>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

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
      const shade = squares.shadeOf(square);
      const onTheSquare = position.on(placed, square);
      return <button type="button" key={square}
        className={classes.of('chess-square borderless wood-focus-ringed', shade === 'light' ? 'light-wood' : 'dark-wood')}
        tabIndex={square === place ? 0 : -1} aria-label={onTheSquare.named()}
        onFocus={() => placeMoved(square)} onClick={event => {
          placeMoved(square);
          event.currentTarget.focus();
        }}>
        {onTheSquare.whenOccupied(piece =>
          <span className={classes.of('chess-piece chess-type', piece.side === 'white' ? 'white-piece' : 'black-piece')}
            aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>)}
      </button>;
    })}
  </fieldset>;
};
