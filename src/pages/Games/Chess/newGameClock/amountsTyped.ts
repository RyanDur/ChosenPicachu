import {unions} from '@components/unions';
import {ClockChoices, clockLimits, ClockUnit} from '../clock';

type LimitMet =
  | {readonly type: 'none'}
  | {readonly type: 'mostTime'; readonly unit: ClockUnit}
  | {readonly type: 'leastTime'}
  | {readonly type: 'mostAdded'};

type AmountsTyped = {
  readonly visit: string;
  readonly unwritten?: Partial<Pick<ClockChoices, 'games-time' | 'games-added'>>;
  readonly limitMet: LimitMet;
};

type AmountsTypedChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'addressChanged'; readonly visit: string}
  | {readonly type: 'limitCleared'};

const noLimit: LimitMet = {type: 'none'};

const initial = (visit: string): AmountsTyped => ({visit, limitMet: noLimit});

const limitOnTime = (unit: ClockUnit, typed: number): LimitMet => {
  if (typed > clockLimits.most[unit]) return {type: 'mostTime', unit};
  return typed < 1 ? {type: 'leastTime'} : noLimit;
};

const reduce = (amounts: AmountsTyped, change: AmountsTypedChange): AmountsTyped => unions.caseOf(change, 'type', {
  timeTyped: ({unit, typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-time': clockLimits.amountTaken(unit, typed)},
    limitMet: limitOnTime(unit, typed)
  }),
  addedTyped: ({typed}): AmountsTyped => ({
    ...amounts,
    unwritten: {...amounts.unwritten, 'games-added': clockLimits.secondsAddedTaken(typed)},
    limitMet: typed > clockLimits.mostSecondsAdded ? {type: 'mostAdded'} : noLimit
  }),
  addressChanged: ({visit}): AmountsTyped => ({visit, limitMet: amounts.limitMet}),
  limitCleared: (): AmountsTyped => ({...amounts, limitMet: noLimit})
});

const timeTyped = (unit: ClockUnit, typed: number): AmountsTypedChange => ({type: 'timeTyped', unit, typed});
const addedTyped = (typed: number): AmountsTypedChange => ({type: 'addedTyped', typed});
const addressChanged = (visit: string): AmountsTypedChange => ({type: 'addressChanged', visit});
const limitCleared = (): AmountsTypedChange => ({type: 'limitCleared'});

const limitSaid = ({limitMet}: AmountsTyped): string => unions.caseOf(limitMet, 'type', {
  none: (): string => '',
  mostTime: ({unit}): string =>
    `Lichess takes up to ${clockLimits.most[unit]} ${unit}, so this is set to ${clockLimits.most[unit]}.`,
  leastTime: (): string => 'The shortest is 1.',
  mostAdded: (): string =>
    `Lichess adds up to ${clockLimits.mostSecondsAdded} seconds a move, so this is set to ${clockLimits.mostSecondsAdded}.`
});

export const amountsTyped = {initial, reduce, timeTyped, addedTyped, addressChanged, limitCleared, limitSaid};
