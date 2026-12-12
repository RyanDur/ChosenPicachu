import {FC, PropsWithChildren, useMemo} from 'react';
import {useControls} from '../Controls';
import {dials} from '../ReaderSettings';
import {OrderedRowsTable} from './Builds/OrderedRowsTable';
import {orderedRowsFrame} from './Builds/OrderedRowsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, TableFrameSource} from './Frame';
import {rowOrder} from './rowOrder';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';
import {useRowOrder} from './useRowOrder';

export const OrderedRowsTableInItsWorld: FC<PropsWithChildren> = ({children}) => {
  const rows = rowOrder.writtenFrom(useRowOrder().order);
  const readersChoices = useReadersChoices();
  const choices = useMemo(() => readersChoices.map(chose => ({...chose, rows})), [readersChoices, rows]);
  return dials.world(useControls().world, {
    react: () => <OrderedRowsTable>{children}</OrderedRowsTable>,
    vanilla: () => <TheReadersChoices value={choices}><TableFrameSource value={orderedRowsFrame}>
      <HearsTheFrame>
        <TableFrame><OrderedRowsTable>{children}</OrderedRowsTable></TableFrame>
        <AfterTheFrame>{children}</AfterTheFrame>
      </HearsTheFrame>
    </TableFrameSource></TheReadersChoices>
  });
};
