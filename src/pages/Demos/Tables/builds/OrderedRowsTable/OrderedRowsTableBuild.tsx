import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useEffect, useMemo} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../../world';
import {OrderedRowsTable} from './OrderedRowsTable';
import {orderedRowsFrame} from './vanilla';
import {
  ReadyFrameGate, FrameReportProvider, FrameSourceContext, PendingFrameGate, ReaderChoicesContext, useAddressedChoices
} from '../../frame';
import {TableFrame} from '../../frame/TableFrame';
import {columnSort} from '../../ordering';
import {rowOrder} from '../../rowOrder';
import {useColumnSort, useRowOrder} from '../../keptArrangement';

export const OrderedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const ordered = useColumnSort().ordering.map(columnSort.writtenFrom).orElse(undefined);
  const addressedChoices = useAddressedChoices();
  const choices = useMemo(() => addressedChoices.map(chose => ({...chose, rows, ordered})),
    [addressedChoices, rows, ordered]);
  useEffect(() => orderedRowsFrame.prefetch(), []);
  return <>
    {worldBuild.of(useControls().world, {
      react: () => <OrderedRowsTable>{children}</OrderedRowsTable>,
      vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={orderedRowsFrame}>
        <FrameReportProvider>
          <TableFrame>
            <PendingFrameGate><OrderedRowsTable>{children}</OrderedRowsTable></PendingFrameGate>
            <ReadyFrameGate>{children}</ReadyFrameGate>
          </TableFrame>
        </FrameReportProvider>
      </FrameSourceContext></ReaderChoicesContext>
    })}
    <Explainer>
      The stream folded into lookbacks, stretches of time measured back from the newest trade, one column per
      measure: how many trades arrived, the split of buys and sells, the bitcoin traded, the volume-weighted average
      price paid, and how far the price moved. Every cell updates as trades land. The grid never grows: no row or
      column is added or removed. Only the numbers change,
      and while a column is sorted, the rows reseat as their numbers do.
    </Explainer>
  </>;
};
