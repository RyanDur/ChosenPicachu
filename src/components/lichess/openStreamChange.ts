import {actions} from '@components/store';
type LineHeard = {readonly type: 'lineHeard'};
type Settled = {readonly type: 'settled'};
type Dropped = {readonly type: 'dropped'};
type Finished = {readonly type: 'finished'};

export type OpenStreamChange = LineHeard | Settled | Dropped | Finished;

const change = actions.creatorsOf<OpenStreamChange>();

export const openStreamChange = {
  lineHeard: change('lineHeard'),
  settled: change('settled'),
  dropped: change('dropped'),
  finished: change('finished')
};
