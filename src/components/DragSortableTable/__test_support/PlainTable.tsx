import {FC, useReducer} from 'react';
import {Body, Column, DraggableColumn, Headers, Row} from '@components/DragSortableTable';
import {RowHeader} from '@components/DragSortableTable/RowHeader';
import {SortableTableProvider, useArrangedTable} from '@components/DragSortableTable/sortableTable';

const columns = ['lookback', 'trades', 'buys', 'sells'].map(name => ({name, data: {label: name}}));
const rows = ['hour', 'session'].map(key => ({key, values: {}}));

export const PlainTable: FC = () => {
  const sortable = useArrangedTable(columns, rows);
  const [told, tell] = useReducer((earlier: readonly string[], news: string) => [...earlier, news], []);
  return <SortableTableProvider value={sortable}>
    <table>
      <thead>
        <Headers onColumnMoved={({column}) => tell(`${column} moved`)}>
          <Column column="lookback"/>
          <DraggableColumn column="trades"/>
          <DraggableColumn column="buys"/>
          <Column column="sells"/>
        </Headers>
      </thead>
      <Body onRowMoved={({row}) => tell(`${row} moved`)} onRowCarriedHome={({row}) => tell(`${row} carried home`)}>
        {rows.map(({key}) => <Row key={key}><RowHeader column="lookback" row={key} label={key}/></Row>)}
      </Body>
    </table>
    <output aria-label="told">{told.join(', ')}</output>
  </SortableTableProvider>;
};
