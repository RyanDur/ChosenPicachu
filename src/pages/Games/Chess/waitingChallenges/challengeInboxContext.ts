import {createContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '@components/lichess/challenges';
import {ChallengeInbox, challengeInbox} from './challengeInbox';

type HeldChallengeInbox = {
  readonly held: ChallengeInbox;
  readonly accepts: (challenge: IncomingChallenge) => void;
  readonly declines: (challenge: IncomingChallenge, reason?: DeclineReason) => void;
};

export const ChallengeInboxContext = createContext<HeldChallengeInbox>({
  held: challengeInbox.initial(), accepts: () => undefined, declines: () => undefined
});
