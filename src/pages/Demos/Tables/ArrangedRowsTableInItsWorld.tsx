import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {ArrangedRowsTable} from './Builds/ArrangedRowsTable';
import {arrangedRowsFrame} from './Builds/ArrangedRowsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, UntilTheFrameStands} from './Frame';
import {rowOrder} from './rowOrder';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';
import {useRowOrder} from './useRowOrder';

export const ArrangedRowsTableInItsWorld: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const readersChoices = useReadersChoices();
  const choices = useMemo(() => readersChoices.map(chose => ({...chose, rows})), [readersChoices, rows]);
  return dials.world(useControls().world, {
    react: () => <ArrangedRowsTable>{children}</ArrangedRowsTable>,
    vanilla: () => <TheReadersChoices value={choices}>
      <HearsTheFrame>
        <TableFrame build={arrangedRowsFrame}>
          <UntilTheFrameStands><ArrangedRowsTable>{children}</ArrangedRowsTable></UntilTheFrameStands>
          <AfterTheFrame>{children}</AfterTheFrame>
        </TableFrame>
      </HearsTheFrame>
    </TheReadersChoices>
  });
};
