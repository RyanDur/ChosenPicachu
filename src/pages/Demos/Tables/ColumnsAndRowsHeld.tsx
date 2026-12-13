import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {ResultNote} from '../Exhibit';
import {arrangementLabel} from './arrangementLabel';

export const ColumnsAndRowsHeld: FC = () =>
  <ResultNote className="told" label={arrangementLabel}>{rowsTold.heldWorded(useTableTold().arrangement)(useRowsTold())}</ResultNote>;
