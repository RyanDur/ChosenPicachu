import {FC} from 'react';
import {ArrangementNote} from './ArrangementNote';
import {RowsHanded} from './RowsHanded';
import {SharesHeld} from './SharesHeld';
import {ColumnGrabNote} from './ColumnGrabNote';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const WidenedTableTold: FC = () => <>
  <ArrangementNote/>
  <RowsHanded/>
  <SharesHeld/>
  <ColumnGrabNote/>
  <MoveReported/>
</>;
