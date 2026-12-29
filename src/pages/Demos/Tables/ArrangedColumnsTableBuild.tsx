import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './builds/ArrangedColumnsTable/vanilla';
import {ReadyFrameContent, FrameHeardProvider, TableFrameSource, PendingFrameContent} from './frame';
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
          <PendingFrameContent><ArrangedColumnsTable>{children}</ArrangedColumnsTable></PendingFrameContent>
          <ReadyFrameContent>{children}</ReadyFrameContent>
        </TableFrame>
      </FrameHeardProvider>
    </TableFrameSource></ReaderChoicesContext>
  });
};
