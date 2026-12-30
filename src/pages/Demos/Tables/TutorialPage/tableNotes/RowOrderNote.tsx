import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {rowsFacts} from '../../tableFacts';
import {useRowsFacts} from './useRowsFacts';

export const RowOrderNote: FC = () =>
  <ResultNote className="told" label="The order the read hands the table:">{rowsFacts.handedWorded(useRowsFacts())}</ResultNote>;
