import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classNames} from '@components';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldLabelLook} from './toldLabelLook';
import './TableTold.css';

const termLook = classNames('told-term', toldLabelLook);

const ArrangementHeld: FC = () =>
  <><dt className={termLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    useTableTold().arrangement.join(', ')}</dd></>;

const MeasuredAtTheGrab: FC = () =>
  <><dt className={termLook}>Measured at the grab:</dt> <dd className="told-value">{
    maybe(useTableTold().measured).map(tableTold.measured).orElse('nothing yet. Press a header.')}</dd></>;

const MoveReported: FC = () =>
  <><dt className={termLook}>The move report, which a screen reader announces:</dt> <dd
    className="told-value">{maybe(useTableTold().report).orElse('nothing yet')}</dd></>;

export const TableTold: FC = () =>
  <dl className="told-pairs paragraph">
    <ArrangementHeld/>
    <MeasuredAtTheGrab/>
    <MoveReported/>
  </dl>;
