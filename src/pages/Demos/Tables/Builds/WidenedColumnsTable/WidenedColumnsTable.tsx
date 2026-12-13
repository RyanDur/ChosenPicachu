import {FC, PropsWithChildren, useRef} from 'react';
import {maybe} from '@ryandur/sand';
import {Body, Cell, Column, DraggableColumn, DragSortable, Headers, lostHold, ResizeHandle, Row, RowHeader, SortMenu, useDragSortable} from '@components/DragSortableTable';
import {shares, tableReports, tableReads} from '@components/DragSortableTable/model';
import {cells, marketReads} from '../../../Market';
import {useMarketRead} from '../../../Market/Trading';
import {DirectionWord} from '../../DirectionWord';
import {useColumnsKept} from '../../useColumnsKept';
import {useOrderingKept} from '../../useOrderingKept';
import {useRowsKept} from '../../useRowsKept';
import {useSharesKept} from '../../useSharesKept';
import '../still-table.css';
import './widened-columns.css';
import '../../ticking.css';

export const WidenedColumnsTable: FC<PropsWithChildren> = ({children}) => {
  const orderingKept = useOrderingKept();
  const orderKept = useColumnsKept();
  const rowsKept = useRowsKept();
  const rows = useMarketRead(marketReads.rows);
  const sortable = useDragSortable(useMarketRead(marketReads.columns), cells.seated(rows));
  const aggregationsTable = useRef<HTMLTableElement>(null);
  const order = tableReads.order(sortable);
  const sharesKept = useSharesKept(sortable.dispatch, () =>
    maybe(aggregationsTable.current).map(table => shares.measuredFloors(order, table)).orElse({}));
  return <section aria-label="live aggregations" className="still-table widened-columns ticking contained focus-ringed" tabIndex={0}>
    <DragSortable value={sortable}>
      <table ref={aggregationsTable} id="live-aggregations" className={sortable.className}
        onPointerDownCapture={lostHold.takeOver(sortable.dispatch, sortable.now, sharesKept.resized)}>
        <caption className="off-screen">Live totals by lookback</caption>
        <thead>
          <Headers onColumnMoved={orderKept.moved} onColumnLanded={orderKept.landed}
            onSorted={orderingKept.sorted} onColumnResized={sharesKept.resized}>
            <Column column="lookback" className="lookback"><span className="ellipsis">lookback</span>
              <ResizeHandle column="lookback"/>
            </Column>
            <DraggableColumn column="trades" className="trades"><span className="ellipsis">trades</span>
              <SortMenu column="trades"/>
              <ResizeHandle column="trades"/>
            </DraggableColumn>
            <DraggableColumn column="buys" className="buys"><span className="ellipsis">buys</span>
              <SortMenu column="buys"/>
              <ResizeHandle column="buys"/>
            </DraggableColumn>
            <DraggableColumn column="sells" className="sells"><span className="ellipsis">sells</span>
              <SortMenu column="sells"/>
              <ResizeHandle column="sells"/>
            </DraggableColumn>
            <DraggableColumn column="volume" className="volume"><span className="ellipsis">volume</span>
              <SortMenu column="volume"/>
              <ResizeHandle column="volume"/>
            </DraggableColumn>
            <DraggableColumn column="vwap" className="vwap"><span className="ellipsis">vwap</span>
              <SortMenu column="vwap"/>
              <ResizeHandle column="vwap"/>
            </DraggableColumn>
            <Column column="change" className="change"><span className="ellipsis">change</span>
              <SortMenu column="change"/>
              <ResizeHandle column="change"/>
            </Column>
          </Headers>
        </thead>
        <Body onRowMoved={rowsKept.moved} onRowLanded={rowsKept.landed} onRowCarriedHome={rowsKept.carriedHome}>
          {rows.map(row => {
            const lookback = row.lookback.key;
            return <Row key={lookback}>
              <RowHeader column="lookback" row={lookback} label={row.lookback.display}/>
              <Cell column="trades" row={lookback} data-ticked={row.trades.ticked}>
                {row.trades.display}<DirectionWord>{row.trades.ticked}</DirectionWord>
              </Cell>
              <Cell column="buys" row={lookback} data-ticked={row.buys.ticked}>
                {row.buys.display}<DirectionWord>{row.buys.ticked}</DirectionWord>
              </Cell>
              <Cell column="sells" row={lookback} data-ticked={row.sells.ticked}>
                {row.sells.display}<DirectionWord>{row.sells.ticked}</DirectionWord>
              </Cell>
              <Cell column="volume" row={lookback} data-ticked={row.volume.ticked}>
                {row.volume.display}<DirectionWord>{row.volume.ticked}</DirectionWord>
              </Cell>
              <Cell column="vwap" row={lookback} data-ticked={row.vwap.ticked}>
                {row.vwap.display}<DirectionWord>{row.vwap.ticked}</DirectionWord>
              </Cell>
              <Cell column="change" row={lookback} data-ticked={row.change.ticked}>
                {row.change.display}<DirectionWord>{row.change.ticked}</DirectionWord>
              </Cell>
            </Row>;
          })}
        </Body>
      </table>
      {children}
      <output className="off-screen" htmlFor="live-aggregations" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
    </DragSortable>
  </section>;
};
