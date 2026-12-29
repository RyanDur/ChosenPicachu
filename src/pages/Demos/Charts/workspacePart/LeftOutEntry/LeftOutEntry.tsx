import {FC} from 'react';
import {has} from '@ryandur/sand';
import {omissions} from './omissions';
import {useDesk} from '../../useDesk';
import {ResultNote} from '@pages/Demos/Exhibit';

export const LeftOutEntry: FC = () => {
  const {leftOut} = useDesk();
  return has(leftOut) && <ResultNote label="What the page left out:">{omissions.said(leftOut)}</ResultNote>;
};
