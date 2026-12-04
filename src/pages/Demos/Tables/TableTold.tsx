import {FC, PropsWithChildren} from 'react';
import {useTableRead} from '@components/DragSortableTable';
import {tableReads, tableReports} from '@components/DragSortableTable/model';
import {marketReads} from '../Market';
import {useMarketRead} from '../Market/Trading';
import {tableTold} from './table-told';

const ToldLine: FC<PropsWithChildren<{label: string}>> = ({label, children}) =>
  <p className="paragraph"><span className="bold">{label}</span> {children}</p>;

const ArrangementHeld: FC = () =>
  <ToldLine label="The arrangement the store holds:">
    {useMarketRead(marketReads.columns).map(({name}) => name).join(', ')}
  </ToldLine>;

const MeasuredAtTheGrab: FC = () =>
  <ToldLine label="Measured at the grab:">
    {useTableRead(tableReads.surveyAtTheGrab).map(tableTold.measured).orElse('nothing yet. Press a header.')}
  </ToldLine>;

const MoveReported: FC = () =>
  <ToldLine label="The move report, which a screen reader announces:">
    {useTableRead(tableReads.report).map(tableReports.move).orElse('nothing yet')}
  </ToldLine>;

export const TableTold: FC = () => <>
  <ArrangementHeld/>
  <MeasuredAtTheGrab/>
  <MoveReported/>
</>;
