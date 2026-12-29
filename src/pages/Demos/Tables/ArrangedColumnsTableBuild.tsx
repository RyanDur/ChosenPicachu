import {FC, PropsWithChildren} from 'react';
import {useControls} from '../readerSettings/useControls';
import {worldBuild} from './world';
import {ArrangedColumnsTable} from './builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './builds/ArrangedColumnsTable/vanilla';
import {ReadyFrameGate, FrameHeardProvider, FrameSourceContext, PendingFrameGate} from './frame';
import {TableFrame} from './frame/TableFrame';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useAddressedChoices} from './useAddressedChoices';

export const ArrangedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const choices = useAddressedChoices();
  return worldBuild.of(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><FrameSourceContext value={arrangedColumnsFrame}>
      <FrameHeardProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedColumnsTable>{children}</ArrangedColumnsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameHeardProvider>
    </FrameSourceContext></ReaderChoicesContext>
  });
};
