import {FC} from 'react';
import {ArrangementNote} from './ArrangementNote';
import {RowOrderNote} from './RowOrderNote';
import {ColumnSharesNote} from './ColumnSharesNote';
import {ColumnGrabNote} from './ColumnGrabNote';
import {MoveReportNote} from './MoveReportNote';
import './TableNotes.css';

export const WidenedTableNotes: FC = () => <>
  <ArrangementNote/>
  <RowOrderNote/>
  <ColumnSharesNote/>
  <ColumnGrabNote/>
  <MoveReportNote/>
</>;
