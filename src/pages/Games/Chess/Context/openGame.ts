import {empty, has, maybe, not, Result} from '@ryandur/sand';
import {store, Store} from '@components/store';
import {unions} from '@components/unions';
import {game, Game, GameAction, Move} from '../model';
import {NotKept} from '../kept';
import {WhyNotPlayed} from '../lichess';
import {notPlayed} from './notPlayed';
import {Followed, KeepingTold, NotPlayed, openGameChange, OutMove} from './openGameChange';

type OpenGameAction = GameAction | KeepingTold | Followed | NotPlayed;

export type OpenGame = {
  readonly played: Game;
  readonly out?: OutMove;
  readonly hasHeardFromLichess: boolean;
  readonly notKept?: NotKept;
  readonly newlyNotKept: boolean;
  readonly everKept: boolean;
  readonly movesWhenLastPlayedHere: number;
};

type Opening = {
  readonly opened: Game;
  readonly isKept: boolean;
  readonly keep: (played: Pick<Game, 'moves' | 'ending'>) => Result<void, NotKept>;
  readonly plays?: (move: Move) => Result.Async<void, WhyNotPlayed>;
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

const isSameMove = (one: Move, other?: Move): boolean =>
  one.from === other?.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const madeHere = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: (): boolean => false,
  followed: (): boolean => false,
  notPlayed: (): boolean => false,
  playedElsewhere: (): boolean => false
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
    movesWhenLastPlayedHere: playedHere ? played.moves.length : open.movesWhenLastPlayedHere
  };
};

// a pawn on the last row becomes a queen without asking until #965 is built
const asAQueen = (open: OpenGame): OpenGame =>
  has(open.played.promoting) ? playedOn(open, game.became('queen')) : open;

const withTheMoveOut = ({played: {moves: after}}: OpenGame, open: OpenGame): OpenGame => {
  const {moves} = open.played;
  return moves.length > after.length ? {...open, out: {move: moves[moves.length - 1], after}} : open;
};

const playedOnLichess = (open: OpenGame, action: GameAction): OpenGame =>
  withTheMoveOut(open, asAQueen(playedOn(open, action)));

const broughtUpTo = (open: OpenGame, moves: readonly Move[]): OpenGame => {
  const stillOut = maybe(open.out).map(({after}) => areSameMoves(after, moves)).orElse(false);
  if (stillOut) return open;
  const settled = {...open, out: undefined};
  return areSameMoves(open.played.moves, moves) ? settled : playedOn(settled, game.playedOn(moves));
};

const openedAt = (open: OpenGame, moves: readonly Move[]): OpenGame =>
  ({...open, played: {...game.comeBackTo({moves}), place: open.played.place}});

// the first position says how the game stands, and the ones after it say what was played
const followed = (open: OpenGame, {moves}: Followed): OpenGame => {
  const isFirst = not(open.hasHeardFromLichess) && open.played.lastHappening.type === 'started';
  const changes = not(areSameMoves(open.played.moves, moves));
  return {...(isFirst && changes ? openedAt(open, moves) : broughtUpTo(open, moves)), hasHeardFromLichess: true};
};

const reducedFor = (isOnLichess: boolean) => (open: OpenGame, action: OpenGameAction): OpenGame => {
  const playing = (played: GameAction): OpenGame =>
    isOnLichess ? playedOnLichess(open, played) : playedOn(open, played);
  return unions.caseOf(action, 'type', {
    keepingTold: (telling): OpenGame => told(open, telling),
    placeMoved: playing,
    pressed: playing,
    became: playing,
    letGo: playing,
    ended: playing,
    playedOn: (further): OpenGame => playedOn(open, further),
    sentBack: (back): OpenGame => playedOn(open, back),
    playedElsewhere: (elsewhere): OpenGame =>
      isOnLichess ? broughtUpTo(open, elsewhere.soFar.moves) : playedOn(open, elsewhere),
    followed: (following): OpenGame => followed(open, following),
    notPlayed: ({out, why}): OpenGame => open.out === out
      ? {...playedOn(open, game.sentBack(out.after, notPlayed.said(why))), out: undefined}
      : open
  });
};

const keptNow = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const worthKeeping = (before: OpenGame, after: OpenGame, action: OpenGameAction): boolean => {
  const changed = settledMoves(after) !== settledMoves(before) || after.played.ending !== before.played.ending;
  return unions.someCaseOf(action, 'type', {
    followed: (): boolean => changed || not(before.everKept)
  }).orElse(madeHere(action) && not(empty(settledMoves(after))) && changed);
};

export const openGame = ({opened, isKept, keep, plays}: Opening): OpenGameStore => {
  const initial: OpenGame = {
    played: opened,
    hasHeardFromLichess: false,
    newlyNotKept: false,
    everKept: isKept,
    movesWhenLastPlayedHere: 0
  };
  const held = store<OpenGame, OpenGameAction>({
    slice: {initial, reduce: reducedFor(has(plays))}
  });
  held.subscribe((previous, current, dispatch, action) => {
    const open = current();
    if (not(worthKeeping(previous, open, action))) return;
    dispatch(keep({moves: settledMoves(open), ending: open.played.ending})
      .either(() => openGameChange.keepingTold(), openGameChange.keepingTold));
  });
  held.subscribe((previous, current, dispatch) => {
    const {out} = current();
    if (out && out !== previous.out) plays?.(out.move).onFailure(why => dispatch(openGameChange.notPlayed(out, why)));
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
