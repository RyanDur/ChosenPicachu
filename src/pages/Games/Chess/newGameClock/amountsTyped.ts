import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {ClockChoices, clockLimits, ClockUnit} from '../clock';

type LimitOnTime =
  | {readonly type: 'none'}
  | {readonly type: 'most'; readonly unit: ClockUnit}
  | {readonly type: 'least'};

type LimitOnAdded = 'none' | 'most';

type LimitsMet = {readonly time: LimitOnTime; readonly added: LimitOnAdded};

type Amounts = Partial<Pick<ClockChoices, 'games-time' | 'games-added'>>;

type AmountsTyped = {
  readonly visit: string;
  readonly unwritten?: Amounts;
  readonly writesInFlight: readonly Amounts[];
  readonly limitsMet: LimitsMet;
};

type AmountsTypedChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly shown: ClockChoices; readonly replaced: boolean}
  | {readonly type: 'writeStarted'; readonly amounts: Amounts}
  | {readonly type: 'limitsCleared'};

const noLimits: LimitsMet = {time: {type: 'none'}, added: 'none'};

const initial = (visit: string): AmountsTyped => ({visit, writesInFlight: [], limitsMet: noLimits});

const limitOnTime = (unit: ClockUnit, typed: number): LimitOnTime => {
  if (typed > clockLimits.most[unit]) return {type: 'most', unit};
  return typed < 1 ? {type: 'least'} : noLimits.time;
};

const timeStillAt = (limit: LimitOnTime, shown: ClockChoices): boolean => unions.caseOf(limit, {
  none: (): boolean => false,
  most: ({unit}): boolean => shown['games-unit'] === unit && shown['games-time'] === clockLimits.most[unit],
  least: (): boolean => shown['games-time'] === 1
});

const limitsStillShown = ({time, added}: LimitsMet, shown: ClockChoices): LimitsMet => ({
  time: timeStillAt(time, shown) ? time : noLimits.time,
  added: shown['games-added'] === clockLimits.mostSecondsAdded ? added : noLimits.added
});

type AmountName = keyof Amounts;

const amountNames: readonly AmountName[] = ['games-time', 'games-added'];

const isShownIn = (shown: ClockChoices, amounts: Amounts) => (name: AmountName): boolean =>
  maybe(amounts[name]).map(amount => amount === shown[name]).orElse(true);

const typedSince = (shown: ClockChoices, typed: Amounts): Amounts | undefined => {
  const since = amountNames.filter(name => not(isShownIn(shown, typed)(name)));
  return is(since.length)
    ? since.reduce((kept: Amounts, name): Amounts => ({...kept, [name]: typed[name]}), {})
    : undefined;
};

const inFlightAfter = (writes: readonly Amounts[], shown: ClockChoices): Maybe<readonly Amounts[]> => {
  const landed = writes.findIndex(write => amountNames.every(isShownIn(shown, write)));
  return maybe(landed < 0 ? undefined : writes.slice(landed + 1));
};

const movedAway = ({limitsMet}: AmountsTyped, visit: string, shown: ClockChoices): AmountsTyped =>
  ({visit, writesInFlight: [], limitsMet: limitsStillShown(limitsMet, shown)});

const writeLanded = ({unwritten, writesInFlight, limitsMet}: AmountsTyped, visit: string, shown: ClockChoices) =>
  inFlightAfter(writesInFlight, shown).map((stillInFlight): AmountsTyped => {
    const kept = maybe(unwritten).mBind(typed => maybe(typedSince(shown, typed))).orElse(undefined);
    return {
      visit, unwritten: kept, writesInFlight: stillInFlight, limitsMet: limitsStillShown(limitsMet, {...shown, ...kept})
    };
  });

const reduce = reducers.from<AmountsTyped, AmountsTypedChange>({
  timeTyped: (amounts, {unit, typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-time': clockLimits.amountTaken(unit, typed)},
    limitsMet: {...amounts.limitsMet, time: limitOnTime(unit, typed)}
  }),
  addedTyped: (amounts, {typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-added': clockLimits.secondsAddedTaken(typed)},
    limitsMet: {...amounts.limitsMet, added: typed > clockLimits.mostSecondsAdded ? 'most' : 'none'}
  }),
  addressChanged: (amounts, {visit, shown, replaced}): AmountsTyped => {
    const moved = movedAway(amounts, visit, shown);
    return replaced ? writeLanded(amounts, visit, shown).orElse(moved) : moved;
  },
  writeStarted: (typed, {amounts}): AmountsTyped =>
    ({...typed, writesInFlight: [...typed.writesInFlight, amounts]}),
  limitsCleared: (amounts): AmountsTyped => ({...amounts, limitsMet: noLimits})
});

const change = actions.creatorsOf<AmountsTypedChange>();

const timeTyped = change('timeTyped');
const addedTyped = change('addedTyped');
const addressChanged = change('addressChanged');
const writeStarted = change('writeStarted');
const limitsCleared = change('limitsCleared');

const timeSaid = (limit: LimitOnTime): string => unions.caseOf(limit, {
  none: (): string => '',
  most: ({unit}): string =>
    `Lichess takes up to ${clockLimits.most[unit]} ${unit}, so this is set to ${clockLimits.most[unit]}.`,
  least: (): string => 'The shortest is 1.'
});

const addedSaid: Readonly<Record<LimitOnAdded, string>> = {
  none: '',
  most: `Lichess adds up to ${clockLimits.mostSecondsAdded} seconds a move, so this is set to ${clockLimits.mostSecondsAdded}.`
};

const limitsSaid = ({limitsMet: {time, added}}: AmountsTyped): string =>
  [timeSaid(time), addedSaid[added]].filter(said => has(said)).join(' ');

export const amountsTyped = {
  initial, reduce, timeTyped, addedTyped, writeStarted, addressChanged, limitsCleared, limitsSaid
};
