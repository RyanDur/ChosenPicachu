import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useEffect, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {WidenedColumnsTable} from './builds/WidenedColumnsTable';
import {widenedColumnsFrame} from './builds/WidenedColumnsTable/vanilla';
import {ReadyFrameContent, FrameHeardProvider, TableFrameSource, PendingFrameContent} from './frame';
import {TableFrame} from './frame/TableFrame';
import {orderedBy} from './orderedBy';
import {rowOrder} from './rowOrder';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useReaderChoices} from './useReaderChoices';
import {useOrderedBy} from './useOrderedBy';
import {useRowOrder} from './useRowOrder';
import {columnShares} from './columnShares';
import {useColumnShares} from './useColumnShares';

export const WidenedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const ordered = useOrderedBy().ordering.map(orderedBy.writtenFrom).orElse(undefined);
  const shares = useColumnShares().given.map(columnShares.writtenFrom).orElse(undefined);
  const readerChoices = useReaderChoices();
  const choices = useMemo(() => readerChoices.map(chose => ({...chose, rows, ordered, shares})),
    [readerChoices, rows, ordered, shares]);
  useEffect(() => widenedColumnsFrame.prefetch(), []);
  return <>
    {dials.world(useControls().world, {
      react: () => <WidenedColumnsTable>{children}</WidenedColumnsTable>,
      vanilla: () => <ReaderChoicesContext value={choices}><TableFrameSource value={widenedColumnsFrame}>
        <FrameHeardProvider>
          <TableFrame>
            <PendingFrameContent><WidenedColumnsTable>{children}</WidenedColumnsTable></PendingFrameContent>
            <ReadyFrameContent>{children}</ReadyFrameContent>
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
