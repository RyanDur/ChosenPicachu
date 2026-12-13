import {FC} from 'react';
import {ResultNote} from '../Exhibit';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';

export const RowsHanded: FC = () =>
  <ResultNote className="told" label="The order the read hands the table:">{rowsTold.handedWorded(useRowsTold())}</ResultNote>;
