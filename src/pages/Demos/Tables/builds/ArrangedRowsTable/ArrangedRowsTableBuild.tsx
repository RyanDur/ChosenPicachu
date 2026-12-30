import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../../world';
import {ArrangedRowsTable} from './ArrangedRowsTable';
import {arrangedRowsFrame} from './vanilla';
import {
  ReadyFrameGate, FrameReportProvider, FrameSourceContext, PendingFrameGate, ReaderChoicesContext, useAddressedChoices
} from '../../frame';
import {TableFrame} from '../../frame/TableFrame';
import {rowOrder} from '../../rowOrder';
import {useRowOrder} from '../../keptArrangement';

export const ArrangedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const addressedChoices = useAddressedChoices();
  const choices = useMemo(() => addressedChoices.map(chose => ({...chose, rows})), [addressedChoices, rows]);
  return worldBuild.of(useControls().world, {
    react: () => <ArrangedRowsTable>{children}</ArrangedRowsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={arrangedRowsFrame}>
      <FrameReportProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedRowsTable>{children}</ArrangedRowsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameReportProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
