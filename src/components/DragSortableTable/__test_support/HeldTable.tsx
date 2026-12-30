import {FC, useEffect, useState} from 'react';
import {Column, DraggableColumn, Headers} from '@components/DragSortableTable';
import {SortableTableProvider, useArrangedTable, useTableMeasures} from '@components/DragSortableTable/sortableTable';
import {ResizeHandle} from '@components/DragSortableTable/ResizeHandle';
import {measures} from '@components/DragSortableTable/model';

type HeldTableProps = {readonly order: readonly string[]};

const HeaderMeasures: FC<HeldTableProps> = ({order}) => {
  const {measure} = useTableMeasures();
  useEffect(() => order.forEach(column =>
    measure(measures.ofHeader({column, size: {width: 100, padded: 20, borders: 0}}))), [order, measure]);
  return null;
};

export const HeldTable: FC<HeldTableProps> = ({order}) => {
  const sortable = useArrangedTable(order.map(name => ({name, data: {label: name}})), []);
  const [told, setTold] = useState('');
  return <SortableTableProvider value={sortable}>
    <HeaderMeasures order={order}/>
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
  </SortableTableProvider>;
};
