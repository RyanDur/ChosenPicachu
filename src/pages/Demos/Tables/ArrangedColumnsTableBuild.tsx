import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './Builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './Builds/ArrangedColumnsTable/Vanilla';
import {FrameReady, HearsTheFrame, TableFrameSource, FramePending} from './Frame';
import {TableFrame} from './Frame/TableFrame';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';

export const ArrangedColumnsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const choices = useReadersChoices();
  return dials.world(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <TheReadersChoices value={choices}><TableFrameSource value={arrangedColumnsFrame}>
      <HearsTheFrame>
        <TableFrame>
          <FramePending><ArrangedColumnsTable>{children}</ArrangedColumnsTable></FramePending>
          <FrameReady>{children}</FrameReady>
        </TableFrame>
      </HearsTheFrame>
    </TableFrameSource></TheReadersChoices>
  });
};
