import {FC} from 'react';
import {useTableFacts} from './useTableFacts';
import {ResultNote} from '../../../Exhibit';
import {arrangementLabel} from './arrangementLabel';
import {ColumnGrabNote} from './ColumnGrabNote';
import {MoveReportNote} from './MoveReportNote';
import './TableNotes.css';

export const TableNotes: FC = () => <>
  <ResultNote className="told" label={arrangementLabel}>{useTableFacts().arrangement.join(', ')}</ResultNote>
  <ColumnGrabNote/>
  <MoveReportNote/>
</>;
