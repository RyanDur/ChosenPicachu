import {actions} from '@components/store';
type Identified = {readonly type: 'identified'; readonly id: string};
type Answered = {readonly type: 'answered'};
type Ended = {readonly type: 'ended'};

export type ChallengeAttemptChange = Identified | Answered | Ended;

const change = actions.creatorsOf<ChallengeAttemptChange>();

export const challengeAttemptChange = {
  identified: change('identified'),
  answered: change('answered'),
  ended: change('ended')
};
