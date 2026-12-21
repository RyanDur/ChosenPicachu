import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {TheChallengeWaiting} from './theChallengeWaiting';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

export const ChallengeWaiting: FC<PropsWithChildren<{readonly id: string}>> = ({id, children}) => {
  const challenge = maybe(useWaiting().held.challenges.find(heard => heard.id === id)).orElse(waiting.noChallenge);
  return <TheChallengeWaiting.Provider value={challenge}>{children}</TheChallengeWaiting.Provider>;
};
