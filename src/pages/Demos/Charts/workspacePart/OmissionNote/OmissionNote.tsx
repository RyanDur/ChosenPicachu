import {FC} from 'react';
import {has} from '@ryandur/sand';
import {omissionWords} from './omissionWords';
import {useDesk} from '../../desk';
import {ResultNote} from '@pages/Demos/Exhibit';

export const OmissionNote: FC = () => {
  const {omissions} = useDesk();
  return has(omissions) && <ResultNote label="What the page left out:">{omissionWords.said(omissions)}</ResultNote>;
};
