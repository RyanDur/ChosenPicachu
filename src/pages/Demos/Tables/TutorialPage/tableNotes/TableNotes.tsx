import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {ResultNote} from '../../../Exhibit';
import {arrangementLabel} from './arrangementLabel';
import {ColumnGrabNote} from './ColumnGrabNote';
import {MoveReportNote} from './MoveReportNote';
import './TableNotes.css';

export const TableNotes: FC = () => <>
  <ResultNote className="told" label={arrangementLabel}>{useTableTold().arrangement.join(', ')}</ResultNote>
  <ColumnGrabNote/>
  <MoveReportNote/>
</>;
