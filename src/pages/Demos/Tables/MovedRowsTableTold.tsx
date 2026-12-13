import {FC} from 'react';
import {ColumnsAndRowsHeld} from './ColumnsAndRowsHeld';
import {MeasuredAtAnyGrab} from './MeasuredAtAnyGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const MovedRowsTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ColumnsAndRowsHeld/>
    <MeasuredAtAnyGrab/>
    <MoveReported/>
  </dl>;
