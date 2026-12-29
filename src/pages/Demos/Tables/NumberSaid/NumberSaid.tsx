import {FC} from 'react';
import {ResultNote} from '../../Exhibit';
import {useWordsSaid} from './useWordsSaid';

export const NumberSaid: FC = () =>
  <ResultNote label="A screen reader says:">{useWordsSaid().saidOr('press a number in the table.')}</ResultNote>;
