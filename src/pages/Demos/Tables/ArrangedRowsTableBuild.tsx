import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedRowsTable} from './Builds/ArrangedRowsTable';
import {arrangedRowsFrame} from './Builds/ArrangedRowsTable/Vanilla';
import {FrameReady, FrameHeardProvider, TableFrameSource, FramePending} from './Frame';
import {TableFrame} from './Frame/TableFrame';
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
          <FramePending><ArrangedRowsTable>{children}</ArrangedRowsTable></FramePending>
          <FrameReady>{children}</FrameReady>
        </TableFrame>
      </FrameHeardProvider>
    </TableFrameSource></ReaderChoicesContext>
  });
};
