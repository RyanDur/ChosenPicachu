import {FC} from 'react';
import {ArrangementNote} from './ArrangementNote';
import {RowOrderNote} from './RowOrderNote';
import {GrabNote} from './GrabNote';
import {MoveReportNote} from './MoveReportNote';
import './TableNotes.css';

export const RowsNotes: FC = () => <>
  <ArrangementNote/>
  <RowOrderNote/>
  <GrabNote/>
  <MoveReportNote/>
</>;
