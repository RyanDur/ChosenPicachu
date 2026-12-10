import {FC, PropsWithChildren} from 'react';
import {arrangements} from '@components/DragSortableTable/model';
import {useControls} from '../Controls';
import {marketReads} from '../Market';
import {useMarketDispatch, useMarketRead} from '../Market/Trading';
import {dials} from '../ReaderSettings';
import {ArrangedColumnsTable} from './Builds/ArrangedColumnsTable';
import {arrangedColumnsFrame} from './Builds/ArrangedColumnsTable/Vanilla';
import {AfterTheFrame, HearsTheFrame, TableFrame, TableFrameSource} from './Frame';
import './ArrangedColumnsTableInItsWorld.css';

const MarketArrangedColumnsTable: FC<PropsWithChildren> = ({children}) => {
  const dispatch = useMarketDispatch();
  return <ArrangedColumnsTable columns={useMarketRead(marketReads.columns)} rows={useMarketRead(marketReads.rows)}
    onColumnMoved={({column, to}) => dispatch(arrangements.columnMoved(column, to))}>
    {children}
  </ArrangedColumnsTable>;
};

export const ArrangedColumnsTableInItsWorld: FC<PropsWithChildren> = ({children}) =>
  <section aria-label="live aggregations" className="arranged-columns padded contained focus-ringed" tabIndex={0}>
    {dials.world(useControls().world, {
      react: () => <MarketArrangedColumnsTable>{children}</MarketArrangedColumnsTable>,
      vanilla: () => <TableFrameSource value={arrangedColumnsFrame}>
        <HearsTheFrame>
          <TableFrame><MarketArrangedColumnsTable>{children}</MarketArrangedColumnsTable></TableFrame>
          <AfterTheFrame>{children}</AfterTheFrame>
        </HearsTheFrame>
      </TableFrameSource>
    })}
  </section>;
