import {actions, reducers} from '@components/store';
import type {ChartKind} from '../chartKinds';

export type HandOffCause = 'key' | 'press';

export type ChartHandOff = {readonly kind: ChartKind; readonly cause: HandOffCause};

type NextFocus = {readonly handOff?: ChartHandOff};

type NextFocusChange =
  | {readonly type: 'handedOn'; readonly handOff: ChartHandOff}
  | {readonly type: 'given'};

const initial: NextFocus = {};

const change = actions.creatorsOf<NextFocusChange>();

export const nextFocus = {
  initial,
  reduce: reducers.from<NextFocus, NextFocusChange>({
    handedOn: (_, {handOff}): NextFocus => ({handOff}),
    given: (): NextFocus => initial
  }),
  handedOn: change('handedOn'),
  given: change('given')
};
