import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {WaitingChallengeContext} from './waitingChallengeContext';
import {useChallengeInbox} from '../../useChallengeInbox';
import {challengeInbox} from '../../challengeInbox';

export const WaitingChallengeProvider: FC<PropsWithChildren<{readonly id: string}>> = ({id, children}) => {
  const challenge = maybe(useChallengeInbox().held.challenges.find(heard => heard.id === id))
    .orElse(challengeInbox.noChallenge);
  return <WaitingChallengeContext.Provider value={challenge}>{children}</WaitingChallengeContext.Provider>;
};
