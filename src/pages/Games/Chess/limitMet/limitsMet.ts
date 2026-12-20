import {unions} from '@components/unions';
import {clockLimits, ClockUnit} from '../clock';

export type LimitMet =
  | {readonly type: 'none'}
  | {readonly type: 'mostTime'; readonly unit: ClockUnit}
  | {readonly type: 'leastTime'}
  | {readonly type: 'mostAdded'};

export type LimitMetChange =
  | {readonly type: 'timeTyped'; readonly unit: ClockUnit; readonly typed: number}
  | {readonly type: 'addedTyped'; readonly typed: number}
  | {readonly type: 'cleared'};

const initial: LimitMet = {type: 'none'};

const reduce = (_: LimitMet, change: LimitMetChange): LimitMet => unions.caseOf(change, 'type', {
  timeTyped: ({unit, typed}): LimitMet => {
    if (typed > clockLimits.most[unit]) return {type: 'mostTime', unit};
    return typed < 1 ? {type: 'leastTime'} : initial;
  },
  addedTyped: ({typed}): LimitMet => typed > clockLimits.mostSecondsAdded ? {type: 'mostAdded'} : initial,
  cleared: (): LimitMet => initial
});

const timeTyped = (unit: ClockUnit, typed: number): LimitMetChange => ({type: 'timeTyped', unit, typed});
const addedTyped = (typed: number): LimitMetChange => ({type: 'addedTyped', typed});
const cleared = (): LimitMetChange => ({type: 'cleared'});

const said = (limitMet: LimitMet): string => unions.caseOf(limitMet, 'type', {
  none: (): string => '',
  mostTime: ({unit}): string =>
    `Lichess takes up to ${clockLimits.most[unit]} ${unit}, so this is set to ${clockLimits.most[unit]}.`,
  leastTime: (): string => 'The shortest is 1.',
  mostAdded: (): string =>
    `Lichess adds up to ${clockLimits.mostSecondsAdded} seconds a move, so this is set to ${clockLimits.mostSecondsAdded}.`
});

export const limitsMet = {initial, reduce, timeTyped, addedTyped, cleared, said};
