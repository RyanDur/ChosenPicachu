import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../controls';
import {dials} from '../readerSettings';
import {ArrangedRowsTable} from './builds/ArrangedRowsTable';
import {arrangedRowsFrame} from './builds/ArrangedRowsTable/vanilla';
import {ReadyFrameGate, FrameHeardProvider, TableFrameSource, PendingFrameGate} from './frame';
import {TableFrame} from './frame/TableFrame';
import {rowOrder} from './rowOrder';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useReaderChoices} from './useReaderChoices';
import {useRowOrder} from './useRowOrder';

export const ArrangedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const readerChoices = useReaderChoices();
  const choices = useMemo(() => readerChoices.map(chose => ({...chose, rows})), [readerChoices, rows]);
  return dials.world(useControls().world, {
    react: () => <ArrangedRowsTable>{children}</ArrangedRowsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><TableFrameSource value={arrangedRowsFrame}>
      <FrameHeardProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedRowsTable>{children}</ArrangedRowsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameHeardProvider>
    </TableFrameSource></ReaderChoicesContext>
  });
};
