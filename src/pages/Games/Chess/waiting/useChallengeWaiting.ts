import {useContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '../lichess';
import {TheChallengeWaiting} from './theChallengeWaiting';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

type ChallengeWaiting = {
  readonly challenge: IncomingChallenge;
  readonly at: number;
  readonly isAsking: boolean;
  readonly isAcceptHeld: boolean;
  readonly said: string;
  readonly accepts: () => void;
  readonly declines: (reason?: DeclineReason) => void;
};

export const useChallengeWaiting = (): ChallengeWaiting => {
  const challenge = useContext(TheChallengeWaiting);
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
