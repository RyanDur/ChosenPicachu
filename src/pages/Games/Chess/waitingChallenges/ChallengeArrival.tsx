import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChallengeInbox} from './useChallengeInbox';
import {challengeInbox} from './challengeInbox';

export const ChallengeArrival: FC = () => {
  const {held: {arrived}} = useChallengeInbox();
  return <output className="off-screen">
    {has(arrived) && <span key={arrived.id}>{challengeInbox.sentBy(arrived)}.</span>}
  </output>;
};
