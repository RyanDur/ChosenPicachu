import {FC, PropsWithChildren, useContext} from 'react';
import {Body, Cell, Column, DraggableColumn, DragSortable, Headers, ResizeHandle, Row, RowHeader, SortMenu, useDragSortable} from '@components/DragSortableTable';
import {cells} from '../../../Market';
import {DirectionWord} from '../../DirectionWord';
import {tableReports, tableReads} from '@components/DragSortableTable/model';
import {TheEagerTableHandlers} from './theEagerTableHandlers';
import {TheEagerTableContents} from './theEagerTableContents';

type Props = PropsWithChildren<{
  caption: string;
}>;

export const EagerTable: FC<Props> = ({caption, children}) => {
  const {columns, rows} = useContext(TheEagerTableContents);
  const {onColumnMoved, onColumnLanded, onSorted, onRowMoved} = useContext(TheEagerTableHandlers);
  const sortable = useDragSortable(columns, cells.seated(rows));
  return <DragSortable value={sortable}>
    <table id="live-aggregations" className={sortable.className}>
      <caption className="off-screen">{caption}</caption>
      <thead>
        <Headers onColumnMoved={onColumnMoved} onColumnLanded={onColumnLanded} onSorted={onSorted}>
          <Column column="lookback" className="lookback">lookback
            <ResizeHandle column="lookback"/>
          </Column>
          <DraggableColumn column="trades" className="trades">trades
            <SortMenu column="trades"/>
            <ResizeHandle column="trades"/>
          </DraggableColumn>
          <DraggableColumn column="buys" className="buys">buys
            <SortMenu column="buys"/>
            <ResizeHandle column="buys"/>
          </DraggableColumn>
          <DraggableColumn column="sells" className="sells">sells
            <SortMenu column="sells"/>
            <ResizeHandle column="sells"/>
          </DraggableColumn>
          <DraggableColumn column="volume" className="volume">volume
            <SortMenu column="volume"/>
            <ResizeHandle column="volume"/>
          </DraggableColumn>
          <DraggableColumn column="vwap" className="vwap">vwap
            <SortMenu column="vwap"/>
            <ResizeHandle column="vwap"/>
          </DraggableColumn>
          <Column column="change" className="change">change
            <SortMenu column="change"/>
            <ResizeHandle column="change"/>
          </Column>
        </Headers>
      </thead>
      <Body onRowMoved={onRowMoved}>
        {rows.map(row => {
          const lookback = row.lookback.key;
          return <Row key={lookback}>
            <RowHeader column="lookback" row={lookback} label={row.lookback.display}/>
            <Cell column="trades" row={lookback}
              data-ticked={row.trades.ticked}>
              {row.trades.display}<DirectionWord>{row.trades.ticked}</DirectionWord>
            </Cell>
            <Cell column="buys" row={lookback}
              data-ticked={row.buys.ticked}>
              {row.buys.display}<DirectionWord>{row.buys.ticked}</DirectionWord>
            </Cell>
            <Cell column="sells" row={lookback}
              data-ticked={row.sells.ticked}>
              {row.sells.display}<DirectionWord>{row.sells.ticked}</DirectionWord>
            </Cell>
            <Cell column="volume" row={lookback}
              data-ticked={row.volume.ticked}>
              {row.volume.display}<DirectionWord>{row.volume.ticked}</DirectionWord>
            </Cell>
            <Cell column="vwap" row={lookback}
              data-ticked={row.vwap.ticked}>
              {row.vwap.display}<DirectionWord>{row.vwap.ticked}</DirectionWord>
            </Cell>
            <Cell column="change" row={lookback}
              data-ticked={row.change.ticked}>
              {row.change.display}<DirectionWord>{row.change.ticked}</DirectionWord>
            </Cell>
          </Row>;
        })}
      </Body>
    </table>
    {children}
    <output className="off-screen" htmlFor="live-aggregations" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
  </DragSortable>;
};
