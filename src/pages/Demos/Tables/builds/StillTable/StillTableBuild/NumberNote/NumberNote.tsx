import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {useSpokenWords} from './useSpokenWords';

export const NumberNote: FC = () =>
  <ResultNote label="A screen reader says:">{useSpokenWords().saidOr('press a number in the table.')}</ResultNote>;
