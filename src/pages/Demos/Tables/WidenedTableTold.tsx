import {FC} from 'react';
import {ArrangementWithRowsHeld} from './ArrangementWithRowsHeld';
import {RowsHanded} from './RowsHanded';
import {SharesHeld} from './SharesHeld';
import {MeasuredAtTheGrab} from './MeasuredAtTheGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const WidenedTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementWithRowsHeld/>
    <RowsHanded/>
    <SharesHeld/>
    <MeasuredAtTheGrab of={['column']}>nothing yet. Press a header.</MeasuredAtTheGrab>
    <MoveReported/>
  </dl>;
