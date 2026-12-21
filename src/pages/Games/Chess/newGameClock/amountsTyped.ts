import {has} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {ClockChoices, clockLimits, ClockUnit} from '../clock';

type LimitOnTime =
  | {readonly type: 'none'}
  | {readonly type: 'most'; readonly unit: ClockUnit}
  | {readonly type: 'least'};

type LimitOnAdded = 'none' | 'most';

type LimitsMet = {readonly time: LimitOnTime; readonly added: LimitOnAdded};

type AmountsTyped = {
  readonly visit: string;
  readonly unwritten?: Partial<Pick<ClockChoices, 'games-time' | 'games-added'>>;
  readonly limitsMet: LimitsMet;
};

type AmountsTypedChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly shown: ClockChoices}
  | {readonly type: 'limitsCleared'};

const noLimits: LimitsMet = {time: {type: 'none'}, added: 'none'};

const initial = (visit: string): AmountsTyped => ({visit, limitsMet: noLimits});

const limitOnTime = (unit: ClockUnit, typed: number): LimitOnTime => {
  if (typed > clockLimits.most[unit]) return {type: 'most', unit};
  return typed < 1 ? {type: 'least'} : noLimits.time;
};

const timeStillAt = (limit: LimitOnTime, shown: ClockChoices): boolean => unions.caseOf(limit, 'type', {
  none: (): boolean => false,
  most: ({unit}): boolean => shown['games-unit'] === unit && shown['games-time'] === clockLimits.most[unit],
  least: (): boolean => shown['games-time'] === 1
});

const limitsStillShown = ({time, added}: LimitsMet, shown: ClockChoices): LimitsMet => ({
  time: timeStillAt(time, shown) ? time : noLimits.time,
  added: shown['games-added'] === clockLimits.mostSecondsAdded ? added : noLimits.added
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
  addressChanged: (amounts, {visit, shown}): AmountsTyped =>
    ({visit, limitsMet: limitsStillShown(amounts.limitsMet, shown)}),
  limitsCleared: (amounts): AmountsTyped => ({...amounts, limitsMet: noLimits})
});

const timeTyped = (unit: ClockUnit, typed: number): AmountsTypedChange => ({type: 'timeTyped', unit, typed});
const addedTyped = (typed: number): AmountsTypedChange => ({type: 'addedTyped', typed});
const addressChanged = (visit: string, shown: ClockChoices): AmountsTypedChange =>
  ({type: 'addressChanged', visit, shown});
const limitsCleared = (): AmountsTypedChange => ({type: 'limitsCleared'});

const timeSaid = (limit: LimitOnTime): string => unions.caseOf(limit, 'type', {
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

export const amountsTyped = {initial, reduce, timeTyped, addedTyped, addressChanged, limitsCleared, limitsSaid};
