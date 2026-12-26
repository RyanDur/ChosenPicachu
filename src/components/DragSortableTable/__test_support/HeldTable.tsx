import {FC, useEffect, useState} from 'react';
import {Column, DraggableColumn, DragSortable, Headers, ResizeHandle, useDragSortable} from '@components/DragSortableTable';
import {measures} from '@components/DragSortableTable/model';
import {useTableMeasures} from '../useTableMeasures';

type HeldTableProps = {readonly order: readonly string[]};

const HeadersReported: FC<HeldTableProps> = ({order}) => {
  const {measure} = useTableMeasures();
  useEffect(() => order.forEach(column =>
    measure(measures.ofHeader({column, size: {width: 100, padded: 20, borders: 0}}))), [order, measure]);
  return null;
};

export const HeldTable: FC<HeldTableProps> = ({order}) => {
  const sortable = useDragSortable(order.map(name => ({name, data: {label: name}})), []);
  const [told, setTold] = useState('');
  const [moved, setMoved] = useState('');
  return <DragSortable value={sortable}>
    <HeadersReported order={order}/>
    <table>
      <thead>
        <Headers onColumnResized={({column}) => setTold(column)} onColumnMoved={({column}) => setMoved(column)}>
          <Column column="lookback"><ResizeHandle column="lookback"/></Column>
          <DraggableColumn column="trades"><ResizeHandle column="trades"/></DraggableColumn>
          <DraggableColumn column="buys"><ResizeHandle column="buys"/></DraggableColumn>
        </Headers>
      </thead>
    </table>
    <output aria-label="resize told">{told}</output>
    <output aria-label="move told">{moved}</output>
  </DragSortable>;
};
