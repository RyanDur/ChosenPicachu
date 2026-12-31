import {has, maybe, not, Result} from '@ryandur/sand';
import {Listener} from '@components/store';
import {unions} from '@components/unions';
import {GameRecord} from '@components/chess/game';
import {TimeLeft} from '@components/chess/clock';
import {KeepFailure} from '../../keptGames';
import {gameClock} from './gameClock';
import {OpenGame, openGame} from './openGame';
import {KeepingTold, OpenGameAction, openGameChange} from './openGameChange';

type KeptRecord = GameRecord & {readonly timeLeft?: TimeLeft; readonly everKept: boolean};

export type GameKeeper = (played: KeptRecord) => Result<void, KeepFailure>;

const told = (open: OpenGame, {notKept}: KeepingTold): OpenGame => ({
  ...open,
  notKept,
  newlyNotKept: has(notKept) && not(has(open.notKept)),
  everKept: open.everKept || not(has(notKept))
});

const succeeded = (action: OpenGameAction): boolean => unions.someCaseOf(action, {
  keepingTold: ({notKept}): boolean => not(has(notKept))
}).orElse(false);

const isTimedHere = ({clock, played}: OpenGame): boolean =>
  has(clock) && played.decider !== 'server' && gameClock.isRunning(played);

const worthKeeping = (before: OpenGame, after: OpenGame, action: OpenGameAction): boolean => {
  const settled = openGame.settledMoves(after);
  const changed = settled !== openGame.settledMoves(before) || after.played.ending !== before.played.ending;
  return unions.someCaseOf(action, {
    followed: (): boolean => changed || not(before.everKept),
    pageHidden: (): boolean => changed || isTimedHere(after),
    exited: (): boolean => changed || isTimedHere(after)
  }).orElse(openGame.madeHere(action) && has(settled) && changed);
};

const savesWith = (keep: GameKeeper): Listener<OpenGame, OpenGameAction> => (previous, current, dispatch, action) => {
  const open = current();
  if (not(worthKeeping(previous, open, action))) return;
  const timeLeft = maybe(open.clock).map(({left}) => left).orElse(undefined);
  const {everKept, played: {ending}} = open;
  dispatch(keep({moves: openGame.settledMoves(open), ending, timeLeft, everKept})
    .either(() => openGameChange.keepingTold(), notKept => openGameChange.keepingTold({notKept})));
};

export const gameKeeping = {told, succeeded, savesWith};
