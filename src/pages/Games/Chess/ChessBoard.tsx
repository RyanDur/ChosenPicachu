import {FC, KeyboardEvent} from 'react';
import {maybe, nothing} from '@ryandur/sand';
import {modifiers} from '@components/modifiers';
import {game, Shade, Square, squares, Step} from './model';
import {useChessGame} from './Context';
import './ChessBoard.css';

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

export const ChessBoard: FC = () => {
  const {played: {place}, dispatch} = useChessGame();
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
    {squares.inOrder.map(square =>
      <button type="button" key={square} className={`chess-square borderless wood-focus-ringed ${shadeLooks[squares.shadeOf(square)]}`}
        tabIndex={square === place ? 0 : -1} aria-label={`${square}, empty`}
        onFocus={() => placeMoved(square)} onClick={event => {
          placeMoved(square);
          event.currentTarget.focus();
        }}/>)}
  </fieldset>;
};
