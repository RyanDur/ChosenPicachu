import {empty, has, not, Result} from '@ryandur/sand';
import {store, Store} from '@components/store';
import {unions} from '@components/unions';
import {game, Game, GameAction} from '../model';
import {NotKept} from '../kept';

type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};

type OpenGameAction = GameAction | KeepingTold;

export type OpenGame = {
  readonly played: Game;
  readonly notKept?: NotKept;
  readonly newlyNotKept: boolean;
  readonly movesWhenLastPlayedHere: number;
};

type Opening = {
  readonly opened: Game;
  readonly keep: (played: Pick<Game, 'moves' | 'ending'>) => Result<void, NotKept>;
};

type OpenGameStore = Store<OpenGame, OpenGameAction> & {
  readonly onKept: (listener: () => void) => () => void;
};

const keepingTold = (notKept?: NotKept): KeepingTold => ({type: 'keepingTold', notKept});

const told = (open: OpenGame, {notKept}: KeepingTold): OpenGame =>
  ({...open, notKept, newlyNotKept: has(notKept) && not(has(open.notKept))});

const madeHere = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: (): boolean => false,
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
    playedElsewhere: playing
  });
};

const keptNow = (action: OpenGameAction): boolean => unions.someCaseOf(action, 'type', {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const worthKeeping = (before: Game, after: Game): boolean =>
  not(empty(after.moves)) && (after.moves !== before.moves || after.ending !== before.ending);

export const openGame = ({opened, keep}: Opening): OpenGameStore => {
  const initial: OpenGame = {played: opened, newlyNotKept: false, movesWhenLastPlayedHere: 0};
  const held = store<OpenGame, OpenGameAction>({
    slice: {initial, reduce: reduced}
  });
  held.subscribe((previous, current, dispatch, action) => {
    const {played} = current();
    if (not(madeHere(action) && worthKeeping(previous.played, played))) return;
    dispatch(keep(played).either(() => keepingTold(), keepingTold));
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
