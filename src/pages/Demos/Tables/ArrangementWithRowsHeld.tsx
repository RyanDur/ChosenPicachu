import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {ArrangementHeld} from './ArrangementHeld';

export const ArrangementWithRowsHeld: FC = () =>
  <ArrangementHeld>{rowsTold.arrangementWorded(useTableTold().arrangement)(useRowsTold())}</ArrangementHeld>;
