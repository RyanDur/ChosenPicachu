import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {Ending, ToldEnding} from '../endings';
import {Position} from '../fen';
import {Move} from '../move';
import {Placement, Side} from '../pieces';
import {arbiter, placement, positions, Refusal, Standing} from '../rules';
import {Square} from '../squares';

type Happening =
  | {readonly type: 'started'}
  | {readonly type: 'pickedUp'; readonly square: Square}
  | {readonly type: 'released'; readonly square: Square}
  | {readonly type: 'moved'}
  | {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal}
  | {readonly type: 'sentBack'; readonly because: string}
  | {readonly type: 'explained'; readonly because: string}
  | {readonly type: 'reasonCleared'}
  | {readonly type: 'standingTold'}
  | {readonly type: 'ended'};

export type Game = {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly movedHere?: Move;
  readonly picked?: Square;
  readonly promoting?: Move;
  readonly ending?: ToldEnding;
  readonly judge?: 'server';
  readonly lastHappening: Happening;
};

export type StillBoard = {readonly position: Position; readonly ended: Maybe<Ending>};

export type GameRecord = Pick<Game, 'moves' | 'ending'>;

type JudgedRecord = GameRecord & Pick<Game, 'judge'>;

const start: Game = {place: 'e2', moves: [], lastHappening: {type: 'started'}};

const comeBackTo = ({moves, ending, judge}: JudgedRecord): Game => {
  const place = maybe(moves[moves.length - 1]).map(({to}) => to).orElse(start.place);
  return {...start, place, moves, ending, judge};
};

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const isSameMove = (one: Move, other: Move): boolean =>
  one.from === other.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const standing = (played: Game): Standing =>
  ({placed: placementOf(played), moves: played.moves, turn: turn(played)});

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending)
    .or(() => played.judge === 'server' ? nothing() : arbiter.endingOf(standing(played)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const canClaimDraw = (played: Game): boolean => not(hasEnded(played)) && positions.timesSeen(played.moves) >= 3;

const hasMove = (played: Game): boolean => arbiter.hasMove(standing(played));

const still = (played: Game): StillBoard => ({
  position: {placed: placementOf(played), turn: turn(played), movesPlayed: played.moves.length},
  ended: endingOf(played)
});

const lastMove = (played: Game): Maybe<Move> => maybe(played.moves[played.moves.length - 1]);

const placementBeforeLastMove = (played: Game): Placement => placementAfter(played.moves.slice(0, -1));

export const game = {
  start, comeBackTo, areSameMoves, placement: placementOf, lastMove, placementBeforeLastMove,
  standing, turn, ending: endingOf, hasEnded, hasMove, canClaimDraw, still
};
