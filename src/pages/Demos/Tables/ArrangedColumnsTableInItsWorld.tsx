import {FC, PropsWithChildren} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './Builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './Builds/ArrangedColumnsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, TableFrameSource} from './Frame';
import './ArrangedColumnsTableInItsWorld.css';

export const ArrangedColumnsTableInItsWorld: FC<PropsWithChildren> = ({children}) => dials.world(useControls().world, {
  react: () =>
    <section aria-label="live aggregations" className="arranged-columns padded contained focus-ringed" tabIndex={0}>
      <ArrangedColumnsTable>{children}</ArrangedColumnsTable>
    </section>,
  vanilla: () =>
    <section aria-label="live aggregations" className="arranged-columns padded contained">
      <TableFrameSource value={arrangedColumnsFrame}>
        <HearsTheFrame>
          <TableFrame><ArrangedColumnsTable>{children}</ArrangedColumnsTable></TableFrame>
          <AfterTheFrame>{children}</AfterTheFrame>
        </HearsTheFrame>
      </TableFrameSource>
    </section>
});
