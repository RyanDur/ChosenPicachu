import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../readerSettings/useControls';
import {worldBuild} from './world';
import {ArrangedRowsTable} from './builds/ArrangedRowsTable';
import {arrangedRowsFrame} from './builds/ArrangedRowsTable/vanilla';
import {ReadyFrameGate, FrameHeardProvider, FrameSourceContext, PendingFrameGate} from './frame';
import {TableFrame} from './frame/TableFrame';
import {rowOrder} from './rowOrder';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useAddressedChoices} from './useAddressedChoices';
import {useRowOrder} from './keptArrangement';

export const ArrangedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const addressedChoices = useAddressedChoices();
  const choices = useMemo(() => addressedChoices.map(chose => ({...chose, rows})), [addressedChoices, rows]);
  return worldBuild.of(useControls().world, {
    react: () => <ArrangedRowsTable>{children}</ArrangedRowsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={arrangedRowsFrame}>
      <FrameHeardProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedRowsTable>{children}</ArrangedRowsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameHeardProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
