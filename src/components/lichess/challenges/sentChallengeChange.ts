import {actions} from '@components/store';
type Identified = {readonly type: 'identified'; readonly id: string};
type Answered = {readonly type: 'answered'};
type Ended = {readonly type: 'ended'};

export type SentChallengeChange = Identified | Answered | Ended;

const change = actions.creatorsOf<SentChallengeChange>();

export const sentChallengeChange = {
  identified: change('identified'),
  answered: change('answered'),
  ended: change('ended')
};
