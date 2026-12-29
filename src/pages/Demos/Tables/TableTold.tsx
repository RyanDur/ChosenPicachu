import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {ResultNote} from '../Exhibit';
import {arrangementLabel} from './arrangementLabel';
import {ColumnGrabNote} from './ColumnGrabNote';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const TableTold: FC = () => <>
  <ResultNote className="told" label={arrangementLabel}>{useTableTold().arrangement.join(', ')}</ResultNote>
  <ColumnGrabNote/>
  <MoveReported/>
</>;
