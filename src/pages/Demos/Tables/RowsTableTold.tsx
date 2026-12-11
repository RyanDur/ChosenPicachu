import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {toldTermLook} from './toldTermLook';
import {MeasuredAtTheGrab} from './MeasuredAtTheGrab';
import {MoveReported} from './MoveReported';
import './TableTold.css';

const ArrangementWithRowsHeld: FC = () => {
  const {arrangement} = useTableTold();
  return <><dt className={toldTermLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    rowsTold.arrangementWorded(arrangement)(useRowsTold())}</dd></>;
};

const RowsHanded: FC = () =>
  <><dt className={toldTermLook}>The order the read hands the table:</dt> <dd className="told-value">{
    rowsTold.handed(useRowsTold())}</dd></>;

export const RowsTableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementWithRowsHeld/>
    <RowsHanded/>
    <MeasuredAtTheGrab>nothing yet. Press a grip or a header.</MeasuredAtTheGrab>
    <MoveReported/>
  </dl>;
