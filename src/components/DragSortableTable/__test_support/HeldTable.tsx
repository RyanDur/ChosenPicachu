import {FC, useEffect, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {Column, DraggableColumn, DragSortable, Headers, ResizeHandle, useDragSortable} from '@components/DragSortableTable';
import {measures, tableActions} from '@components/DragSortableTable/model';
import {columnShares} from './shares';

const nameWidths: Readonly<Record<string, number>> = {trades: 80};

type HeldTableProps = {readonly order: readonly string[]; readonly reporting: readonly string[]};

export const HeldTable: FC<HeldTableProps> = ({order, reporting}) => {
  const sortable = useDragSortable(order.map(name => ({name, data: {label: name}})), []);
  const {dispatch, measure} = sortable;
  const [told, setTold] = useState('');
  useEffect(() => dispatch(tableActions.widthsGiven({widths: columnShares(40, 10), floors: {}})), [dispatch]);
  useEffect(() => reporting.forEach(column => {
    measure(measures.ofHeader({column, size: {width: 100, padded: 20, borders: 0}}));
    measure(measures.ofName({column, width: maybe(nameWidths[column]).orElse(0)}));
  }), [reporting, measure]);
  return <DragSortable value={sortable}>
    <table>
      <thead>
        <Headers onColumnResized={({column}) => setTold(column)}>
          <Column column="lookback"><ResizeHandle column="lookback"/></Column>
          <DraggableColumn column="trades"><ResizeHandle column="trades"/></DraggableColumn>
          <DraggableColumn column="buys"><ResizeHandle column="buys"/></DraggableColumn>
        </Headers>
      </thead>
    </table>
    <output aria-label="resize told">{told}</output>
  </DragSortable>;
};
