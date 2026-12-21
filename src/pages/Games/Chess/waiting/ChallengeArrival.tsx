import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

export const ChallengeArrival: FC = () => {
  const {held: {arrived}} = useWaiting();
  return <output className="off-screen">
    {has(arrived) && <span key={arrived.id}>{waiting.sentBy(arrived)}.</span>}
  </output>;
};
