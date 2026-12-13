import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {ArrangementHeld} from './ArrangementHeld';
import {MeasuredAtAColumnGrab} from './MeasuredAtAColumnGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const TableTold: FC = () => <>
  <ArrangementHeld>{useTableTold().arrangement.join(', ')}</ArrangementHeld>
  <MeasuredAtAColumnGrab/>
  <MoveReported/>
</>;
