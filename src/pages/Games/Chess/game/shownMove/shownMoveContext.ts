import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';
import {ReplayPoint} from '@components/chess/game';

type MoveJump = (move: number) => void;

type ShownMove = {
  readonly at: number;
  readonly replayPoint?: ReplayPoint;
  readonly whenJustReplayed: (said: string) => Maybe<string>;
  readonly goTo: MoveJump;
  readonly slideTo: MoveJump;
  readonly playing: boolean;
  readonly playOrStop: () => void;
  readonly pieceSlid: () => void;
};

export const ShownMoveContext = createContext<ShownMove>({
  at: 0, whenJustReplayed: () => nothing(), goTo: () => undefined, slideTo: () => undefined,
  playing: false, playOrStop: () => undefined, pieceSlid: () => undefined
});
