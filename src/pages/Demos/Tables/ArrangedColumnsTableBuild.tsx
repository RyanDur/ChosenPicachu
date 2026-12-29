import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './builds/ArrangedColumnsTable/vanilla';
import {ReadyFrameGate, FrameHeardProvider, TableFrameSource, PendingFrameGate} from './frame';
import {TableFrame} from './frame/TableFrame';
import {ReaderChoicesContext} from './readerChoicesContext';
import {useReaderChoices} from './useReaderChoices';

export const ArrangedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const choices = useReaderChoices();
  return dials.world(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <ReaderChoicesContext value={choices}><TableFrameSource value={arrangedColumnsFrame}>
      <FrameHeardProvider>
        <TableFrame>
          <PendingFrameGate><ArrangedColumnsTable>{children}</ArrangedColumnsTable></PendingFrameGate>
          <ReadyFrameGate>{children}</ReadyFrameGate>
        </TableFrame>
      </FrameHeardProvider>
    </TableFrameSource></ReaderChoicesContext>
  });
};
