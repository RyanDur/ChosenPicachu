import {FC, KeyboardEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {Shade, Square, squares, Step} from './model';
import './ChessBoard.css';

type ChessBoardProps = {
  cursor: Square;
  onCursorMoved: (to: Square) => void;
};

const steps: Readonly<Partial<Record<string, Step>>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const shadeLooks: Readonly<Record<Shade, string>> = {light: 'light-wood', dark: 'dark-wood'};

const focusOn = (board: HTMLFieldSetElement, square: Square): void => {
  maybe(board.elements[squares.inOrder.indexOf(square)])
    .map(button => button instanceof HTMLButtonElement && button.focus());
};

export const ChessBoard: FC<ChessBoardProps> = ({cursor, onCursorMoved}) => {
  const stepped = (event: KeyboardEvent<HTMLFieldSetElement>): void => {
    maybe(steps[event.key]).map(step => {
      event.preventDefault();
      const to = squares.stepped(cursor, step);
      onCursorMoved(to);
      focusOn(event.currentTarget, to);
    });
  };
  return <fieldset className="chess-board wood-framed rounded-corners borderless" onKeyDown={stepped}>
    <legend className="off-screen">The board</legend>
    {squares.inOrder.map(square =>
      <button type="button" key={square} className={`chess-square borderless wood-focus-ringed ${shadeLooks[squares.shadeOf(square)]}`}
        tabIndex={square === cursor ? 0 : -1} aria-label={`${square}, empty`}
        onClick={() => onCursorMoved(square)}/>)}
  </fieldset>;
};
