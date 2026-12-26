import {actions, reducers} from '@components/store';

export type BackAndForwardChange = {readonly type: 'went'};

const reduce = reducers.from<number, BackAndForwardChange>({
  went: (times): number => times + 1
});

const change = actions.creatorsOf<BackAndForwardChange>();

export const backAndForward = {initial: 0, reduce, went: change('went')};
