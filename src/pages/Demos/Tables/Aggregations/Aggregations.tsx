import {Explainer} from '@components/Explainer';
import {FC, useEffect} from 'react';
import {EagerTable} from '../Builds/EagerTable';
import {useControls} from '../../Controls';
import {liveFrame, TableFrame} from '../Frame';
import {marketReads} from '../../Market';
import {useMarketDispatch, useMarketRead} from '../../Market/Trading';
import {arrangements} from '@components/DragSortableTable/model';
import '../Aggregations.css';

const LiveTable: FC = () => {
  const dispatch = useMarketDispatch();
  const columns = useMarketRead(marketReads.columns);
  const rows = useMarketRead(marketReads.rows);
  return <EagerTable caption="Live totals by lookback" columns={columns} rows={rows}
    onColumnMoved={({column, to}) => dispatch(arrangements.columnMoved(column, to))}
    onSorted={({column, direction}) => dispatch(arrangements.sorted(column, direction))}
    onRowMoved={({row, to, standing}) => dispatch(arrangements.rowMoved(row, to, standing))}/>;
};

export const Aggregations: FC = () => {
  const {world} = useControls();
  useEffect(() => liveFrame.prefetch(), []);

  return <section aria-label="live aggregations" className="aggregations padded contained">
    {world === 'vanilla'
      ? <TableFrame title={liveFrame.title} assembled={liveFrame.assembled}><LiveTable/></TableFrame>
      : <LiveTable/>}
    <Explainer>
      The stream folded into lookbacks, stretches of time measured back from the newest trade, one column per
      measure: how many trades arrived, the split of buys and sells, the bitcoin traded, the volume-weighted average
      price paid, and how far the price moved. Every cell updates as trades land. The grid never grows: no row or
      column is added or removed. Only the numbers change,
      and while a column is sorted, the rows reseat as their numbers do.
    </Explainer>
  </section>;
};
