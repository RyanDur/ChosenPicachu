import {has, maybe, not} from '@ryandur/sand';
import {Middleware} from '@components/store';
import {unions} from '@components/unions';
import {gameChange, GameAction} from '@components/chess/game';
import {TimeLeft} from '@components/chess/clock';
import {GameClock, gameClock} from './gameClock';
import {OpenGame, openGame} from './openGame';
import {OpenGameAction, openGameChange} from './openGameChange';

const after = (open: OpenGame, action: GameAction): OpenGame => {
  const changed = openGame.after(open, action);
  return changed.played.moves.length > open.played.moves.length
    ? {...changed, clock: maybe(open.clock).map(clock => gameClock.afterMove(clock, open.played)).orElse(undefined)}
    : changed;
};

const readAt = (open: OpenGame, at: number): OpenGame => maybe(open.clock).map((held): OpenGame => {
  const clock = gameClock.readAgain(held, open.played, at);
  const timed = {...open, clock};
  const endsHere = open.played.decider !== 'server' && gameClock.hasRunOut(clock, open.played);
  return endsHere ? openGame.after(timed, gameChange.ranOutOfTime(open.played)) : timed;
}).orElse(open);

const withClock = (open: OpenGame, changed: Partial<GameClock>): OpenGame =>
  maybe(open.clock).map((clock): OpenGame => ({...open, clock: {...clock, ...changed}})).orElse(open);

const stoppedAt = (open: OpenGame, at: number): OpenGame => withClock(readAt(open, at), {readAt: undefined});

const resumedAt = (open: OpenGame, at: number): OpenGame =>
  withClock(open, {readAt: maybe(open.clock).mBind(({readAt: before}) => maybe(before)).orElse(at)});

const setTo = (open: OpenGame, left: TimeLeft, at: number): OpenGame => withClock(open, {left, readAt: at});

const bringsItsOwnTime = (action: OpenGameAction): boolean => unions.someCaseOf(action, {
  timePassed: (): boolean => true,
  pageHidden: (): boolean => true,
  exited: (): boolean => true,
  entered: (): boolean => true,
  timeTold: (): boolean => true,
  followed: (): boolean => true,
  playedElsewhere: (): boolean => true
}).orElse(false);

const readsClockFirst = (now: () => number): Middleware<OpenGame, OpenGameAction> => open => next => action => {
  if (has(open.state.clock) && not(bringsItsOwnTime(action))) next(openGameChange.timePassed({at: now()}));
  next(action);
};

export const timedGame = {after, readAt, stoppedAt, resumedAt, setTo, readsClockFirst};
