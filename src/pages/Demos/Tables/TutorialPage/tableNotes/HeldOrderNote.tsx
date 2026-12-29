import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from '../../rowsTold';
import {useRowsTold} from './useRowsTold';
import {ResultNote} from '../../../Exhibit';
import {arrangementLabel} from './arrangementLabel';

export const HeldOrderNote: FC = () =>
  <ResultNote className="told" label={arrangementLabel}>{rowsTold.heldWorded(useTableTold().arrangement)(useRowsTold())}</ResultNote>;
