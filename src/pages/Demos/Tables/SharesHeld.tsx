import {FC} from 'react';
import {ResultNote} from '../Exhibit';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';

export const SharesHeld: FC = () =>
  <ResultNote className="told" label="The shares the table holds:">{
    tableTold.said(useTableTold()).sharesOr('none yet. The widths are the style sheet’s until a handle is focused or pressed.')
  }</ResultNote>;
