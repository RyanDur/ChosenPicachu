import {FC} from 'react';
import {ArrangementWithRowsHeld} from './ArrangementWithRowsHeld';
import {RowsHanded} from './RowsHanded';
import {MeasuredAtAnyGrab} from './MeasuredAtAnyGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const RowsTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementWithRowsHeld/>
    <RowsHanded/>
    <MeasuredAtAnyGrab/>
    <MoveReported/>
  </dl>;
