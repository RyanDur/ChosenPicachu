import {FC} from 'react';
import {classes} from '@components';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {toldLabelLook} from './toldLabelLook';
import './TableTold.css';

const termLook = classes.of('told-term', toldLabelLook);

const ArrangementHeld: FC = () =>
  <><dt className={termLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    useTableTold().arrangement.join(', ')}</dd></>;

const ArrangementWithRowsHeld: FC = () => {
  const {arrangement} = useTableTold();
  return <><dt className={termLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    rowsTold.held(arrangement)(useRowsTold())}</dd></>;
};

const RowsHanded: FC = () =>
  <><dt className={termLook}>The order the read hands the table:</dt> <dd className="told-value">{
    rowsTold.handed(useRowsTold())}</dd></>;

const MeasuredAtTheGrab: FC<{pressed: string}> = ({pressed}) =>
  <><dt className={termLook}>Measured at the grab:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).measuredOr(`nothing yet. Press ${pressed}.`)}</dd></>;

const MoveReported: FC = () =>
  <><dt className={termLook}>The move report, which a screen reader announces:</dt> <dd
    className="told-value">{tableTold.said(useTableTold()).reportOr('nothing yet')}</dd></>;

type Told = {rows?: boolean};

export const TableTold: FC<Told> = ({rows = false}) =>
  <dl className="told-pairs paragraph">
    {rows ? <ArrangementWithRowsHeld/> : <ArrangementHeld/>}
    {rows && <RowsHanded/>}
    <MeasuredAtTheGrab pressed={rows ? 'a grip or a header' : 'a header'}/>
    <MoveReported/>
  </dl>;
