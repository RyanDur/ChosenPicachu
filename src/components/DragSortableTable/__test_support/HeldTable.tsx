import {FC, useEffect, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {Column, DraggableColumn, DragSortable, Headers, ResizeHandle, useDragSortable} from '@components/DragSortableTable';
import {ColumnWidths, measures, tableActions} from '@components/DragSortableTable/model';
import {useTableMeasures} from '../useTableMeasures';

const handleWidths: Readonly<Record<string, number>> = {trades: 101};

const HeadersReported: FC<{readonly reporting: readonly string[]}> = ({reporting}) => {
  const {measure} = useTableMeasures();
  useEffect(() => reporting.forEach(column => {
    measure(measures.ofHeader({column, size: {width: 100, padded: 20, borders: 0}}));
    measure(measures.ofControl({column, control: 'resize', width: maybe(handleWidths[column]).orElse(0)}));
  }), [reporting, measure]);
  return null;
};

type HeldTableProps = {
  readonly order: readonly string[];
  readonly reporting: readonly string[];
  readonly linked?: ColumnWidths;
};

export const HeldTable: FC<HeldTableProps> = ({order, reporting, linked}) => {
  const sortable = useDragSortable(order.map(name => ({name, data: {label: name}})), []);
  const {dispatch} = sortable;
  const [told, setTold] = useState('');
  useEffect(() => {
    maybe(linked).map(widths => dispatch(tableActions.widthsGiven({widths, floors: {}})));
  }, [linked, dispatch]);
  return <DragSortable value={sortable}>
    <HeadersReported reporting={reporting}/>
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
