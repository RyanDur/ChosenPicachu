import {FC} from 'react';
import {ArrangementNote} from './ArrangementNote';
import {RowsHanded} from './RowsHanded';
import {GrabNote} from './GrabNote';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const RowsTableTold: FC = () => <>
  <ArrangementNote/>
  <RowsHanded/>
  <GrabNote/>
  <MoveReported/>
</>;
