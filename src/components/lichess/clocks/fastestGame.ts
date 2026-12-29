import {Maybe, nothing, some} from '@ryandur/sand';
import {clocks, WholeGame} from '@components/chess/clock';

const shortest: WholeGame = {type: 'wholeGame', amount: 3, unit: 'minutes', secondsAdded: 0};

// Lichess counts the added seconds of forty moves toward the length of a game
const movesCounted = 40;

const secondsNeeded = (clock: WholeGame): number =>
  Math.ceil((clocks.startingSeconds(shortest) - clocks.startingSeconds(clock)) / movesCounted);

const insteadOfTooFast = (clock: WholeGame): Maybe<WholeGame> => clock.secondsAdded < secondsNeeded(clock)
  ? some({...clock, secondsAdded: secondsNeeded(clock)})
  : nothing();

export const fastestGame = {shortest, insteadOfTooFast};
