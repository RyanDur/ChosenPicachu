import {FC} from 'react';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

export const ChallengeArrival: FC = () =>
  <output className="off-screen">{waiting.arrivalSaid(useWaiting().held)}</output>;
