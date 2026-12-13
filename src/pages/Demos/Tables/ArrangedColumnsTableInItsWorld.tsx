import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './Builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './Builds/ArrangedColumnsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, TableFrameSource, UntilTheFrameStands} from './Frame';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';

export const ArrangedColumnsTableInItsWorld: FC<PropsWithChildren> = ({children}) => {
  const choices = useReadersChoices();
  return dials.world(useControls().world, {
    react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
    vanilla: () => <TheReadersChoices value={choices}><TableFrameSource value={arrangedColumnsFrame}>
      <HearsTheFrame>
        <TableFrame>
          <UntilTheFrameStands><ArrangedColumnsTable>{children}</ArrangedColumnsTable></UntilTheFrameStands>
          <AfterTheFrame>{children}</AfterTheFrame>
        </TableFrame>
      </HearsTheFrame>
    </TableFrameSource></TheReadersChoices>
  });
};
