import {maybe, Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {pieces, Side} from './pieces';
import {Move, OnASquare, Placement, placement} from './placement';

export type Game = {readonly place: Square; readonly moves: readonly Move[]; readonly picked?: Square};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type Pressed = {readonly type: 'pressed'; readonly square: Square};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = {readonly type: 'put'; readonly move: Move};
type LetGo = {readonly type: 'letGo'};
type StartedAgain = {readonly type: 'startedAgain'};

export type GameAction = PlaceMoved | Pressed | LetGo | StartedAgain;

type Change = Exclude<GameAction, Pressed> | Picked | Put;

const start: Game = {place: 'e2', moves: []};

const placeMoved = (to: Square): PlaceMoved => ({type: 'placeMoved', to});
const pressed = (square: Square): Pressed => ({type: 'pressed', square});
const picked = (square: Square): Picked => ({type: 'picked', square});
const put = (move: Move): Put => ({type: 'put', move});
const letGo = (): LetGo => ({type: 'letGo'});
const startedAgain = (): StartedAgain => ({type: 'startedAgain'});

const changed = (played: Game, change: Change): Game => unions.caseOf(change, 'type', {
  placeMoved: ({to}): Game => ({...played, place: to}),
  picked: ({square}): Game => ({...played, place: square, picked: square}),
  put: ({move}): Game => ({place: move.to, moves: [...played.moves, move]}),
  letGo: (): Game => maybe(played.picked)
    .map((): Game => ({place: played.place, moves: played.moves}))
    .orElse(played),
  startedAgain: (): Game => start
});

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const underWay = (played: Game): boolean => played.moves.length > 0;

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const pressedHolding = (placed: Placement, from: Square, square: Square): Change => {
  if (square === from) return letGo();
  return sameSide(placed, from, square) ? picked(square) : put({from, to: square});
};

const whatAPressDoes = (played: Game, square: Square): Change => {
  const placed = placementOf(played);
  return maybe(played.picked).either(
    from => pressedHolding(placed, from, square),
    () => sideOn(placed, square).map(side => side === turn(played)).orElse(false) ? picked(square) : placeMoved(square)
  );
};

const reduce = (played: Game, action: GameAction): Game => changed(played, unions.caseOf(action, 'type', {
  placeMoved: (moved): Change => moved,
  pressed: ({square}): Change => whatAPressDoes(played, square),
  letGo: (escaped): Change => escaped,
  startedAgain: (again): Change => again
}));

const on = (played: Game, square: Square): OnASquare => {
  const onTheSquare = placement.on(placementOf(played), square);
  return {
    named: () => played.picked === square ? `${onTheSquare.named()}, picked up` : onTheSquare.named(),
    whenOccupied: onTheSquare.whenOccupied
  };
};

const lastMove = (played: Game): Maybe<Move> => maybe(played.moves[played.moves.length - 1]);

const toMove = (played: Game): string => `${pieces.sideNamed(turn(played))} to move`;

const takingSaid = (played: Game, {to}: Move): string =>
  placement.pieceOn(placementAfter(played.moves.slice(0, -1)), to)
    .map(({kind}) => `, taking a ${kind}`)
    .orElse('');

const moveSaid = (played: Game, {from, to}: Move): Maybe<string> => placement.pieceOn(placementOf(played), to)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${from} to ${to}${takingSaid(played, {from, to})}`);

const heard = (played: Game): string => lastMove(played)
  .mBind(move => moveSaid(played, move))
  .map(said => `${said}. ${toMove(played)}`)
  .orElse(toMove(played));

export const game = {
  start, reduce, placement: placementOf, on, pressed, lastMove, underWay, turn, toMove, heard,
  placeMoved, letGo, startedAgain
};
