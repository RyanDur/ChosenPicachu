import {maybe, Maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {Game, ReplayPoint} from '@components/chess';

type Moves = Game['moves'];

type Happening = Game['lastHappening'];

type GameMoment = {readonly moves: Moves; readonly during: Happening};

type Playback = {readonly moves: Moves; readonly millisecondsUntilTheNextMove: number};

type VisitReplayPoint = ReplayPoint & {
  readonly saidByTheSlider: boolean;
  readonly during: Happening;
  readonly playback?: Playback;
};

export type Visit = {readonly key: string; readonly asked?: number; readonly replayPoint?: VisitReplayPoint};

type VisitChange =
  | {readonly type: 'visited'; readonly visit: Visit}
  | {readonly type: 'readdressed'; readonly key: string; readonly asked?: number}
  | GameMoment & {readonly type: 'wentTo'; readonly upTo: number; readonly saidByTheSlider: boolean}
  | GameMoment & {readonly type: 'started' | 'playedOn' | 'stopped'}
  | {readonly type: 'slid'};

const millisecondsUntilTheFirstMove = 500;

const millisecondsBetweenMoves = 700;

const moveShown = ({replayPoint}: Visit, moves: Moves): number =>
  maybe(replayPoint).map(({upTo}) => upTo).orElse(moves.length);

const millisecondsUntilTheNextMove = ({replayPoint}: Visit, moves: Moves): Maybe<number> =>
  maybe(replayPoint).mBind(({playback}) => maybe(playback))
    .mBind(playback => maybe(playback.moves === moves ? playback.millisecondsUntilTheNextMove : undefined));

const stoppedAt = (visit: Visit, upTo: number, during: Happening): Visit => ({...visit, replayPoint: {
  upTo,
  steppedForward: maybe(visit.replayPoint).map(({steppedForward}) => steppedForward).orElse(false),
  saidByTheSlider: false,
  during
}});

const reduce = reducers.from<Visit, VisitChange>({
  visited: (_, {visit: next}): Visit => next,
  readdressed: (visit, {key, asked}): Visit => ({...visit, key, asked}),
  wentTo: (visit, {upTo, saidByTheSlider, moves, during}): Visit => ({...visit, replayPoint: {
    upTo, steppedForward: upTo === moveShown(visit, moves) + 1, saidByTheSlider, during
  }}),
  started: (visit, {moves, during}): Visit => {
    const at = moveShown(visit, moves);
    return {...visit, replayPoint: {
      upTo: at === moves.length ? 0 : at,
      steppedForward: false,
      saidByTheSlider: false,
      during,
      playback: {moves, millisecondsUntilTheNextMove: millisecondsUntilTheFirstMove}
    }};
  },
  playedOn: (visit, {moves, during}): Visit => {
    const at = moveShown(visit, moves);
    return at === moves.length ? stoppedAt(visit, at, during) : {...visit, replayPoint: {
      upTo: at + 1,
      steppedForward: true,
      saidByTheSlider: false,
      during,
      playback: {moves, millisecondsUntilTheNextMove: millisecondsBetweenMoves}
    }};
  },
  stopped: (visit, {moves, during}): Visit => stoppedAt(visit, moveShown(visit, moves), during),
  slid: (visit): Visit => maybe(visit.replayPoint)
    .map((replayPoint): Visit => ({...visit, replayPoint: {...replayPoint, steppedForward: false}})).orElse(visit)
});

const change = actions.creatorsOf<VisitChange>();

const visited = change('visited');
const readdressed = change('readdressed');
const wentTo = change('wentTo');
const started = change('started');
const playedOn = change('playedOn');
const stopped = change('stopped');
const slid = change('slid');

export const visits = {
  reduce, visited, readdressed, wentTo, started, playedOn, stopped, slid, moveShown, millisecondsUntilTheNextMove
};
