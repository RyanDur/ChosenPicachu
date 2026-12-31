import {has, is, Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {ClockUnit} from '@components/chess/clock';
import {clockLimits} from '@components/lichess/clocks';
import {ClockChoices} from '../../chessAddress';

type ReachedTimeLimit =
  | {readonly type: 'none'}
  | {readonly type: 'most'; readonly unit: ClockUnit}
  | {readonly type: 'least'};

type ReachedAddedLimit = 'none' | 'most';

type ReachedLimits = {readonly time: ReachedTimeLimit; readonly added: ReachedAddedLimit};

type Amounts = Partial<Pick<ClockChoices, 'games-time' | 'games-added'>>;

type AmountsDraft = {
  readonly visit: string;
  readonly timeBeforeTyping?: number;
  readonly unwritten?: Amounts;
  readonly writeInFlight?: Amounts;
  readonly reachedLimits: ReachedLimits;
};

type AmountsDraftChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number; readonly timeShown: number}
  | {readonly type: 'timeEmptied'}
  | {readonly type: 'fieldBlurred'}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly shown: ClockChoices; readonly replaced: boolean}
  | {readonly type: 'writeStarted'; readonly sent: Amounts}
  | {readonly type: 'limitsCleared'};

const noLimits: ReachedLimits = {time: {type: 'none'}, added: 'none'};

const initial = (visit: string): AmountsDraft => ({visit, reachedLimits: noLimits});

const limitOnTime = (unit: ClockUnit, typed: number): ReachedTimeLimit => {
  if (typed > clockLimits.most[unit]) return {type: 'most', unit};
  return typed < 1 ? {type: 'least'} : noLimits.time;
};

const timeStillAt = (limit: ReachedTimeLimit, shown: ClockChoices): boolean => unions.caseOf(limit, {
  none: (): boolean => false,
  most: ({unit}): boolean => shown['games-unit'] === unit && shown['games-time'] === clockLimits.most[unit],
  least: (): boolean => shown['games-time'] === 1
});

const limitsStillShown = ({time, added}: ReachedLimits, shown: ClockChoices): ReachedLimits => ({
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

const movedAway = ({reachedLimits}: AmountsDraft, visit: string, shown: ClockChoices): AmountsDraft =>
  ({visit, reachedLimits: limitsStillShown(reachedLimits, shown)});

const writeLanded = (
  {timeBeforeTyping, unwritten, reachedLimits}: AmountsDraft, visit: string, shown: ClockChoices
): AmountsDraft => {
  const kept = maybe(unwritten).mBind(typed => typedSince(shown, typed)).orElse(undefined);
  return {
    visit, timeBeforeTyping, unwritten: kept, reachedLimits: limitsStillShown(reachedLimits, {...shown, ...kept})
  };
};

const showsWrite = ({writeInFlight}: AmountsDraft, shown: ClockChoices): boolean =>
  maybe(writeInFlight).map(write => amountNames.every(isShownIn(shown, write))).orElse(false);

const reduce = reducers.from<AmountsDraft, AmountsDraftChange>({
  timeTyped: (amounts, {unit, typed, timeShown}): AmountsDraft => ({
    ...amounts,
    timeBeforeTyping: maybe(amounts.timeBeforeTyping).orElse(timeShown),
    unwritten: {...amounts.unwritten, 'games-time': clockLimits.amountTaken(unit, typed)},
    reachedLimits: {...amounts.reachedLimits, time: limitOnTime(unit, typed)}
  }),
  timeEmptied: (amounts): AmountsDraft => maybe(amounts.timeBeforeTyping).map((time): AmountsDraft => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-time': time},
    reachedLimits: {...amounts.reachedLimits, time: noLimits.time}
  })).orElse(amounts),
  fieldBlurred: (amounts): AmountsDraft => ({...amounts, timeBeforeTyping: undefined}),
  addedTyped: (amounts, {typed}): AmountsDraft => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-added': clockLimits.secondsAddedTaken(typed)},
    reachedLimits: {...amounts.reachedLimits, added: typed > clockLimits.mostSecondsAdded ? 'most' : 'none'}
  }),
  addressChanged: (amounts, {visit, shown, replaced}): AmountsDraft => replaced && showsWrite(amounts, shown)
    ? writeLanded(amounts, visit, shown)
    : movedAway(amounts, visit, shown),
  writeStarted: (amounts, {sent}): AmountsDraft => ({...amounts, writeInFlight: sent}),
  limitsCleared: (amounts): AmountsDraft => ({...amounts, reachedLimits: noLimits})
});

const change = actions.creatorsOf<AmountsDraftChange>();

const timeTyped = change('timeTyped');
const timeEmptied = change('timeEmptied');
const fieldBlurred = change('fieldBlurred');
const addedTyped = change('addedTyped');
const addressChanged = change('addressChanged');
const writeStarted = change('writeStarted');
const limitsCleared = change('limitsCleared');

const timeSaid = (limit: ReachedTimeLimit): string => unions.caseOf(limit, {
  none: (): string => '',
  most: ({unit}): string =>
    `Lichess takes up to ${clockLimits.most[unit]} ${unit}, so this is set to ${clockLimits.most[unit]}.`,
  least: (): string => 'The shortest is 1.'
});

const addedSaid: Readonly<Record<ReachedAddedLimit, string>> = {
  none: '',
  most: `Lichess adds up to ${clockLimits.mostSecondsAdded} seconds a move, so this is set to ${clockLimits.mostSecondsAdded}.`
};

const limitsSaid = ({reachedLimits: {time, added}}: AmountsDraft): string =>
  [timeSaid(time), addedSaid[added]].filter(said => has(said)).join(' ');

export const amountsDraft = {
  initial, reduce, timeTyped, timeEmptied, fieldBlurred, addedTyped, writeStarted, addressChanged, limitsCleared,
  limitsSaid
};
