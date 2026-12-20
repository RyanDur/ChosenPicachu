import {empty, has, maybe, not, Result} from '@ryandur/sand';
import {store, Store} from '@components/store';
import {unions} from '@components/unions';
import {game, Game, GameAction, Move, SoFar} from '../model';
import {NotKept} from '../kept';
import {WhyNotTaken} from '../lichess';
import {notPlayed} from './notPlayed';
import {notResigned} from './notResigned';
import {
  Followed, KeepingTold, NotPlayed, NotResigned, openGameChange, OutMove, Resigning
} from './openGameChange';

type PlayedElsewhere = Extract<GameAction, {type: 'playedElsewhere'}>;

type OpenGameAction = GameAction | KeepingTold | Followed | NotPlayed | Resigning | NotResigned;

export type OpenGame = {
  readonly played: Game;
  readonly out?: OutMove;
  readonly isResigning: boolean;
  readonly hasHeardFromLichess: boolean;
  readonly notKept?: NotKept;
  readonly newlyNotKept: boolean;
  readonly everKept: boolean;
  readonly movesMadeHere: number;
};

type Opening = {
  readonly opened: Game;
  readonly isKept: boolean;
  readonly keep: (played: SoFar) => Result<void, NotKept>;
  readonly plays?: (move: Move) => Result.Async<void, WhyNotTaken>;
  readonly resigns?: () => Result.Async<void, WhyNotTaken>;
};

type OpenGameStore = Store<OpenGame, OpenGameAction> & {
  readonly onKept: (listener: () => void) => () => void;
};

const told = (open: OpenGame, {notKept}: KeepingTold): OpenGame => ({
  ...open,
  notKept,
  newlyNotKept: has(notKept) && not(has(open.notKept)),
  everKept: open.everKept || not(has(notKept))
});

const isSameMove = (one: Move, other: Move): boolean =>
  one.from === other.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const madeHere = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: (): boolean => false,
  followed: (): boolean => false,
  notPlayed: (): boolean => false,
  resigning: (): boolean => false,
  notResigned: (): boolean => false,
  playedElsewhere: (): boolean => false,
  playedOn: (): boolean => false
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
    && maybe(open.out).map(({after}) => areSameMoves(after, soFar.moves)).orElse(false);
  if (stillOut) return open;
  const settled = {...open, out: undefined};
  return areSameMoves(open.played.moves, soFar.moves)
    ? endedWhereItStands(settled, soFar)
    : playedOn(settled, game.playedOn(soFar));
};

const openedAt = (open: OpenGame, soFar: SoFar): OpenGame => {
  const {place, judge} = open.played;
  return {...open, played: {...game.comeBackTo({...soFar, judge}), place}};
};

const judgedByLichess = (open: OpenGame): OpenGame => open.played.judge === 'lichess'
  ? open
  : {...open, played: {...open.played, judge: 'lichess'}};

const followed = (found: OpenGame, {soFar}: Followed): OpenGame => {
  const open = judgedByLichess(found);
  const isFirst = not(open.hasHeardFromLichess) && open.played.lastHappening.type === 'started';
  const changes = not(areSameMoves(open.played.moves, soFar.moves));
  return {...(isFirst && changes ? openedAt(open, soFar) : broughtUpTo(open, soFar)), hasHeardFromLichess: true};
};

type Reduced<Action> = (open: OpenGame, action: Action) => OpenGame;

const reducedWith = (
  played: Reduced<GameAction>, caughtUp: Reduced<PlayedElsewhere>
): Reduced<OpenGameAction> => (open, action) => {
  const playing = (playedHere: GameAction): OpenGame => played(open, playedHere);
  return unions.caseOf(action, 'type', {
    keepingTold: (telling): OpenGame => told(open, telling),
    placeMoved: playing,
    pressed: playing,
    became: playing,
    letGo: playing,
    ended: playing,
    playedOn: (further): OpenGame => playedOn(open, further),
    sentBack: (back): OpenGame => playedOn(open, back),
    explained: (explaining): OpenGame => playedOn(open, explaining),
    playedElsewhere: (elsewhere): OpenGame => caughtUp(open, elsewhere),
    followed: (following): OpenGame => followed(open, following),
    notPlayed: ({out, why}): OpenGame => open.out === out
      ? {...playedOn(open, game.sentBack(out.after, notPlayed.said(why))), out: undefined}
      : open,
    resigning: (): OpenGame => ({...open, isResigning: true}),
    notResigned: ({why}): OpenGame => has(open.played.ending)
      ? open
      : {...playedOn(open, game.explained(notResigned.said(why))), isResigning: false}
  });
};

const reducedHere = reducedWith(playedOn, playedOn);

const reducedOnLichess = reducedWith(playedOnLichess, (open, {soFar}) => broughtUpTo(open, soFar));

const keptNow = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const worthKeeping = (before: OpenGame, after: OpenGame, action: OpenGameAction): boolean => {
  const changed = settledMoves(after) !== settledMoves(before) || after.played.ending !== before.played.ending;
  return unions.someCaseOf(action, 'type', {
    followed: (): boolean => changed || not(before.everKept)
  }).orElse(madeHere(action) && not(empty(settledMoves(after))) && changed);
};

export const openGame = ({opened, isKept, keep, plays, resigns}: Opening): OpenGameStore => {
  const initial: OpenGame = {
    played: opened,
    isResigning: false,
    hasHeardFromLichess: false,
    newlyNotKept: false,
    everKept: isKept,
    movesMadeHere: 0
  };
  const held = store<OpenGame, OpenGameAction>({
    slice: {initial, reduce: has(plays) ? reducedOnLichess : reducedHere}
  });
  held.subscribe((previous, current, dispatch, action) => {
    const open = current();
    if (not(worthKeeping(previous, open, action))) return;
    dispatch(keep({moves: settledMoves(open), ending: open.played.ending})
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
