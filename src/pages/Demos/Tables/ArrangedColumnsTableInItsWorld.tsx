import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './Builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './Builds/ArrangedColumnsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, TableFrameSource} from './Frame';

export const ArrangedColumnsTableInItsWorld: FC<PropsWithChildren> = ({children}) => dials.world(useControls().world, {
  react: () => <ArrangedColumnsTable>{children}</ArrangedColumnsTable>,
  vanilla: () => <TableFrameSource value={arrangedColumnsFrame}>
    <HearsTheFrame>
      <TableFrame><ArrangedColumnsTable>{children}</ArrangedColumnsTable></TableFrame>
      <AfterTheFrame>{children}</AfterTheFrame>
    </HearsTheFrame>
  </TableFrameSource>
});
