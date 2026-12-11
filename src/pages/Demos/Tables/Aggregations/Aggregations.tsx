import {Explainer} from '@components/Explainer';
import {FC, PropsWithChildren, useEffect} from 'react';
import {EagerTable, TheEagerTableDealt, TheEagerTableHandlers} from '../Builds/EagerTable';
import {useControls} from '../../Controls';
import {AfterTheFrame, HearsTheFrame, liveFrame, TableFrame} from '../Frame';
import {marketReads} from '../../Market';
import {useMarketDispatch, useMarketRead} from '../../Market/Trading';
import {arrangements} from '@components/DragSortableTable/model';
import {useColumnsKept} from '../useColumnsKept';
import {TheReadersChoices} from '../theReadersChoices';
import {useReadersChoices} from '../useReadersChoices';
import '../Aggregations.css';
import '../ticking.css';
import {dials} from '../../ReaderSettings';

const LiveTable: FC<PropsWithChildren> = ({children}) => {
  const dispatch = useMarketDispatch();
  const orderKept = useColumnsKept();
  const columns = useMarketRead(marketReads.columns);
  const rows = useMarketRead(marketReads.rows);
  return <TheEagerTableHandlers value={{
    onColumnMoved: orderKept.moved,
    onColumnLanded: orderKept.landed,
    onSorted: ({column, direction}) => dispatch(arrangements.sorted(column, direction)),
    onRowMoved: ({row, to, standing}) => dispatch(arrangements.rowMoved(row, to, standing))
  }}>
    <TheEagerTableDealt value={{columns, rows}}>
      <EagerTable caption="Live totals by lookback">{children}</EagerTable>
    </TheEagerTableDealt>
  </TheEagerTableHandlers>;
};

export const Aggregations: FC<PropsWithChildren> = ({children}) => {
  const {world} = useControls();
  const choices = useReadersChoices();
  useEffect(() => liveFrame.prefetch(), []);

  return <section aria-label="live aggregations" className="aggregations ticking padded contained">
    {dials.world(world, {
      react: () => <LiveTable>{children}</LiveTable>,
      vanilla: () => <TheReadersChoices value={choices}><HearsTheFrame>
        <TableFrame><LiveTable>{children}</LiveTable></TableFrame>
        <AfterTheFrame>{children}</AfterTheFrame>
      </HearsTheFrame></TheReadersChoices>
    })}
    <Explainer>
      The stream folded into lookbacks, stretches of time measured back from the newest trade, one column per
      measure: how many trades arrived, the split of buys and sells, the bitcoin traded, the volume-weighted average
      price paid, and how far the price moved. Every cell updates as trades land. The grid never grows: no row or
      column is added or removed. Only the numbers change,
      and while a column is sorted, the rows reseat as their numbers do.
    </Explainer>
  </section>;
};
