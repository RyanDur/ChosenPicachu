import {FC} from 'react';
import {HeldOrderNote} from './HeldOrderNote';
import {GrabNote} from './GrabNote';
import {MoveReportNote} from './MoveReportNote';
import './TableNotes.css';

export const MovedRowsNotes: FC = () => <>
  <HeldOrderNote/>
  <GrabNote/>
  <MoveReportNote/>
</>;
