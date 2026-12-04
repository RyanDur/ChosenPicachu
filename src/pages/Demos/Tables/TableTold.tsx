import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldLabelLook} from './toldLabelLook';

const ArrangementHeld: FC = () =>
  <p className="paragraph"><span className={toldLabelLook}>The arrangement the store holds:</span> {
    useTableTold().arrangement.join(', ')}</p>;

const MeasuredAtTheGrab: FC = () =>
  <p className="paragraph"><span className={toldLabelLook}>Measured at the grab:</span> {
    maybe(useTableTold().measured).map(tableTold.measured).orElse('nothing yet. Press a header.')}</p>;

const MoveReported: FC = () =>
  <p className="paragraph"><span className={toldLabelLook}>The move report, which a screen reader announces:</span> {
    maybe(useTableTold().report).orElse('nothing yet')}</p>;

export const TableTold: FC = () => <>
  <ArrangementHeld/>
  <MeasuredAtTheGrab/>
  <MoveReported/>
</>;
