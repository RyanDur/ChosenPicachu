import {FC, useReducer} from 'react';
import {Body, Column, DragSortable, Headers, Row, RowHeader, useDragSortable} from '@components/DragSortableTable';
import {arrangements, tableReads, tableReports} from '@components/DragSortableTable/model';

const columns = [{name: 'name', data: {label: 'name'}}];

export const ArrangedTable: FC<{rows: readonly string[]}> = ({rows}) => {
  const [arrangement, dispatch] = useReducer(arrangements.reducer, arrangements.of(['name'], rows));
  const standing = arrangements.reducer(arrangement, arrangements.arrived({keys: rows})).rows;
  const sortable = useDragSortable(columns, standing.map(key => ({key, values: {}})));
  return <DragSortable value={sortable}>
    <table ref={sortable.table}>
      <thead>
        <Headers><Column column="name"/></Headers>
      </thead>
      <Body onRowMoved={({row, to, standing: shown}) => dispatch(arrangements.rowMoved({row, to, standing: shown}))}>
        {standing.map(row => <Row key={row}><RowHeader column="name" row={row} label={row}/></Row>)}
      </Body>
    </table>
    <output aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
  </DragSortable>;
};
