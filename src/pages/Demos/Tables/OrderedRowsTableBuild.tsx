import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useEffect, useMemo} from 'react';
import {useControls} from '../readerSettings/useControls';
import {worldBuild} from './world';
import {OrderedRowsTable} from './builds/OrderedRowsTable';
import {orderedRowsFrame} from './builds/OrderedRowsTable/vanilla';
import {ReadyFrameGate, FrameHeardProvider, FrameSourceContext, PendingFrameGate} from './frame';
import {TableFrame} from './frame/TableFrame';
import {orderedBy} from './orderedBy';
import {rowOrder} from './rowOrder';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useAddressedChoices} from './useAddressedChoices';
import {useOrderedBy} from './useOrderedBy';
import {useRowOrder} from './useRowOrder';

export const OrderedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const ordered = useOrderedBy().ordering.map(orderedBy.writtenFrom).orElse(undefined);
  const addressedChoices = useAddressedChoices();
  const choices = useMemo(() => addressedChoices.map(chose => ({...chose, rows, ordered})),
    [addressedChoices, rows, ordered]);
  useEffect(() => orderedRowsFrame.prefetch(), []);
  return <>
    {worldBuild.of(useControls().world, {
      react: () => <OrderedRowsTable>{children}</OrderedRowsTable>,
      vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={orderedRowsFrame}>
        <FrameHeardProvider>
          <TableFrame>
            <PendingFrameGate><OrderedRowsTable>{children}</OrderedRowsTable></PendingFrameGate>
            <ReadyFrameGate>{children}</ReadyFrameGate>
          </TableFrame>
        </FrameHeardProvider>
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
