import {has, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {ClockChoices, clockLimits, ClockUnit} from '../clock';

type LimitOnTime =
  | {readonly type: 'none'}
  | {readonly type: 'most'; readonly unit: ClockUnit}
  | {readonly type: 'least'};

type LimitOnAdded = 'none' | 'most';

type LimitsMet = {readonly time: LimitOnTime; readonly added: LimitOnAdded};

export type TypedAmount = 'games-time' | 'games-added';

type Unwritten = Partial<Pick<ClockChoices, TypedAmount>>;

type AmountsTyped = {
  readonly visit: string;
  readonly unwritten?: Unwritten;
  readonly wrote?: Unwritten;
  readonly emptied: readonly TypedAmount[];
  readonly limitsMet: LimitsMet;
};

type AmountsTypedChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'amountEmptied'; readonly amount: TypedAmount}
  | {readonly type: 'fieldLeft'}
  | {readonly type: 'written'}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly shown: ClockChoices}
  | {readonly type: 'limitsCleared'};

const noLimits: LimitsMet = {time: {type: 'none'}, added: 'none'};

const initial = (visit: string): AmountsTyped => ({visit, emptied: [], limitsMet: noLimits});

const filledIn = (emptied: readonly TypedAmount[], amount: TypedAmount): readonly TypedAmount[] =>
  emptied.filter(left => left !== amount);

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

const typedAmounts: readonly TypedAmount[] = ['games-time', 'games-added'];

const isOwnWrite = ({wrote}: AmountsTyped, shown: ClockChoices): boolean => has(wrote)
  && typedAmounts.every(amount =>
    maybe(wrote[amount]).map(amountWritten => amountWritten === shown[amount]).orElse(true));

const nothingAdded = (amounts: AmountsTyped): AmountsTyped => ({
  ...amounts,
  unwritten: {...amounts.unwritten, 'games-added': 0},
  limitsMet: {...amounts.limitsMet, added: 'none'}
});

const theAddressesTime = ({unwritten, ...amounts}: AmountsTyped): AmountsTyped => ({
  ...amounts,
  ...maybe(unwritten?.['games-added']).map(added => ({unwritten: {'games-added': added}})).orElse({}),
  limitsMet: {...amounts.limitsMet, time: noLimits.time}
});

const emptiedCountsAs: Record<TypedAmount, (amounts: AmountsTyped) => AmountsTyped> = {
  'games-time': theAddressesTime,
  'games-added': nothingAdded
};

const reduce = reducers.from<AmountsTyped, AmountsTypedChange>({
  timeTyped: (amounts, {unit, typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-time': clockLimits.amountTaken(unit, typed)},
    emptied: filledIn(amounts.emptied, 'games-time'),
    limitsMet: {...amounts.limitsMet, time: limitOnTime(unit, typed)}
  }),
  addedTyped: (amounts, {typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-added': clockLimits.secondsAddedTaken(typed)},
    emptied: filledIn(amounts.emptied, 'games-added'),
    limitsMet: {...amounts.limitsMet, added: typed > clockLimits.mostSecondsAdded ? 'most' : 'none'}
  }),
  amountEmptied: (amounts, {amount}): AmountsTyped =>
    emptiedCountsAs[amount]({...amounts, emptied: [...filledIn(amounts.emptied, amount), amount]}),
  fieldLeft: (amounts): AmountsTyped => ({...amounts, emptied: []}),
  written: (amounts): AmountsTyped => ({...amounts, wrote: amounts.unwritten}),
  addressChanged: (amounts, {visit, shown}): AmountsTyped =>
    ({
      visit,
      emptied: isOwnWrite(amounts, shown) ? amounts.emptied : [],
      limitsMet: limitsStillShown(amounts.limitsMet, shown)
    }),
  limitsCleared: (amounts): AmountsTyped => ({...amounts, limitsMet: noLimits})
});

const change = actions.creatorsOf<AmountsTypedChange>();

const timeTyped = change('timeTyped');
const addedTyped = change('addedTyped');
const addressChanged = change('addressChanged');
const limitsCleared = change('limitsCleared');
const amountEmptied = change('amountEmptied');
const fieldLeft = change('fieldLeft');
const written = change('written');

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
  initial, reduce, timeTyped, addedTyped, amountEmptied, fieldLeft, written, addressChanged, limitsCleared, limitsSaid
};
