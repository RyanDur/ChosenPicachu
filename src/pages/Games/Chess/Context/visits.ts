import {maybe, Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Game, GoneBack} from '../model';

type Moves = Game['moves'];

type Happening = Game['lastHappening'];

type Played = {readonly moves: Moves; readonly during: Happening};

type PlayingThrough = {readonly moves: Moves; readonly millisecondsUntilTheNextMove: number};

type MoveGoneTo = GoneBack & {
  readonly saidByTheSlider: boolean;
  readonly during: Happening;
  readonly playingThrough?: PlayingThrough;
};

export type Visit = {readonly key: string; readonly asked?: number; readonly goneTo?: MoveGoneTo};

type VisitChange =
  | {readonly type: 'visited'; readonly visit: Visit}
  | {readonly type: 'readdressed'; readonly key: string; readonly asked?: number}
  | Played & {readonly type: 'wentTo'; readonly upTo: number; readonly saidByTheSlider: boolean}
  | Played & {readonly type: 'started' | 'playedOn' | 'stopped'};

const millisecondsUntilTheFirstMove = 500;

const millisecondsBetweenMoves = 700;

const moveShown = ({goneTo}: Visit, moves: Moves): number => maybe(goneTo).map(({upTo}) => upTo).orElse(moves.length);

const millisecondsUntilTheNextMove = ({goneTo}: Visit, moves: Moves): Maybe<number> =>
  maybe(goneTo).mBind(({playingThrough}) => maybe(playingThrough))
    .mBind(through => maybe(through.moves === moves ? through.millisecondsUntilTheNextMove : undefined));

const stoppedAt = (visit: Visit, upTo: number, during: Happening): Visit => ({...visit, goneTo: {
  upTo,
  steppedForward: maybe(visit.goneTo).map(({steppedForward}) => steppedForward).orElse(false),
  saidByTheSlider: false,
  during
}});

const reduce = (visit: Visit, change: VisitChange): Visit => unions.caseOf(change, 'type', {
  visited: ({visit: next}): Visit => next,
  readdressed: ({key, asked}): Visit => ({...visit, key, asked}),
  wentTo: ({upTo, saidByTheSlider, moves, during}): Visit => ({...visit, goneTo: {
    upTo, steppedForward: upTo === moveShown(visit, moves) + 1, saidByTheSlider, during
  }}),
  started: ({moves, during}): Visit => {
    const at = moveShown(visit, moves);
    return {...visit, goneTo: {
      upTo: at === moves.length ? 0 : at,
      steppedForward: false,
      saidByTheSlider: false,
      during,
      playingThrough: {moves, millisecondsUntilTheNextMove: millisecondsUntilTheFirstMove}
    }};
  },
  playedOn: ({moves, during}): Visit => {
    const at = moveShown(visit, moves);
    return at === moves.length ? stoppedAt(visit, at, during) : {...visit, goneTo: {
      upTo: at + 1,
      steppedForward: true,
      saidByTheSlider: false,
      during,
      playingThrough: {moves, millisecondsUntilTheNextMove: millisecondsBetweenMoves}
    }};
  },
  stopped: ({moves, during}): Visit => stoppedAt(visit, moveShown(visit, moves), during)
});

const visited = (visit: Visit): VisitChange => ({type: 'visited', visit});
const readdressed = (key: string, asked?: number): VisitChange => ({type: 'readdressed', key, asked});
const wentTo = (upTo: number, saidByTheSlider: boolean, moves: Moves, during: Happening): VisitChange =>
  ({type: 'wentTo', upTo, saidByTheSlider, moves, during});
const started = (moves: Moves, during: Happening): VisitChange => ({type: 'started', moves, during});
const playedOn = (moves: Moves, during: Happening): VisitChange => ({type: 'playedOn', moves, during});
const stopped = (moves: Moves, during: Happening): VisitChange => ({type: 'stopped', moves, during});

export const visits = {
  reduce, visited, readdressed, wentTo, started, playedOn, stopped, moveShown, millisecondsUntilTheNextMove
};
