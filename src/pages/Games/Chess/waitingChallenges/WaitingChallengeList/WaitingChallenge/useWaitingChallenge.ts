import {useContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '@components/lichess/challenges';
import {WaitingChallengeContext} from './waitingChallengeContext';
import {useWaiting} from '../../useWaiting';
import {waiting} from '../../waiting';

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
  const {held, accepts, declines} = useWaiting();
  const isAsking = waiting.isAsking(held, challenge.id);
  return {
    challenge,
    at: held.challenges.findIndex(({id}) => id === challenge.id),
    isAsking,
    isAcceptHeld: isAsking || waiting.waitsOnAnAccept(held),
    said: waiting.saidOf(held, challenge.id),
    accepts: () => accepts(challenge),
    declines: reason => declines(challenge, reason)
  };
};
