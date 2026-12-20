import {IncomingChallenge} from './challengeLines';

type Sent = {readonly type: 'sent'; readonly challenge: IncomingChallenge};
type Gone = {readonly type: 'gone'; readonly id: string};
type ListWhole = {readonly type: 'listWhole'};
type Dropped = {readonly type: 'dropped'};

export type WaitingChange = Sent | Gone | ListWhole | Dropped;

export const waitingChange = {
  sent: (challenge: IncomingChallenge): Sent => ({type: 'sent', challenge}),
  gone: (id: string): Gone => ({type: 'gone', id}),
  listWhole: (): ListWhole => ({type: 'listWhole'}),
  dropped: (): Dropped => ({type: 'dropped'})
};
