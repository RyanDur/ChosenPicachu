type LineHeard = {readonly type: 'lineHeard'};
type Sent = {readonly type: 'sent'; readonly id: string};
type Over = {readonly type: 'over'};

export type ChallengeChange = LineHeard | Sent | Over;

export const challengeChange = {
  lineHeard: (): LineHeard => ({type: 'lineHeard'}),
  sent: (id: string): Sent => ({type: 'sent', id}),
  over: (): Over => ({type: 'over'})
};
