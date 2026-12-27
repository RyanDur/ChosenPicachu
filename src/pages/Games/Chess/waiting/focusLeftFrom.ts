import {actions, reducers} from '@components/store';

type FocusLeftFrom = {readonly leftFrom?: number};

type FocusLeftFromChange =
  | {readonly type: 'handedOn'; readonly from: number}
  | {readonly type: 'given'};

const initial: FocusLeftFrom = {};

const change = actions.creatorsOf<FocusLeftFromChange>();

export const focusLeftFrom = {
  initial,
  reduce: reducers.from<FocusLeftFrom, FocusLeftFromChange>({
    handedOn: (_, {from}): FocusLeftFrom => ({leftFrom: from}),
    given: (): FocusLeftFrom => initial
  }),
  handedOn: change('handedOn'),
  given: change('given')
};
