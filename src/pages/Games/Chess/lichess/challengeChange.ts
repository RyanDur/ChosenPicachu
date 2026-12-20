type Sent = {readonly type: 'sent'; readonly id: string};
type Over = {readonly type: 'over'};

export type ChallengeChange = Sent | Over;

export const challengeChange = {
  sent: (id: string): Sent => ({type: 'sent', id}),
  over: (): Over => ({type: 'over'})
};
