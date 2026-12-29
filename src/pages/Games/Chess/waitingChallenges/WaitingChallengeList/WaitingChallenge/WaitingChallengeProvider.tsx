import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {WaitingChallengeContext} from './waitingChallengeContext';
import {useWaiting} from '../../useWaiting';
import {waiting} from '../../waiting';

export const WaitingChallengeProvider: FC<PropsWithChildren<{readonly id: string}>> = ({id, children}) => {
  const challenge = maybe(useWaiting().held.challenges.find(heard => heard.id === id)).orElse(waiting.noChallenge);
  return <WaitingChallengeContext.Provider value={challenge}>{children}</WaitingChallengeContext.Provider>;
};
