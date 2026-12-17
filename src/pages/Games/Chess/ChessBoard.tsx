import {FC, KeyboardEvent} from 'react';
import {maybe, nothing} from '@ryandur/sand';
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

const focusOn = (board: HTMLFieldSetElement, square: Square): void => {
  maybe(board.elements[squares.inOrder.indexOf(square)])
    .map(button => button instanceof HTMLButtonElement && button.focus());
};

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
      focusOn(event.currentTarget, to);
    });
  };
  return <fieldset className="chess-board wood-framed rounded-corners borderless" onKeyDown={stepped}>
    <legend className="off-screen">The board</legend>
    {squares.inOrder.map(square => {
      const shade = squares.shadeOf(square);
      const standing = position.pieceOn(placed, square);
      return <button type="button" key={square}
        className={classes.of('chess-square borderless wood-focus-ringed', shade === 'light' ? 'light-wood' : 'dark-wood')}
        tabIndex={square === place ? 0 : -1} aria-label={`${square}, ${standing.map(pieces.named).orElse('empty')}`}
        onFocus={() => placeMoved(square)} onClick={event => {
          placeMoved(square);
          event.currentTarget.focus();
        }}>
        {standing.map(piece =>
          <span key="piece" className={classes.of('chess-piece chess-type', piece.side === 'white' ? 'white-piece' : 'black-piece')}
            aria-hidden="true">
            {pieces.glyphOf(piece.kind)}
          </span>).orNull()}
      </button>;
    })}
  </fieldset>;
};
