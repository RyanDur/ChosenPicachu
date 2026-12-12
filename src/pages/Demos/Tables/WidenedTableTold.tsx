import {FC} from 'react';
import {ArrangementWithRowsHeld} from './ArrangementWithRowsHeld';
import {RowsHanded} from './RowsHanded';
import {SharesHeld} from './SharesHeld';
import {MeasuredAtAColumnGrab} from './MeasuredAtAColumnGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const WidenedTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementWithRowsHeld/>
    <RowsHanded/>
    <SharesHeld/>
    <MeasuredAtAColumnGrab/>
    <MoveReported/>
  </dl>;
