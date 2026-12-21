import {empty, has, maybe, not, Result} from '@ryandur/sand';
import {reducers, Middleware, store, Store} from '@components/store';
import {unions} from '@components/unions';
import {game, Game, GameAction, Move, SoFar} from '../model';
import {TimeLeft} from '../clock';
import {NotKept} from '../kept';
import {WhyNotTaken} from '../lichess';
import {drawFailures} from './drawFailures';
import {DrawAsked, Draws, draws, Unheard} from './draws';
import {GameClock, gameClock} from './gameClock';
import {notPlayed} from './notPlayed';
import {notResigned} from './notResigned';
import {
  AskedAboutADraw, ClockResumed, DrawNotTaken, DrawTaken, DrawUnheard, Followed, KeepingTold, NotPlayed, NotResigned,
  openGameChange, OutMove, PageHidden, PageLeft, Resigning, TimePassed, TimeTold
} from './openGameChange';

type PlayedElsewhere = Extract<GameAction, {type: 'playedElsewhere'}>;

type TimeAction = TimePassed | PageHidden | PageLeft | ClockResumed | TimeTold;

type DrawAction = AskedAboutADraw | DrawTaken | DrawNotTaken | DrawUnheard;

type OpenGameAction =
  GameAction | KeepingTold | Followed | NotPlayed | Resigning | NotResigned | DrawAction | TimeAction;

export type OpenGame = {
  readonly played: Game;
  readonly out?: OutMove;
  readonly isResigning: boolean;
  readonly draws: Draws;
  readonly hasHeardFromLichess: boolean;
  readonly notKept?: NotKept;
  readonly newlyNotKept: boolean;
  readonly everKept: boolean;
  readonly movesMadeHere: number;
  readonly clock?: GameClock;
};

type Opening = {
  readonly opened: Game;
  readonly isKept: boolean;
  readonly keep: (played: SoFar & {readonly timeLeft?: TimeLeft; readonly everKept: boolean}) => Result<void, NotKept>;
  readonly clock?: GameClock;
  readonly now?: () => number;
  readonly plays?: (move: Move) => Result.Async<void, WhyNotTaken>;
  readonly resigns?: () => Result.Async<void, WhyNotTaken>;
  readonly asksAboutADraw?: (asked: DrawAsked) => Result.Async<void, WhyNotTaken>;
};

export type OpenGameStore = Store<OpenGame, OpenGameAction> & {
  readonly onKept: (listener: () => void) => () => void;
};

const told = (open: OpenGame, {notKept}: KeepingTold): OpenGame => ({
  ...open,
  notKept,
  newlyNotKept: has(notKept) && not(has(open.notKept)),
  everKept: open.everKept || not(has(notKept))
});

const madeHere = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: (): boolean => false,
  followed: (): boolean => false,
  notPlayed: (): boolean => false,
  resigning: (): boolean => false,
  notResigned: (): boolean => false,
  askedAboutADraw: (): boolean => false,
  drawTaken: (): boolean => false,
  drawNotTaken: (): boolean => false,
  drawUnheard: (): boolean => false,
  clockResumed: (): boolean => false,
  timeTold: (): boolean => false,
  playedElsewhere: (): boolean => false,
  playedOn: (): boolean => false,
  standingTold: (): boolean => false
}).orElse(true);

const settledMoves = ({out, played}: OpenGame): readonly Move[] =>
  maybe(out).map(({after}) => after).orElse(played.moves);

const playedOn = (open: OpenGame, action: GameAction): OpenGame => {
  const played = game.reduce(open.played, action);
  const sameHappening = played.lastHappening === open.played.lastHappening;
  const playedHere = madeHere(action) && played.moves.length > open.played.moves.length;
  return {
    ...open,
    played,
    newlyNotKept: open.newlyNotKept && sameHappening,
    movesMadeHere: open.movesMadeHere + (playedHere ? 1 : 0)
  };
};

const playedOnTheClock = (open: OpenGame, action: GameAction): OpenGame => {
  const after = playedOn(open, action);
  return after.played.moves.length > open.played.moves.length
    ? {...after, clock: maybe(open.clock).map(clock => gameClock.afterAMove(clock, open.played)).orElse(undefined)}
    : after;
};

const readAt = (open: OpenGame, at: number): OpenGame => maybe(open.clock).map((held): OpenGame => {
  const clock = gameClock.readAgain(held, open.played, at);
  const timed = {...open, clock};
  const endsHere = open.played.judge !== 'lichess' && gameClock.hasRunOut(clock, open.played);
  return endsHere ? playedOn(timed, game.ranOutOfTime(open.played)) : timed;
}).orElse(open);

const withClock = (open: OpenGame, told: Partial<GameClock>): OpenGame =>
  maybe(open.clock).map((clock): OpenGame => ({...open, clock: {...clock, ...told}})).orElse(open);

const withTheMoveOut = ({played: {moves: after}}: OpenGame, open: OpenGame): OpenGame => {
  const {moves} = open.played;
  return moves.length > after.length ? {...open, out: {move: moves[moves.length - 1], after}} : open;
};

const playedOnLichess = (open: OpenGame, action: GameAction): OpenGame =>
  withTheMoveOut(open, playedOn(open, action));

const endedWhereItStands = (open: OpenGame, {ending}: SoFar): OpenGame => has(open.played.ending)
  ? open
  : maybe(ending).map(reached => playedOn(open, game.ended(reached))).orElse(open);

const broughtUpTo = (open: OpenGame, soFar: SoFar): OpenGame => {
  const stillOut = not(has(soFar.ending))
    && maybe(open.out).map(({after}) => game.areSameMoves(after, soFar.moves)).orElse(false);
  if (stillOut) return open;
  const settled = {...open, out: undefined};
  return game.areSameMoves(open.played.moves, soFar.moves)
    ? endedWhereItStands(settled, soFar)
    : playedOn(settled, game.playedOn(soFar));
};

const playedInAnotherTab = (open: OpenGame, elsewhere: PlayedElsewhere): OpenGame => {
  const {moves, ending} = elsewhere.soFar;
  const onlyKept = game.areSameMoves(open.played.moves, moves) && has(ending) === has(open.played.ending);
  return onlyKept ? open : playedOn(open, elsewhere);
};

const openedAt = (open: OpenGame, soFar: SoFar): OpenGame => {
  const {place, judge} = open.played;
  return {...open, played: {...game.comeBackTo({...soFar, judge}), place}};
};

const judgedByLichess = (open: OpenGame): OpenGame => open.played.judge === 'lichess'
  ? open
  : {...open, played: {...open.played, judge: 'lichess'}};

const withDraws = (before: OpenGame, open: OpenGame, told: Draws): OpenGame => {
  const heard = draws.news(told, open.played.moves).orElse(undefined);
  const isNews = has(heard) && heard !== draws.news(before.draws, before.played.moves).orElse(undefined)
    && open.played.lastHappening === before.played.lastHappening;
  return {...(isNews ? playedOn(open, game.standingTold()) : open), draws: told};
};

// Lichess ends every draw the same way, and an offer that stood with no move after it says which were agreed
const endedAsAgreed = (open: OpenGame, {soFar, offered}: Followed): SoFar => {
  const {moves, ending} = soFar;
  const isDrawn = maybe(ending).map(({type}) => type === 'drawnWithNoReason').orElse(false);
  const isAgreed = isDrawn && game.areSameMoves(settledMoves(open), moves)
    && draws.stands(draws.heardFrom(open.draws, {offered, moves, shown: moves}));
  return isAgreed ? {moves, ending: {type: 'drawn'}} : soFar;
};

const caughtUpWith = (found: OpenGame, soFar: SoFar): OpenGame => {
  const open = judgedByLichess(found);
  const isFirst = not(open.hasHeardFromLichess) && open.played.lastHappening.type === 'started';
  const changes = not(game.areSameMoves(open.played.moves, soFar.moves));
  return {...(isFirst && changes ? openedAt(open, soFar) : broughtUpTo(open, soFar)), hasHeardFromLichess: true};
};

const followed = (found: OpenGame, heard: Followed): OpenGame => {
  const {soFar: {moves}, offered} = heard;
  const open = caughtUpWith(found, endedAsAgreed(found, heard));
  return withDraws(found, open, draws.heardFrom(open.draws, {offered, moves, shown: open.played.moves}));
};

const drawExplained = (open: OpenGame, because: string): OpenGame => has(open.played.ending)
  ? open
  : {...playedOn(open, game.explained(because)), draws: draws.notTaken(open.draws)};

const drawNotTaken = (open: OpenGame, {asked, why}: DrawNotTaken): OpenGame => open.draws.asked === asked
  ? drawExplained(open, drawFailures.said(asked, why))
  : open;

const whenUnheard: Readonly<Record<Unheard, (open: OpenGame) => OpenGame>> = {
  offered: open => drawExplained(open, drawFailures.unheardSaid('offered')),
  accepted: open => {
    const told = draws.notTaken(open.draws);
    return draws.isOffered(told, open.played.moves)
      ? drawExplained(open, drawFailures.unheardSaid('accepted'))
      : {...open, draws: told};
  }
};

const drawUnheard = (open: OpenGame): OpenGame =>
  draws.unheard(open.draws).map(unheard => whenUnheard[unheard](open)).orElse(open);

type Reduced<Action> = (open: OpenGame, action: Action) => OpenGame;

const reducedWith = (
  played: Reduced<GameAction>, caughtUp: Reduced<PlayedElsewhere>
): Reduced<OpenGameAction> => reducers.from<OpenGame, OpenGameAction>({
  keepingTold: (open, telling): OpenGame => told(open, telling),
  placeMoved: (open, playing): OpenGame => played(open, playing),
  pressed: (open, playing): OpenGame => played(open, playing),
  became: (open, playing): OpenGame => played(open, playing),
  letGo: (open, playing): OpenGame => played(open, playing),
  ended: (open, playing): OpenGame => played(open, playing),
  playedOn: (open, further): OpenGame => playedOn(open, further),
  sentBack: (open, back): OpenGame => playedOn(open, back),
  explained: (open, explaining): OpenGame => playedOn(open, explaining),
  standingTold: (open, telling): OpenGame => playedOn(open, telling),
  playedElsewhere: (open, elsewhere): OpenGame => caughtUp(open, elsewhere),
  followed: (open, following): OpenGame => followed(open, following),
  notPlayed: (open, {out, why}): OpenGame => open.out === out
    ? {...playedOn(open, game.sentBack(out.after, notPlayed.said(why))), out: undefined}
    : open,
  askedAboutADraw: (open, {asked}): OpenGame => ({...open, draws: draws.asking(open.draws, asked)}),
  drawTaken: (open, {asked}): OpenGame => withDraws(open, open, draws.taken(open.draws, asked, open.played.moves)),
  drawNotTaken: (open, refused): OpenGame => drawNotTaken(open, refused),
  drawUnheard: (open): OpenGame => drawUnheard(open),
  timePassed: (open, {at}): OpenGame => readAt(open, at),
  pageHidden: (open, {at}): OpenGame => readAt(open, at),
  pageLeft: (open, {at}): OpenGame => withClock(readAt(open, at), {readAt: undefined}),
  clockResumed: (open, {at}): OpenGame =>
    withClock(open, {readAt: maybe(open.clock).mBind(({readAt}) => maybe(readAt)).orElse(at)}),
  timeTold: (open, {left, at}): OpenGame => withClock(open, {left, readAt: at}),
  resigning: (open): OpenGame => ({...open, isResigning: true}),
  notResigned: (open, {why}): OpenGame => has(open.played.ending)
    ? open
    : {...playedOn(open, game.explained(notResigned.said(why))), isResigning: false}
});

const reducedHere = reducedWith(playedOnTheClock, playedInAnotherTab);

const reducedOnLichess = reducedWith(playedOnLichess, (open, {soFar}) => broughtUpTo(open, soFar));

const keptNow = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const isTimedHere = ({clock, played}: OpenGame): boolean =>
  has(clock) && played.judge !== 'lichess' && gameClock.isRunning(played);

const worthKeeping = (before: OpenGame, after: OpenGame, action: OpenGameAction): boolean => {
  const changed = settledMoves(after) !== settledMoves(before) || after.played.ending !== before.played.ending;
  return unions.someCaseOf(action, 'type', {
    followed: (): boolean => changed || not(before.everKept),
    pageHidden: (): boolean => changed || isTimedHere(after),
    pageLeft: (): boolean => changed || isTimedHere(after)
  }).orElse(madeHere(action) && not(empty(settledMoves(after))) && changed);
};

const bringsItsOwnTime = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  timePassed: (): boolean => true,
  pageHidden: (): boolean => true,
  pageLeft: (): boolean => true,
  clockResumed: (): boolean => true,
  timeTold: (): boolean => true,
  followed: (): boolean => true,
  playedElsewhere: (): boolean => true
}).orElse(false);

const readingTheClockFirst = (now: () => number): Middleware<OpenGame, OpenGameAction> => open => next => action => {
  if (has(open.state.clock) && not(bringsItsOwnTime(action))) next(openGameChange.timePassed(now()));
  next(action);
};

export const openGame = (
  {opened, isKept, keep, plays, resigns, asksAboutADraw, clock, now = Date.now}: Opening
): OpenGameStore => {
  const initial: OpenGame = {
    played: opened,
    isResigning: false,
    draws: draws.none,
    hasHeardFromLichess: false,
    newlyNotKept: false,
    everKept: isKept,
    movesMadeHere: 0,
    clock
  };
  const held = store<OpenGame, OpenGameAction>({
    slice: {initial, reduce: has(plays) ? reducedOnLichess : reducedHere},
    middleware: [readingTheClockFirst(now)]
  });
  held.subscribe((previous, current, dispatch, action) => {
    const open = current();
    if (not(worthKeeping(previous, open, action))) return;
    const timeLeft = maybe(open.clock).map(({left}) => left).orElse(undefined);
    dispatch(keep({moves: settledMoves(open), ending: open.played.ending, timeLeft, everKept: open.everKept})
      .either(() => openGameChange.keepingTold(), openGameChange.keepingTold));
  });
  held.subscribe((previous, current, dispatch) => {
    const {out} = current();
    maybe(out === previous.out ? undefined : out).and(maybe(plays)).map(([sent, play]) =>
      play(sent.move).onFailure(why => dispatch(openGameChange.notPlayed(sent, why))));
  });
  held.subscribe((previous, current, dispatch) => {
    if (previous.isResigning || not(current().isResigning)) return;
    maybe(resigns).map(resign => resign().onFailure(why => dispatch(openGameChange.notResigned(why))));
  });
  held.subscribe((previous, current, dispatch) => {
    const {draws: asking} = current();
    maybe(asking.asked === previous.draws.asked ? undefined : asking).mBind(draws.toSend).and(maybe(asksAboutADraw))
      .map(([sent, asks]) => asks(sent)
        .onSuccess(() => dispatch(openGameChange.drawTaken(sent)))
        .onFailure(why => dispatch(openGameChange.drawNotTaken(sent, why))));
  });
  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: held.dispatch,
    subscribe: held.subscribe,
    onKept: (listener: () => void) => held.subscribe((_previous, _current, _dispatch, action) => {
      if (keptNow(action)) listener();
    })
  });
};
