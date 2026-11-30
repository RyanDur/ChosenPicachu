import {FC} from 'react';
import {has} from '@ryandur/sand';
import {leftOutSaid} from './left-out-said';
import {useDesk} from './useDesk';

export const LeftOutLine: FC = () => {
  const {leftOut} = useDesk();
  return has(leftOut) && <p className="paragraph">
    <strong className="bold">What the page left out:</strong> {leftOutSaid(leftOut)}
  </p>;
};
