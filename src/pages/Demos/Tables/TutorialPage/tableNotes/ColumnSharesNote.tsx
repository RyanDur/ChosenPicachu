import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {toldByTheTable} from '../../toldByTheTable';
import {useTableTold} from './useTableTold';

export const ColumnSharesNote: FC = () =>
  <ResultNote className="told" label="The shares the table holds:">{
    toldByTheTable.said(useTableTold()).sharesOr('none yet. The widths are the style sheet’s until a handle is focused or pressed.')
  }</ResultNote>;
