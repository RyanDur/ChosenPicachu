import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {toldByTheTable} from '../../toldByTheTable';
import {useTableTold} from './useTableTold';

export const MoveReportNote: FC = () =>
  <ResultNote className="told" label="The move report, which a screen reader announces:">{
    toldByTheTable.said(useTableTold()).reportOr('nothing yet')}</ResultNote>;
