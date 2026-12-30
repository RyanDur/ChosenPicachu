import {FC, PropsWithChildren} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../../world';
import {ArrangedColumnsTable} from './ArrangedColumnsTable';
import {arrangedColumnsFrame} from './vanilla';
import {
  ReadyFrameGate, FrameReportProvider, FrameSourceContext, PendingFrameGate, ReaderChoicesContext, useAddressedChoices
} from '../../frame';
import {TableFrame} from '../../frame/TableFrame';

export const ArrangedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const choices = useAddressedChoices();
  return worldBuild.of(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={arrangedColumnsFrame}>
      <FrameReportProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedColumnsTable>{children}</ArrangedColumnsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameReportProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
