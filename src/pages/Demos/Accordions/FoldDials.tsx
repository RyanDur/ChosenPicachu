import {FC} from 'react';
import {FoldMotionDial} from './FoldMotionDial';
import {FoldTypeDial} from './FoldTypeDial';

export const FoldDials: FC = () =>
  <ul>
    <FoldTypeDial/>
    <FoldMotionDial/>
  </ul>;
