import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {tableFacts} from '../../tableFacts';
import {useTableFacts} from './useTableFacts';

export const ColumnSharesNote: FC = () =>
  <ResultNote className="told" label="The shares the table holds:">{
    tableFacts.said(useTableFacts()).sharesOr('none yet. The widths are the style sheet’s until a handle is focused or pressed.')
  }</ResultNote>;
