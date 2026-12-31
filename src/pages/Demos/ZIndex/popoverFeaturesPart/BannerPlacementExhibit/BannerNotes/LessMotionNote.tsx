import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ResultLine} from '@pages/Demos/Exhibit';
import {useChosenBanner} from '../useChosenBanner';

export const LessMotionNote: FC = () => {
  const {from, goes, room} = useChosenBanner();
  return (has(from) || (has(goes) && has(room))) &&
    <ResultLine label="For a reader who asks for less motion:">inside @media (prefers-reduced-motion: reduce) we set
      the durations{has(goes) && has(room) && ' and the delays'} to 0s, and the banner opens in place.</ResultLine>;
};
