import {FC} from 'react';
import {ResultNote} from '../../../Exhibit';
import {tableFacts} from '../../tableFacts';
import {useTableFacts} from './useTableFacts';

export const MoveReportNote: FC = () =>
  <ResultNote className="told" label="The move report, which a screen reader announces:">{
    tableFacts.said(useTableFacts()).reportOr('nothing yet')}</ResultNote>;
