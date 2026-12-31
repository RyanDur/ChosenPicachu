import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChallengeInbox} from './useChallengeInbox';
import {inboxWords} from './inboxWords';

export const ChallengeArrival: FC = () => {
  const {held: {arrived}} = useChallengeInbox();
  return <output className="off-screen">
    {has(arrived) && <span key={arrived.id}>{inboxWords.sentBy(arrived)}.</span>}
  </output>;
};
