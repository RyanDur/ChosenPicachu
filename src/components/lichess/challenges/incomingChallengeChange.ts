import {actions} from '@components/store';
import {IncomingChallenge} from './challengeLines';

type Sent = {readonly type: 'sent'; readonly challenge: IncomingChallenge};
type Gone = {readonly type: 'gone'; readonly id: string};
type ListCompleted = {readonly type: 'listCompleted'};
type Dropped = {readonly type: 'dropped'};

export type IncomingChallengeChange = Sent | Gone | ListCompleted | Dropped;

const change = actions.creatorsOf<IncomingChallengeChange>();

export const incomingChallengeChange = {
  sent: change('sent'),
  gone: change('gone'),
  listCompleted: change('listCompleted'),
  dropped: change('dropped')
};
