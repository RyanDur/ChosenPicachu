import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';
import {MeasuredAtAColumnGrab} from './MeasuredAtAColumnGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

const ArrangementHeld: FC = () =>
  <><dt className={toldTermLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    useTableTold().arrangement.join(', ')}</dd></>;

export const TableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementHeld/>
    <MeasuredAtAColumnGrab/>
    <MoveReported/>
  </dl>;
