import {useContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '@components/lichess/challenges';
import {WaitingChallengeContext} from './waitingChallengeContext';
import {useChallengeInbox} from '../../useChallengeInbox';
import {challengeInbox} from '../../challengeInbox';
import {inboxWords} from '../../inboxWords';

type AnswerableChallenge = {
  readonly challenge: IncomingChallenge;
  readonly at: number;
  readonly isAsking: boolean;
  readonly isAcceptHeld: boolean;
  readonly said: string;
  readonly accepts: () => void;
  readonly declines: (reason?: DeclineReason) => void;
};

export const useWaitingChallenge = (): AnswerableChallenge => {
  const challenge = useContext(WaitingChallengeContext);
  const {held, accepts, declines} = useChallengeInbox();
  const isAsking = challengeInbox.isAsking(held, challenge.id);
  return {
    challenge,
    at: held.challenges.findIndex(({id}) => id === challenge.id),
    isAsking,
    isAcceptHeld: isAsking || challengeInbox.waitsOnAccept(held),
    said: challengeInbox.standingOf(held, challenge.id).map(inboxWords.standing).orElse(''),
    accepts: () => accepts(challenge),
    declines: reason => declines(challenge, reason)
  };
};
