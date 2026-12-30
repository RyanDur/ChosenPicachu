import {createContext} from 'react';
import {Square} from '@components/chess';
import {FocusPlace} from '../../keyboardFocus';
import {ItemFocus} from './keyedFocus';

type MovesFocusControls = {
  readonly on: (at: number) => ItemFocus;
  readonly sends: (at: number) => void;
  readonly cameIn: () => void;
};

type BoardFocusControls = {
  readonly on: (square: Square) => ItemFocus;
  readonly stepped: (from: Square, to: Square) => void;
  readonly sends: (square: Square) => void;
  readonly cameIn: () => void;
};

type GameFocus = {
  readonly focusInMoves: MovesFocusControls;
  readonly focusOnBoard: BoardFocusControls;
  readonly region: FocusPlace;
  readonly chatHeading: FocusPlace;
};

export const GameFocusContext = createContext<GameFocus>({
  focusInMoves: {
    on: () => ({focusKey: () => 'move', isArriving: () => false}),
    sends: () => undefined, cameIn: () => undefined
  },
  focusOnBoard: {
    on: square => ({focusKey: () => square, isArriving: () => false}),
    stepped: () => undefined, sends: () => undefined, cameIn: () => undefined
  },
  region: {keeps: () => undefined, takesFocus: () => undefined},
  chatHeading: {keeps: () => undefined, takesFocus: () => undefined}
});
