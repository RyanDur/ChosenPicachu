import {FC} from 'react';
import {has} from '@ryandur/sand';
import {omissions} from './omissions';
import {useDesk} from './useDesk';

export const LeftOutEntry: FC = () => {
  const {leftOut} = useDesk();
  return has(leftOut) && <>
    <dt className="desk-term bold">What the page left out:</dt> <dd className="desk-says">{omissions.said(leftOut)}</dd>
  </>;
};
