import {empty, has, not, Result} from '@ryandur/sand';
import {store, Store} from '@components/store';
import {unions} from '@components/unions';
import {game, Game, GameAction, Move} from '../model';
import {NotKept} from '../kept';
import {Followed, KeepingTold, openGameChange} from './openGameChange';

type OpenGameAction = GameAction | KeepingTold | Followed;

export type OpenGame = {
  readonly played: Game;
  readonly notKept?: NotKept;
  readonly newlyNotKept: boolean;
  readonly everKept: boolean;
  readonly movesWhenLastPlayedHere: number;
};

type Opening = {
  readonly opened: Game;
  readonly isKept: boolean;
  readonly keep: (played: Pick<Game, 'moves' | 'ending'>) => Result<void, NotKept>;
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
  playedElsewhere: (): boolean => false
}).orElse(true);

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

const reduced = (open: OpenGame, action: OpenGameAction): OpenGame => {
  const playing = (played: GameAction): OpenGame => playedOn(open, played);
  return unions.caseOf(action, 'type', {
    keepingTold: (telling): OpenGame => told(open, telling),
    placeMoved: playing,
    pressed: playing,
    became: playing,
    letGo: playing,
    ended: playing,
    playedElsewhere: playing,
    followed: ({moves}): OpenGame =>
      areSameMoves(open.played.moves, moves) ? open : playing(game.playedElsewhere({moves}))
  });
};

const keptNow = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const worthKeeping = (
  {played: before, everKept}: OpenGame, {played: after}: OpenGame, action: OpenGameAction
): boolean => {
  const changed = after.moves !== before.moves || after.ending !== before.ending;
  return unions.someCaseOf(action, 'type', {
    followed: (): boolean => changed || not(everKept)
  }).orElse(madeHere(action) && not(empty(after.moves)) && changed);
};

export const openGame = ({opened, isKept, keep}: Opening): OpenGameStore => {
  const initial: OpenGame = {
    played: opened, newlyNotKept: false, everKept: isKept, movesWhenLastPlayedHere: 0
  };
  const held = store<OpenGame, OpenGameAction>({
    slice: {initial, reduce: reduced}
  });
  held.subscribe((previous, current, dispatch, action) => {
    const open = current();
    if (not(worthKeeping(previous, open, action))) return;
    dispatch(keep(open.played).either(() => openGameChange.keepingTold(), openGameChange.keepingTold));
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
