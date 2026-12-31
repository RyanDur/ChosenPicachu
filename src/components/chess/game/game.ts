import {Maybe} from '@ryandur/sand';
import {Position} from '../fen';
import {Move} from '../move';
import {Side} from '../pieces';
import {arbiter, Ending, GameState, gameState, OutsideRuling, Refusal} from '../rules';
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

export type Game = OutsideRuling & {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly movedHere?: Move;
  readonly picked?: Square;
  readonly promoting?: Move;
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

const state = (played: Game): GameState => arbiter.stateOf(playedMoves.standing(played.moves), played);

const hasEnded = (played: Game): boolean => state(played).type === 'ended';

const hasMove = (played: Game): boolean => arbiter.hasMove(playedMoves.standing(played.moves));

const still = (played: Game): StillBoard => ({
  position: {placed: playedMoves.board(played.moves), turn: turn(played), movesPlayed: played.moves.length},
  ended: gameState.endingIn(state(played))
});

export const game = {start, comeBackTo, areSameMoves, turn, state, hasEnded, hasMove, still};
