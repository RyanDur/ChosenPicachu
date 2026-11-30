import {FC} from 'react';
import {has} from '@ryandur/sand';
import {omissions} from './omissions';
import {useDesk} from './useDesk';

export const LeftOutLine: FC = () => {
  const {leftOut} = useDesk();
  return has(leftOut) && <p className="paragraph">
    <strong className="bold">What the page left out:</strong> {omissions.said(leftOut)}
  </p>;
};
