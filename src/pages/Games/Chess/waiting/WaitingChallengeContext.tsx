import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {TheWaitingChallenge} from './theWaitingChallenge';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

export const WaitingChallengeContext: FC<PropsWithChildren<{readonly id: string}>> = ({id, children}) => {
  const challenge = maybe(useWaiting().held.challenges.find(heard => heard.id === id)).orElse(waiting.noChallenge);
  return <TheWaitingChallenge.Provider value={challenge}>{children}</TheWaitingChallenge.Provider>;
};
