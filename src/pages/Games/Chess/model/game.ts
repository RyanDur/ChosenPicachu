import {maybe, Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {pieces, Side} from './pieces';
import {Move, OnASquare, Position, position} from './position';

export type Game = {readonly place: Square; readonly moves: readonly Move[]; readonly picked?: Square};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = {readonly type: 'put'; readonly move: Move};
type LetGo = {readonly type: 'letGo'};

export type GameAction = PlaceMoved | Picked | Put | LetGo;

const start: Game = {place: 'e2', moves: []};

const placeMoved = (to: Square): PlaceMoved => ({type: 'placeMoved', to});
const picked = (square: Square): Picked => ({type: 'picked', square});
const put = (move: Move): Put => ({type: 'put', move});
const letGo = (): LetGo => ({type: 'letGo'});

const reduce = (played: Game, action: GameAction): Game => unions.caseOf(action, 'type', {
  placeMoved: ({to}): Game => ({...played, place: to}),
  picked: ({square}): Game => ({...played, place: square, picked: square}),
  put: ({move}): Game => ({place: move.to, moves: [...played.moves, move]}),
  letGo: (): Game => ({place: played.place, moves: played.moves})
});

const positionOf = (played: Game): Position => played.moves.reduce(position.moved, position.starting);

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const sideOn = (placed: Position, square: Square): Maybe<Side> =>
  position.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Position, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const pressedHolding = (placed: Position, from: Square, square: Square): GameAction => {
  if (square === from) return letGo();
  if (sameSide(placed, from, square)) return picked(square);
  return sideOn(placed, square).either(() => placeMoved(square), () => put({from, to: square}));
};

const pressed = (played: Game, square: Square): GameAction => {
  const placed = positionOf(played);
  return maybe(played.picked).either(
    from => pressedHolding(placed, from, square),
    () => sideOn(placed, square).map(side => side === turn(played)).orElse(false) ? picked(square) : placeMoved(square)
  );
};

const on = (played: Game, square: Square): OnASquare => {
  const onTheSquare = position.on(positionOf(played), square);
  return {
    named: () => played.picked === square ? `${onTheSquare.named()}, picked up` : onTheSquare.named(),
    whenOccupied: onTheSquare.whenOccupied
  };
};

const lastMove = (played: Game): Maybe<Move> => maybe(played.moves[played.moves.length - 1]);

const toMove = (played: Game): string => `${pieces.sideNamed(turn(played))} to move`;

const moveSaid = (played: Game, {from, to}: Move): Maybe<string> => position.pieceOn(positionOf(played), to)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${from} to ${to}`);

const heard = (played: Game): string => lastMove(played)
  .mBind(move => moveSaid(played, move))
  .map(said => `${said}. ${toMove(played)}`)
  .orElse('');

export const game = {
  start, reduce, position: positionOf, on, pressed, lastMove, turn, toMove, heard, placeMoved, letGo
};
