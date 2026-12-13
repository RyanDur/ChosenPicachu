import {unions} from '@components/unions';
import {Square} from './squares';
import {Position, position} from './position';

export type Game = {readonly place: Square};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};

export type GameAction = PlaceMoved;

const start: Game = {place: 'e2'};

const reduce = (played: Game, action: GameAction): Game => unions.caseOf(action, 'type', {
  placeMoved: ({to}): Game => ({...played, place: to})
});

export const game = {
  start,
  reduce,
  position: (_played: Game): Position => position.starting,
  placeMoved: (to: Square): PlaceMoved => ({type: 'placeMoved', to})
};
