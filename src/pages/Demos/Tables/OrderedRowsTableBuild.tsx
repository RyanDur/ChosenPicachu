import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useEffect, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {OrderedRowsTable} from './Builds/OrderedRowsTable';
import {orderedRowsFrame} from './Builds/OrderedRowsTable/Vanilla';
import {FrameReady, FrameHeardProvider, TableFrameSource, FramePending} from './Frame';
import {TableFrame} from './Frame/TableFrame';
import {orderedBy} from './orderedBy';
import {rowOrder} from './rowOrder';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useReadersChoices} from './useReadersChoices';
import {useOrderedBy} from './useOrderedBy';
import {useRowOrder} from './useRowOrder';

export const OrderedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const ordered = useOrderedBy().ordering.map(orderedBy.writtenFrom).orElse(undefined);
  const readersChoices = useReadersChoices();
  const choices = useMemo(() => readersChoices.map(chose => ({...chose, rows, ordered})),
    [readersChoices, rows, ordered]);
  useEffect(() => orderedRowsFrame.prefetch(), []);
  return <>
    {dials.world(useControls().world, {
      react: () => <OrderedRowsTable>{children}</OrderedRowsTable>,
      vanilla: () => <ReaderChoicesContext value={choices}><TableFrameSource value={orderedRowsFrame}>
        <FrameHeardProvider>
          <TableFrame>
            <FramePending><OrderedRowsTable>{children}</OrderedRowsTable></FramePending>
            <FrameReady>{children}</FrameReady>
          </TableFrame>
        </FrameHeardProvider>
      </TableFrameSource></ReaderChoicesContext>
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
