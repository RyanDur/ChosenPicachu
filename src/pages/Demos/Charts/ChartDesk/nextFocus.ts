import {actions, reducers} from '@components/store';
import type {ChartKind} from '../../readerSettings';

export type HandedOnBy = 'key' | 'press';

export type NextFocused = {readonly kind: ChartKind; readonly handedOnBy: HandedOnBy};

type NextFocus = {readonly nextFocused?: NextFocused};

type NextFocusChange =
  | {readonly type: 'handedOn'; readonly nextFocused: NextFocused}
  | {readonly type: 'given'};

const initial: NextFocus = {};

const change = actions.creatorsOf<NextFocusChange>();

export const nextFocus = {
  initial,
  reduce: reducers.from<NextFocus, NextFocusChange>({
    handedOn: (_, {nextFocused}): NextFocus => ({nextFocused}),
    given: (): NextFocus => initial
  }),
  handedOn: change('handedOn'),
  given: change('given')
};
