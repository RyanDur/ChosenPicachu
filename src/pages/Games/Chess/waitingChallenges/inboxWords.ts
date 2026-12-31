import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {DeclineReason, IncomingChallenge} from '@components/lichess/challenges';
import type {AnswerOutcome, Standing} from './challengeInbox';

const nameOf = ({challenger}: IncomingChallenge, withoutOne: string): string => maybe(challenger).orElse(withoutOne);

const sentBy = (challenge: IncomingChallenge): string => `${nameOf(challenge, 'Another player')} challenges you`;

const counted = (count: number): string => count === 1 ? '1 challenge waiting' : `${count} challenges waiting`;

const reasonTold: Readonly<Record<DeclineReason, string>> = {
  later: '“maybe later”',
  tooFast: 'the clock is too fast for you',
  tooSlow: 'the clock is too slow for you'
};

const declinedSaid = (challenge: IncomingChallenge, reason?: DeclineReason): string => {
  const told = maybe(reason).map(given => `, and they were told ${reasonTold[given]}`).orElse('');
  return `You declined ${nameOf(challenge, 'another player')}’s challenge${told}.`;
};

const outcomeSaid = (held: AnswerOutcome): string => unions.caseOf(held, {
  declined: ({challenge, reason}): string => declinedSaid(challenge, reason),
  gone: ({challenge}): string => `${nameOf(challenge, 'Another player')}’s challenge is no longer there.`
});

const outcome = (held?: AnswerOutcome): string => maybe(held).map(outcomeSaid).orElse('');

const standingSaid: Readonly<Record<Standing, string>> = {
  asking: '',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer. Try again.'
};

const standing = (held: Standing): string => standingSaid[held];

export const inboxWords = {sentBy, counted, outcome, standing};
