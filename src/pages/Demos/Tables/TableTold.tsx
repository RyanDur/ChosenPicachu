import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';
import {MeasuredAtTheGrab} from './MeasuredAtTheGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

const ArrangementHeld: FC = () =>
  <><dt className={toldTermLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    useTableTold().arrangement.join(', ')}</dd></>;

export const TableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementHeld/>
    <MeasuredAtTheGrab of={['column']}>nothing yet. Press a header.</MeasuredAtTheGrab>
    <MoveReported/>
  </dl>;
