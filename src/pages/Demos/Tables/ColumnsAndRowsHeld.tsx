import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {ArrangementHeld} from './ArrangementHeld';

export const ColumnsAndRowsHeld: FC = () =>
  <ArrangementHeld>{rowsTold.heldWorded(useTableTold().arrangement)(useRowsTold())}</ArrangementHeld>;
