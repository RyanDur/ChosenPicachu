import {unions} from '@components/unions';
import {Square} from './squares';

export type Game = {readonly cursor: Square};

type CursorMoved = {readonly type: 'cursorMoved'; readonly to: Square};

export type GameAction = CursorMoved;

const start: Game = {cursor: 'e2'};

const reduce = (played: Game, action: GameAction): Game => unions.caseOf(action, 'type', {
  cursorMoved: ({to}): Game => ({...played, cursor: to})
});

export const game = {
  start,
  reduce,
  cursorMoved: (to: Square): CursorMoved => ({type: 'cursorMoved', to})
};
