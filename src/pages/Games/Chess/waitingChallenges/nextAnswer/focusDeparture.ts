import {actions, reducers} from '@components/store';

type FocusDeparture = {readonly leftFrom?: number};

type FocusDepartureChange =
  | {readonly type: 'handedOn'; readonly from: number}
  | {readonly type: 'given'};

const initial: FocusDeparture = {};

const change = actions.creatorsOf<FocusDepartureChange>();

export const focusDeparture = {
  initial,
  reduce: reducers.from<FocusDeparture, FocusDepartureChange>({
    handedOn: (_, {from}): FocusDeparture => ({leftFrom: from}),
    given: (): FocusDeparture => initial
  }),
  handedOn: change('handedOn'),
  given: change('given')
};
