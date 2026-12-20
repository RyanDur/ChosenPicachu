type Sent = {readonly type: 'sent'; readonly id: string};
type Answered = {readonly type: 'answered'};
type Over = {readonly type: 'over'};

export type ChallengeChange = Sent | Answered | Over;

export const challengeChange = {
  sent: (id: string): Sent => ({type: 'sent', id}),
  answered: (): Answered => ({type: 'answered'}),
  over: (): Over => ({type: 'over'})
};
