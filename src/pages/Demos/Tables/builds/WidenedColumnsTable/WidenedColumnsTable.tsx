import {FC, PropsWithChildren} from 'react';
import {Body, Cell, Column, DraggableColumn, Headers, Row, SortMenu, Table} from '@components/DragSortableTable';
import {RowHeader} from '@components/DragSortableTable/RowHeader';
import {SortableTableProvider, useArrangedTable} from '@components/DragSortableTable/sortableTable';
import {ResizeHandle} from '@components/DragSortableTable/ResizeHandle';
import {measures, tableReports, tableReads} from '@components/DragSortableTable/model';
import {marketReads} from '@components/market';
import {cells} from '@components/market/lookbacks';
import {useMarketRead} from '@components/market/Trading';
import {DirectionWord} from '../DirectionWord';
import {useKeptColumns, useKeptSort, useKeptRows} from '../../keptArrangement';
import {useKeptShares} from './useKeptShares';
import '../TableBuild.css';
import './WidenedColumnsTable.css';
import '../TickedCell.css';

export const WidenedColumnsTable: FC<PropsWithChildren> = ({children}) => {
  const keptSort = useKeptSort();
  const keptColumns = useKeptColumns();
  const keptRows = useKeptRows();
  const rows = useMarketRead(marketReads.rows);
  const sortable = useArrangedTable(useMarketRead(marketReads.columns), cells.seated(rows));
  const order = tableReads.order(sortable);
  const keptShares = useKeptShares(sortable.dispatch, () => measures.floors(sortable.measured(), order).orElse({}));
  return <SortableTableProvider value={sortable}>
    <section aria-label="live aggregations" className="still-table widened-columns ticking contained focus-ringed" tabIndex={0}>
      <Table id="live-aggregations">
        <caption className="off-screen">Live totals by lookback</caption>
        <thead>
          <Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}
            onSorted={keptSort.chosen} onColumnResized={keptShares.resized}>
            <Column column="lookback" className="lookback">
              <ResizeHandle column="lookback"/>
            </Column>
            <DraggableColumn column="trades" className="trades">
              <SortMenu column="trades"/>
              <ResizeHandle column="trades"/>
            </DraggableColumn>
            <DraggableColumn column="buys" className="buys">
              <SortMenu column="buys"/>
              <ResizeHandle column="buys"/>
            </DraggableColumn>
            <DraggableColumn column="sells" className="sells">
              <SortMenu column="sells"/>
              <ResizeHandle column="sells"/>
            </DraggableColumn>
            <DraggableColumn column="volume" className="volume">
              <SortMenu column="volume"/>
              <ResizeHandle column="volume"/>
            </DraggableColumn>
            <DraggableColumn column="vwap" className="vwap">
              <SortMenu column="vwap"/>
              <ResizeHandle column="vwap"/>
            </DraggableColumn>
            <Column column="change" className="change">
              <SortMenu column="change"/>
              <ResizeHandle column="change"/>
            </Column>
          </Headers>
        </thead>
        <Body onRowMoved={keptRows.moved} onRowLanded={keptRows.landed} onRowCarriedHome={keptRows.carriedHome}>
          {rows.map(row => {
            const lookback = row.lookback.key;
            return <Row key={lookback}>
              <RowHeader column="lookback" row={lookback} label={row.lookback.display}/>
              <Cell column="trades" row={lookback} className="numbers-lined-up" data-ticked={row.trades.ticked}>
                {row.trades.display}<DirectionWord>{row.trades.ticked}</DirectionWord>
              </Cell>
              <Cell column="buys" row={lookback} className="numbers-lined-up" data-ticked={row.buys.ticked}>
                {row.buys.display}<DirectionWord>{row.buys.ticked}</DirectionWord>
              </Cell>
              <Cell column="sells" row={lookback} className="numbers-lined-up" data-ticked={row.sells.ticked}>
                {row.sells.display}<DirectionWord>{row.sells.ticked}</DirectionWord>
              </Cell>
              <Cell column="volume" row={lookback} className="numbers-lined-up" data-ticked={row.volume.ticked}>
                {row.volume.display}<DirectionWord>{row.volume.ticked}</DirectionWord>
              </Cell>
              <Cell column="vwap" row={lookback} className="numbers-lined-up" data-ticked={row.vwap.ticked}>
                {row.vwap.display}<DirectionWord>{row.vwap.ticked}</DirectionWord>
              </Cell>
              <Cell column="change" row={lookback} className="numbers-lined-up" data-ticked={row.change.ticked}>
                {row.change.display}<DirectionWord>{row.change.ticked}</DirectionWord>
              </Cell>
            </Row>;
          })}
        </Body>
      </Table>
      <output className="off-screen" htmlFor="live-aggregations" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
    </section>
    {children}
  </SortableTableProvider>;
};
