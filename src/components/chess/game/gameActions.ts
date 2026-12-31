import {actions} from '@components/store';
import {Move} from '../move';
import {Promoted} from '../pieces';
import {arbiter, Refusal, ToldEnding} from '../rules';
import {Square} from '../squares';
import {Game, game, GameRecord} from './game';
import {playedMoves} from './playedMoves';

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type Released = {readonly type: 'released'};
type Picked = {readonly type: 'picked'; readonly square: Square};
type MoveMade = {readonly type: 'moveMade'; readonly move: Move};
type LastRankReached = {readonly type: 'lastRankReached'; readonly move: Move};
type TurnedAway = {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal};
type Pressed = {readonly type: 'pressed'; readonly square: Square};
type Became = {readonly type: 'became'; readonly kind: Promoted};
type Ended = {readonly type: 'ended'; readonly ending: ToldEnding};
type PlayedElsewhere = {readonly type: 'playedElsewhere'; readonly record: GameRecord};
type PlayedOn = {readonly type: 'playedOn'; readonly record: GameRecord};
type SentBack = {readonly type: 'sentBack'; readonly moves: readonly Move[]; readonly because: string};
type Explained = {readonly type: 'explained'; readonly because: string};
type StandingTold = {readonly type: 'standingTold'};
type Slid = {readonly type: 'slid'};

export type PressOutcome = PlaceMoved | Released | Picked | MoveMade | LastRankReached | TurnedAway;

export type GameAction =
  PlaceMoved | Pressed | Became | Released | Ended | PlayedElsewhere | PlayedOn | SentBack | Explained | StandingTold
  | Slid;

const happened = actions.creatorsOf<GameAction | PressOutcome>();

const ended = happened('ended');

const resigned = (played: Game): Ended => ended({ending: {type: 'resigned', side: game.turn(played)}});
const ranOutOfTime = (played: Game): Ended =>
  ended({ending: arbiter.ranOutOfTime(playedMoves.standing(played.moves))});
const drawAgreed = (): Ended => ended({ending: {type: 'drawn'}});
const drawClaimed = (): Ended => ended({ending: {type: 'drawClaimed'}});

export const gameActions = {
  placeMoved: happened('placeMoved'),
  released: happened('released'),
  picked: happened('picked'),
  moveMade: happened('moveMade'),
  lastRankReached: happened('lastRankReached'),
  turnedAway: happened('turnedAway'),
  pressed: happened('pressed'),
  became: happened('became'),
  playedElsewhere: happened('playedElsewhere'),
  playedOn: happened('playedOn'),
  sentBack: happened('sentBack'),
  explained: happened('explained'),
  standingTold: happened('standingTold'),
  slid: happened('slid'),
  ended, resigned, ranOutOfTime, drawAgreed, drawClaimed
};
