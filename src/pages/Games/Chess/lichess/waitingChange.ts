import {actions} from '@components/store';
import {IncomingChallenge} from './challengeLines';

type Sent = {readonly type: 'sent'; readonly challenge: IncomingChallenge};
type Gone = {readonly type: 'gone'; readonly id: string};
type ListWhole = {readonly type: 'listWhole'};
type Dropped = {readonly type: 'dropped'};

export type WaitingChange = Sent | Gone | ListWhole | Dropped;

const change = actions.creatorsOf<WaitingChange>();

export const waitingChange = {
  sent: change('sent'),
  gone: change('gone'),
  listWhole: change('listWhole'),
  dropped: change('dropped')
};
