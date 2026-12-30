import {FC, PropsWithChildren} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../worldBuild';
import {ArrangedColumnsTable} from './ArrangedColumnsTable';
import {arrangedColumnsFrame} from './vanilla';
import {
  ReadyFrameGate, FrameFactsProvider, FrameSourceContext, PendingFrameGate, ReaderChoicesContext, useAddressedChoices
} from '../../frame';
import {TableFrame} from '../../frame/TableFrame';

export const ArrangedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const choices = useAddressedChoices();
  return worldBuild.of(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={arrangedColumnsFrame}>
      <FrameFactsProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedColumnsTable>{children}</ArrangedColumnsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameFactsProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
