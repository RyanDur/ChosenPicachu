import {FC} from 'react';
import {Column, DraggableColumn, DragSortable, Headers, ResizeHandle, useDragSortable} from '@components/DragSortableTable';

const columns = ['lookback', 'trades', 'buys'].map(name => ({name, data: {label: name}}));

export const ResizableTable: FC = () => {
  const sortable = useDragSortable(columns, []);
  return <DragSortable value={sortable}>
    <table ref={sortable.table}>
      <thead>
        <Headers>
          <Column column="lookback"><ResizeHandle column="lookback"/></Column>
          <DraggableColumn column="trades"><ResizeHandle column="trades"/></DraggableColumn>
          <DraggableColumn column="buys"><ResizeHandle column="buys"/></DraggableColumn>
        </Headers>
      </thead>
    </table>
  </DragSortable>;
};
