import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedRowsTable} from './Builds/ArrangedRowsTable';
import {arrangedRowsFrame} from './Builds/ArrangedRowsTable/Vanilla';
import {FrameReady, HearsTheFrame, TableFrameSource, FramePending} from './Frame';
import {TableFrame} from './Frame/TableFrame';
import {rowOrder} from './rowOrder';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';
import {useRowOrder} from './useRowOrder';

export const ArrangedRowsTableBuild: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const readersChoices = useReadersChoices();
  const choices = useMemo(() => readersChoices.map(chose => ({...chose, rows})), [readersChoices, rows]);
  return dials.world(useControls().world, {
    react: () => <ArrangedRowsTable>{children}</ArrangedRowsTable>,
    vanilla: () => <TheReadersChoices value={choices}><TableFrameSource value={arrangedRowsFrame}>
      <HearsTheFrame>
        <TableFrame>
          <FramePending><ArrangedRowsTable>{children}</ArrangedRowsTable></FramePending>
          <FrameReady>{children}</FrameReady>
        </TableFrame>
      </HearsTheFrame>
    </TableFrameSource></TheReadersChoices>
  });
};
