import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Clock, clocks, WholeGame} from '@components/chess/clock';

const shortestInSeconds = 180;

// Lichess counts the added seconds of forty moves toward the length of a game
const movesCounted = 40;

const secondsNeeded = (clock: WholeGame): number =>
  Math.ceil((shortestInSeconds - clocks.startingSeconds(clock)) / movesCounted);

const insteadOfTooFast = (clock?: Clock): Maybe<WholeGame> => maybe(clock).mBind(chosen => unions.caseOf(chosen, {
  wholeGame: (whole): Maybe<WholeGame> => whole.secondsAdded < secondsNeeded(whole)
    ? some({...whole, secondsAdded: secondsNeeded(whole)})
    : nothing(),
  eachMove: (): Maybe<WholeGame> => nothing()
}));

export const fastestGame = {insteadOfTooFast};
