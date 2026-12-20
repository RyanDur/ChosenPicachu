import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';

export type ClockUnit = 'seconds' | 'minutes' | 'hours';

export type WholeGame = {
  readonly type: 'wholeGame';
  readonly amount: number;
  readonly unit: ClockUnit;
  readonly secondsAdded: number;
};

type EachMove = {readonly type: 'eachMove'; readonly days: number};

export type Clock = WholeGame | EachMove;

const secondsIn: Readonly<Record<ClockUnit, number>> = {seconds: 1, minutes: 60, hours: 3600};

const shortestOnlineInSeconds = 180;

// Lichess counts the added seconds of forty moves toward the length of a game
const movesCounted = 40;

const counted = (count: number, units: string): string => `${count} ${count === 1 ? units.slice(0, -1) : units}`;

const startingSeconds = ({amount, unit}: WholeGame): number => amount * secondsIn[unit];

const secondsShort = (clock: WholeGame): number =>
  shortestOnlineInSeconds - startingSeconds(clock) - movesCounted * clock.secondsAdded;

const saidOf = (clock: Clock): string => unions.caseOf(clock, 'type', {
  wholeGame: ({amount, unit, secondsAdded}): string =>
    `${counted(amount, unit)} each${secondsAdded > 0 ? `, plus ${counted(secondsAdded, 'seconds')} a move` : ''}`,
  eachMove: ({days}): string => `${counted(days, 'days')} a move`
});

const said = (clock?: Clock): string => maybe(clock).map(saidOf).orElse('no clock');

const enoughOnline = (clock?: Clock): Maybe<string> => maybe(clock).mBind(chosen => unions.caseOf(chosen, 'type', {
  wholeGame: (whole): Maybe<string> => {
    if (secondsShort(whole) <= 0) return nothing();
    const secondsNeeded = Math.ceil((shortestOnlineInSeconds - startingSeconds(whole)) / movesCounted);
    return some(`${counted(whole.amount, whole.unit)} with ${secondsNeeded} or more seconds added after each move`);
  },
  eachMove: (): Maybe<string> => nothing()
}));

const isTooFastOnline = (clock?: Clock): boolean => enoughOnline(clock).map(() => true).orElse(false);

const largestUnitOf = (seconds: number): ClockUnit => {
  if (seconds === 0) return 'seconds';
  if (seconds % secondsIn.hours === 0) return 'hours';
  return seconds % secondsIn.minutes === 0 ? 'minutes' : 'seconds';
};

const ofSeconds = (seconds: number, secondsAdded: number): Clock => {
  const unit = largestUnitOf(seconds);
  return {type: 'wholeGame', amount: seconds / secondsIn[unit], unit, secondsAdded};
};

export const clocks = {said, enoughOnline, isTooFastOnline, startingSeconds, ofSeconds};
