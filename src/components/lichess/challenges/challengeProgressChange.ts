import {actions} from '@components/store';
type Sent = {readonly type: 'sent'; readonly id: string};
type Answered = {readonly type: 'answered'};
type Ended = {readonly type: 'ended'};

export type ChallengeProgressChange = Sent | Answered | Ended;

const change = actions.creatorsOf<ChallengeProgressChange>();

export const challengeProgressChange = {
  sent: change('sent'),
  answered: change('answered'),
  ended: change('ended')
};
