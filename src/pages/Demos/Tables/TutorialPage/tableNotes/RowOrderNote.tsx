import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {rowsTold} from '../../rowsTold';
import {useRowsTold} from './useRowsTold';

export const RowOrderNote: FC = () =>
  <ResultNote className="told" label="The order the read hands the table:">{rowsTold.handedWorded(useRowsTold())}</ResultNote>;
