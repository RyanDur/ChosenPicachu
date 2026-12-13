import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {ResultNote} from '../Exhibit';
import {arrangementLabel} from './arrangementLabel';

export const ArrangementWithRowsHeld: FC = () =>
  <ResultNote label={arrangementLabel}>{
    rowsTold.arrangementWorded(useTableTold().arrangement)(useRowsTold())}</ResultNote>;
