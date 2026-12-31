import {maybe, Maybe, nothing} from '@ryandur/sand';
import {Ending, ToldEnding} from '../endings';
import {Position} from '../fen';
import {Move} from '../move';
import {Side} from '../pieces';
import {arbiter, Refusal} from '../rules';
import {Square} from '../squares';
import {playedMoves} from './playedMoves';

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
  const place = playedMoves.last(moves).map(({to}) => to).orElse(start.place);
  return {...start, place, moves, ending, judge};
};

const isSameMove = (one: Move, other: Move): boolean =>
  one.from === other.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const turn = (played: Game): Side => playedMoves.turn(played.moves);

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending)
    .or(() => played.judge === 'server' ? nothing() : arbiter.endingOf(playedMoves.standing(played.moves)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const hasMove = (played: Game): boolean => arbiter.hasMove(playedMoves.standing(played.moves));

const still = (played: Game): StillBoard => ({
  position: {placed: playedMoves.placement(played.moves), turn: turn(played), movesPlayed: played.moves.length},
  ended: endingOf(played)
});

export const game = {start, comeBackTo, areSameMoves, turn, hasEnded, hasMove, still};
