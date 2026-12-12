import {FC} from 'react';
import {ArrangementWithRowsHeld} from './ArrangementWithRowsHeld';
import {RowsHanded} from './RowsHanded';
import {MeasuredAtTheGrab} from './MeasuredAtTheGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const RowsTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementWithRowsHeld/>
    <RowsHanded/>
    <MeasuredAtTheGrab of={['column', 'row']}>nothing yet. Press a grip or a header.</MeasuredAtTheGrab>
    <MoveReported/>
  </dl>;
