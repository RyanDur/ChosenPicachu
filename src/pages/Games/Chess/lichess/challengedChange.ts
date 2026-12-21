import {actions} from '@components/store';
type Sent = {readonly type: 'sent'; readonly id: string};
type Answered = {readonly type: 'answered'};
type Over = {readonly type: 'over'};

export type ChallengedChange = Sent | Answered | Over;

const change = actions.creatorsOf<ChallengedChange>();

export const challengedChange = {
  sent: change('sent'),
  answered: change('answered'),
  over: change('over')
};
