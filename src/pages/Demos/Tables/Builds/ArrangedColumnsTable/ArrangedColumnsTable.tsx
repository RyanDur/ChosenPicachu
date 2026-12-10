import {FC, PropsWithChildren} from 'react';
import {Cell, Column, DraggableColumn, DragSortable, HeaderEvents, Headers, PlainRowHeader, Row, useDragSortable} from '@components/DragSortableTable';
import {TableColumn, tableReports, tableReads} from '@components/DragSortableTable/model';
import {Measured, Measures, cells} from '../../../Market';
import {DirectionWord} from '../../DirectionWord';

type Props = PropsWithChildren<Pick<HeaderEvents, 'onColumnMoved'> & {
  columns: readonly TableColumn<Measured>[];
  rows: readonly Measures[];
}>;

export const ArrangedColumnsTable: FC<Props> = ({columns, rows, onColumnMoved, children}) => {
  const sortable = useDragSortable(columns, cells.seated(rows));
  return <DragSortable value={sortable}>
    <table id="live-aggregations" className={sortable.className}>
      <caption className="off-screen">Live totals by lookback</caption>
      <thead>
        <Headers onColumnMoved={onColumnMoved}>
          <Column column="lookback" className="lookback">lookback</Column>
          <DraggableColumn column="trades" className="trades">trades</DraggableColumn>
          <DraggableColumn column="buys" className="buys">buys</DraggableColumn>
          <DraggableColumn column="sells" className="sells">sells</DraggableColumn>
          <DraggableColumn column="volume" className="volume">volume</DraggableColumn>
          <DraggableColumn column="vwap" className="vwap">vwap</DraggableColumn>
          <Column column="change" className="change">change</Column>
        </Headers>
      </thead>
      <tbody className="body">
        {rows.map(row => {
          const lookback = row.lookback.key;
          return <Row key={lookback}>
            <PlainRowHeader column="lookback">{row.lookback.display}</PlainRowHeader>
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
      </tbody>
    </table>
    {children}
    <output className="off-screen" htmlFor="live-aggregations" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
  </DragSortable>;
};
