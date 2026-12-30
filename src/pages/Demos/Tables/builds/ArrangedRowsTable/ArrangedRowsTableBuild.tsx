import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../worldBuild';
import {ArrangedRowsTable} from './ArrangedRowsTable';
import {arrangedRowsFrame} from './vanilla';
import {
  ReadyFrameGate, FrameFactsProvider, FrameSourceContext, PendingFrameGate, ReaderChoicesContext, useAddressedChoices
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
      <FrameFactsProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedRowsTable>{children}</ArrangedRowsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameFactsProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
