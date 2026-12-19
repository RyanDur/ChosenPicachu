import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {pieces, Side} from './pieces';
import {Move, OnASquare, Placement, placement} from './placement';
import {check} from './check';
import {arbiter, GameStanding, Refusal, Standing} from './arbiter';

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};

type SaidByThePlayers = Resigned | Drawn;

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};

type Stalemated = {readonly type: 'stalemated'};

type Ending = SaidByThePlayers | Checkmated | Stalemated;

type Happening =
  | {readonly type: 'started'}
  | {readonly type: 'pickedUp'; readonly square: Square}
  | {readonly type: 'letGo'; readonly square: Square}
  | {readonly type: 'moved'}
  | {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal}
  | {readonly type: 'reasonCleared'}
  | {readonly type: 'ended'};

export type Offer = 'canMove' | 'canTake' | 'none';

type OnTheBoard = OnASquare & {offer: () => Offer; isInCheck: () => boolean};

export type Reading = {
  readonly hasEnded: () => boolean;
  readonly underWay: () => boolean;
  readonly isToMove: (side: Side) => boolean;
  readonly said: () => string;
  readonly heard: () => string;
  readonly on: (square: Square) => OnTheBoard;
};

export type Game = {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly picked?: Square;
  readonly ending?: SaidByThePlayers;
  readonly lastHappening: Happening;
};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type Pressed = {readonly type: 'pressed'; readonly square: Square};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = {readonly type: 'put'; readonly move: Move};
type LetGo = {readonly type: 'letGo'};
type TurnedAway = {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal};
type Ended = {readonly type: 'ended'; readonly ending: SaidByThePlayers};
type StartedAgain = {readonly type: 'startedAgain'};

export type GameAction = PlaceMoved | Pressed | LetGo | Ended | StartedAgain;

type Change = Exclude<GameAction, Pressed> | Picked | Put | TurnedAway;

const start: Game = {place: 'e2', moves: [], lastHappening: {type: 'started'}};

const placeMoved = (to: Square): PlaceMoved => ({type: 'placeMoved', to});
const pressed = (square: Square): Pressed => ({type: 'pressed', square});
const picked = (square: Square): Picked => ({type: 'picked', square});
const put = (move: Move): Put => ({type: 'put', move});
const letGo = (): LetGo => ({type: 'letGo'});
const turnedAway = (square: Square, refusal: Refusal): TurnedAway => ({type: 'turnedAway', square, refusal});
const startedAgain = (): StartedAgain => ({type: 'startedAgain'});

const withNoReason = (played: Game): Game => unions.someCaseOf(played.lastHappening, 'type', {
  turnedAway: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}})
}).orElse(played);

const changed = (played: Game, change: Change): Game => unions.caseOf(change, 'type', {
  placeMoved: ({to}): Game => ({...played, place: to}),
  picked: ({square}): Game => ({...played, place: square, picked: square, lastHappening: {type: 'pickedUp', square}}),
  put: ({move}): Game => ({place: move.to, moves: [...played.moves, move], lastHappening: {type: 'moved'}}),
  letGo: (): Game => maybe(played.picked)
    .map((square): Game => ({...played, picked: undefined, lastHappening: {type: 'letGo', square}}))
    .orElse(withNoReason(played)),
  turnedAway: ({square, refusal}): Game =>
    ({...played, place: square, lastHappening: {type: 'turnedAway', square, refusal}}),
  ended: ({ending}): Game => ({...played, picked: undefined, ending, lastHappening: {type: 'ended'}}),
  startedAgain: (): Game => start
});

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const standingOf = (played: Game): Standing => ({placed: placementOf(played), turn: turn(played)});

const reachedOnTheBoard = (standing: Standing): Maybe<Ending> => {
  const {placed, turn: side} = standing;
  if (arbiter.hasAMove(standing)) return nothing();
  return some<Ending>(check.isOn(placed, side) ? {type: 'checkmated', side} : {type: 'stalemated'});
};

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending).or(() => reachedOnTheBoard(standingOf(played)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const resigned = (played: Game): Ended => ({type: 'ended', ending: {type: 'resigned', side: turn(played)}});
const drawAgreed = (): Ended => ({type: 'ended', ending: {type: 'drawn'}});

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const gameStandingOf = (played: Game): GameStanding => ({...standingOf(played), over: hasEnded(played)});

const pressedHolding = (standing: GameStanding, from: Square, square: Square): Change => {
  if (square === from) return letGo();
  if (sameSide(standing.placed, from, square)) return picked(square);
  return arbiter.judge(standing, {from, to: square})
    .either((move): Change => put(move), refusal => turnedAway(square, refusal));
};

const pressedEmptyHanded = (standing: GameStanding, square: Square): Change =>
  arbiter.pickUp(standing, square).either(
    (allowed): Change => sideOn(standing.placed, allowed)
      .map((): Change => picked(allowed))
      .orElse(placeMoved(allowed)),
    refusal => turnedAway(square, refusal)
  );

const whatAPressDoes = (played: Game, square: Square): Change => {
  const standing = gameStandingOf(played);
  return maybe(played.picked).either(
    from => pressedHolding(standing, from, square),
    () => pressedEmptyHanded(standing, square)
  );
};

const reduce = (played: Game, action: GameAction): Game => changed(played, unions.caseOf(action, 'type', {
  placeMoved: (moved): Change => moved,
  pressed: ({square}): Change => whatAPressDoes(played, square),
  letGo: (escaped): Change => escaped,
  ended: (ended): Change => ended,
  startedAgain: (again): Change => again
}));

const offerSaid: Readonly<Record<Offer, string>> = {
  canMove: ', your piece can move here',
  canTake: ', your piece can take here',
  none: ''
};

const offerFor = (standing: GameStanding, move: Move): Offer => {
  if (not(arbiter.offers(standing, move))) return 'none';
  return standing.placed.has(move.to) ? 'canTake' : 'canMove';
};

const lastMove = (played: Game): Maybe<Move> => maybe(played.moves[played.moves.length - 1]);

const endingSaid = (ending: Ending): string => unions.caseOf(ending, 'type', {
  resigned: ({side}): string =>
    `${pieces.sideNamed(side)} resigned. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  drawn: (): string => 'The players agreed a draw.',
  checkmated: ({side}): string => `Checkmate. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  stalemated: (): string => 'Stalemate. The game is a draw.'
});

const takingSaid = (played: Game, {to}: Move): string =>
  placement.pieceOn(placementAfter(played.moves.slice(0, -1)), to)
    .map(({kind}) => `, taking a ${kind}`)
    .orElse('');

const moveSaid = (played: Game, {from, to}: Move): Maybe<string> => placement.pieceOn(placementOf(played), to)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${from} to ${to}${takingSaid(played, {from, to})}`);

const pieceSaid = (played: Game, square: Square): string => placement.pieceOn(placementOf(played), square)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${square}`)
  .orElse(square);

const moveHeard = (played: Game, said: string): string => lastMove(played)
  .mBind(move => moveSaid(played, move))
  .map(theMove => `${theMove}. ${said}`)
  .orElse(said);

const heardOf = (played: Game, said: string): string => unions.caseOf(played.lastHappening, 'type', {
  started: (): string => said,
  pickedUp: ({square}): string => `${pieceSaid(played, square)}, picked up`,
  letGo: ({square}): string => `${pieceSaid(played, square)}, let go`,
  moved: (): string => moveHeard(played, said),
  turnedAway: ({square, refusal}): string => `${pieceSaid(played, square)}. ${arbiter.reasonFor(refusal)}`,
  reasonCleared: (): string => '',
  ended: (): string => said
});

const reason = ({lastHappening}: Game): string => unions.someCaseOf(lastHappening, 'type', {
  turnedAway: ({refusal}): string => arbiter.reasonFor(refusal)
}).orElse('');

const read = (played: Game): Reading => {
  const {placed, turn: side} = standingOf(played);
  const ending = endingOf(played);
  const over = ending.map(() => true).orElse(false);
  const standing: GameStanding = {placed, turn: side, over};
  const attackedKing = check.kingUnderAttack(placed, side);
  const checkSaid = attackedKing.map(() => 'Check. ').orElse('');
  const said = ending.map(endingSaid).orElse(`${checkSaid}${pieces.sideNamed(side)} to move`);
  return {
    hasEnded: () => over,
    underWay: () => has(played.moves) && not(over),
    isToMove: asked => not(over) && asked === side,
    said: () => said,
    heard: () => heardOf(played, said),
    on: square => {
      const onTheSquare = placement.on(placed, square);
      const offer = maybe(played.picked).map(from => offerFor(standing, {from, to: square})).orElse('none');
      const isInCheck = attackedKing.map(king => king === square).orElse(false);
      return {
        named: () => [
          onTheSquare.named(),
          played.picked === square ? ', picked up' : '',
          isInCheck ? ', in check' : '',
          offerSaid[offer]
        ].join(''),
        whenOccupied: onTheSquare.whenOccupied,
        offer: () => offer,
        isInCheck: () => isInCheck
      };
    }
  };
};

export const game = {
  start, reduce, placement: placementOf, read, pressed, lastMove, turn, reason,
  placeMoved, letGo, resigned, drawAgreed, startedAgain
};
