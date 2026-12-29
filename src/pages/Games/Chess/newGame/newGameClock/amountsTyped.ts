import {has, is, Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {ClockUnit} from '@components/chess/clock';
import {clockLimits} from '@components/lichess/clocks';
import {ClockChoices} from '../../chessAddress';

type LimitOnTime =
  | {readonly type: 'none'}
  | {readonly type: 'most'; readonly unit: ClockUnit}
  | {readonly type: 'least'};

type LimitOnAdded = 'none' | 'most';

type LimitsMet = {readonly time: LimitOnTime; readonly added: LimitOnAdded};

type Amounts = Partial<Pick<ClockChoices, 'games-time' | 'games-added'>>;

type AmountsTyped = {
  readonly visit: string;
  readonly timeBeforeTyping?: number;
  readonly unwritten?: Amounts;
  readonly writeInFlight?: Amounts;
  readonly limitsMet: LimitsMet;
};

type AmountsTypedChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number; readonly timeShown: number}
  | {readonly type: 'timeEmptied'}
  | {readonly type: 'fieldLeft'}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly shown: ClockChoices; readonly replaced: boolean}
  | {readonly type: 'writeStarted'; readonly sent: Amounts}
  | {readonly type: 'limitsCleared'};

const noLimits: LimitsMet = {time: {type: 'none'}, added: 'none'};

const initial = (visit: string): AmountsTyped => ({visit, limitsMet: noLimits});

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

const typedSince = (shown: ClockChoices, typed: Amounts): Maybe<Amounts> => {
  const since = amountNames.filter(name => not(isShownIn(shown, typed)(name)));
  return is(since.length)
    ? some(since.reduce((kept: Amounts, name): Amounts => ({...kept, [name]: typed[name]}), {}))
    : nothing();
};

const movedAway = ({limitsMet}: AmountsTyped, visit: string, shown: ClockChoices): AmountsTyped =>
  ({visit, limitsMet: limitsStillShown(limitsMet, shown)});

const writeLanded = (
  {timeBeforeTyping, unwritten, limitsMet}: AmountsTyped, visit: string, shown: ClockChoices
): AmountsTyped => {
  const kept = maybe(unwritten).mBind(typed => typedSince(shown, typed)).orElse(undefined);
  return {visit, timeBeforeTyping, unwritten: kept, limitsMet: limitsStillShown(limitsMet, {...shown, ...kept})};
};

const showsTheWrite = ({writeInFlight}: AmountsTyped, shown: ClockChoices): boolean =>
  maybe(writeInFlight).map(write => amountNames.every(isShownIn(shown, write))).orElse(false);

const reduce = reducers.from<AmountsTyped, AmountsTypedChange>({
  timeTyped: (amounts, {unit, typed, timeShown}): AmountsTyped => ({
    ...amounts,
    timeBeforeTyping: maybe(amounts.timeBeforeTyping).orElse(timeShown),
    unwritten: {...amounts.unwritten, 'games-time': clockLimits.amountTaken(unit, typed)},
    limitsMet: {...amounts.limitsMet, time: limitOnTime(unit, typed)}
  }),
  timeEmptied: (amounts): AmountsTyped => maybe(amounts.timeBeforeTyping).map((time): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-time': time},
    limitsMet: {...amounts.limitsMet, time: noLimits.time}
  })).orElse(amounts),
  fieldLeft: (amounts): AmountsTyped => ({...amounts, timeBeforeTyping: undefined}),
  addedTyped: (amounts, {typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-added': clockLimits.secondsAddedTaken(typed)},
    limitsMet: {...amounts.limitsMet, added: typed > clockLimits.mostSecondsAdded ? 'most' : 'none'}
  }),
  addressChanged: (amounts, {visit, shown, replaced}): AmountsTyped => replaced && showsTheWrite(amounts, shown)
    ? writeLanded(amounts, visit, shown)
    : movedAway(amounts, visit, shown),
  writeStarted: (amounts, {sent}): AmountsTyped => ({...amounts, writeInFlight: sent}),
  limitsCleared: (amounts): AmountsTyped => ({...amounts, limitsMet: noLimits})
});

const change = actions.creatorsOf<AmountsTypedChange>();

const timeTyped = change('timeTyped');
const timeEmptied = change('timeEmptied');
const fieldLeft = change('fieldLeft');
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
  initial, reduce, timeTyped, timeEmptied, fieldLeft, addedTyped, writeStarted, addressChanged, limitsCleared,
  limitsSaid
};
