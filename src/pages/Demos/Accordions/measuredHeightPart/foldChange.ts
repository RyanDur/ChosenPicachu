import {actions} from '@components/store';
export type Opened = {readonly type: 'opened'; readonly bar: string};
export type Closed = {readonly type: 'closed'; readonly bar: string};
export type AllClosed = {readonly type: 'allClosed'};

const change = actions.creatorsOf<Opened | Closed | AllClosed>();

export const foldChange = {
  opened: change('opened'),
  closed: change('closed'),
  allClosed: change('allClosed')
};
