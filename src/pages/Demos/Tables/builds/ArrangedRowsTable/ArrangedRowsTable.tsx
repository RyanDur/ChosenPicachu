import {FC, PropsWithChildren} from 'react';
import {Body, Cell, Column, DraggableColumn, Headers, Row, Table} from '@components/DragSortableTable';
import {RowHeader} from '@components/DragSortableTable/RowHeader';
import {SortableTableProvider, useArrangedTable} from '@components/DragSortableTable/sortableTable';
import {tableReports, tableReads} from '@components/DragSortableTable/model';
import {marketReads} from '@components/market';
import {cells} from '@components/market/lookbacks';
import {useMarketRead} from '@components/market/Trading';
import {DirectionWord} from '../DirectionWord';
import {useKeptColumns, useKeptRows} from '../../keptArrangement';
import '../TableBuild.css';
import '../TickedCell.css';

export const ArrangedRowsTable: FC<PropsWithChildren> = ({children}) => {
  const keptColumns = useKeptColumns();
  const keptRows = useKeptRows();
  const rows = useMarketRead(marketReads.rowsAsMoved);
  const sortable = useArrangedTable(useMarketRead(marketReads.columnsAsMoved), cells.seated(rows));
  return <SortableTableProvider value={sortable}>
    <section aria-label="live aggregations" className="still-table ticking contained focus-ringed" tabIndex={0}>
      <Table id="live-aggregations">
        <caption className="off-screen">Live totals by lookback</caption>
        <thead>
          <Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}>
            <Column column="lookback" className="lookback"/>
            <DraggableColumn column="trades" className="trades numbers-lined-up"/>
            <DraggableColumn column="buys" className="buys numbers-lined-up"/>
            <DraggableColumn column="sells" className="sells numbers-lined-up"/>
            <DraggableColumn column="volume" className="volume numbers-lined-up"/>
            <DraggableColumn column="vwap" className="vwap numbers-lined-up"/>
            <Column column="change" className="change numbers-lined-up"/>
          </Headers>
        </thead>
        <Body onRowMoved={keptRows.moved} onRowLanded={keptRows.landed}>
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
