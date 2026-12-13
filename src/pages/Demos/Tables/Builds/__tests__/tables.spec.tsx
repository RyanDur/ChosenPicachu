import {FC, useReducer} from 'react';
import {render} from '@testing-library/react';
import {Lookback, Measures, cells} from '@pages/Demos/Market';
import {measuresFor} from '../__test_support/measures';
import {Column, DragSortable, useDragSortable} from '@components/DragSortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {arrangedView} from '@pages/Demos/Market';
import {EagerTable, TheEagerTableDealt, TheEagerTableHandlers} from '../EagerTable';
import {blurFocusOnMoves} from '@__test_support/focus';
import {liveTable} from '../__test_support/table';
import {tabbing} from '@pages/Demos/__test_support/tab-to';

const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];

const keys: readonly Lookback[] = ['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session'];

const startingRows = [3, 9, 5, 7, 1].map((trades, at) => measuresFor(keys[at], lookbacks[at], trades));

const lookbackOf = (row: Measures): string => row.lookback.key;

const Page: FC<{rows: readonly Measures[]}> = ({rows}) => {
  const [arrangement, dispatch] = useReducer(
    arrangements.reducer,
    arrangements.of(cells.measures.map(({name}) => name), rows.map(lookbackOf)));
  const arranged = arrangements.reducer(arrangement, arrangements.arrived(rows.map(lookbackOf)));

  return <TheEagerTableHandlers value={{
    onColumnMoved: ({column, to}) => dispatch(arrangements.columnMoved(column, to)),
    onSorted: ({column, direction}) => dispatch(arrangements.sorted(column, direction)),
    onRowMoved: ({row, to, standing: shownStanding}) => dispatch(arrangements.rowMoved(row, to, shownStanding))
  }}>
    <TheEagerTableDealt value={{
      columns: arrangedView.columnsOf(arranged),
      rows: arrangedView.rowsOf(arranged, rows)
    }}>
      <EagerTable caption="live aggregations"/>
    </TheEagerTableDealt>
  </TheEagerTableHandlers>;
};

const seat = (rows: readonly Measures[] = startingRows) => render(<Page rows={rows}/>);

describe('a header the table does not know', () => {
  test('stands on its own and wears its own name', () => {
    const Page: FC = () =>
      <DragSortable value={useDragSortable([{name: 'lookback', data: {label: 'lookback'}}], [])}>
        <table>
          <thead><tr><Column column="ghost">a header</Column></tr></thead>
        </table>
      </DragSortable>;
    render(<Page/>);

    expect(liveTable.header('ghost')).toBeVisible();
  });
});

describe('columns by hand', () => {

  test('a keyboard walk says the move', async () => {
    seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('a new press empties the last move’s report', async () => {
    seat();
    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    await liveTable.pressHeader('buys');

    expect(liveTable.announced()).toEqual([]);
  });

  test('a key that is no arrow leaves the columns where they stand', async () => {
    seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{Enter}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('every header reads its column’s name and nothing more', () => {
    seat();

    expect(liveTable.columnsNotReadingTheirName()).toEqual([]);
  });

  test('a menu appears only where the column asks for one', () => {
    seat();

    expect(liveTable.sortToggle('lookback')).not.toBeInTheDocument();
    expect(liveTable.sortToggleIn('trades')).toBeVisible();
  });

  test('every column offers a resize handle', () => {
    seat();

    expect(liveTable.columnsWithoutAResizeHandle()).toEqual([]);
  });

  test('an arrow pressed with Alt on a resize handle is left to the browser: no column moves or widens', async () => {
    seat();
    await tabbing.to(liveTable.resizeHandleIn('trades'));
    const named = liveTable.resizeHandleIn('trades').getAttribute('aria-label');

    await liveTable.press('{Alt>}{ArrowRight}{/Alt}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.resizeHandleIn('trades')).toHaveAccessibleName(String(named));
  });
});

describe('rows by hand', () => {

  test('every control says its tab stop outright, so a browser that tabs only to fields still reaches it', () => {
    seat();

    expect(liveTable.grip('this minute')).toHaveAttribute('tabindex', '0');
    expect(liveTable.sortToggleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(liveTable.resizeHandleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(liveTable.menuChoice('trades', 'ascending')).toHaveAttribute('tabindex', '0');
  });

  test('the keyboard walks a row down and back up', async () => {
    seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('an arrow pressed with Alt on a row is left to the browser: the row keeps its seat', async () => {
    seat();
    liveTable.focusRow('this minute');

    await liveTable.press('{Alt>}{ArrowDown}{/Alt}');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('the top row cannot walk off the table', async () => {
    seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('rows that arrive after the deal still walk', async () => {
    const {rerender} = render(<Page rows={[]}/>);
    rerender(<Page rows={startingRows}/>);

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');

    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  test('rows that arrive after the deal still say the move', async () => {
    const {rerender} = render(<Page rows={[]}/>);
    rerender(<Page rows={startingRows}/>);

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');

    expect(liveTable.announced()).toEqual(['this minute moved to 2 of 5']);
  });

  test('a keyboard nudge says the move', async () => {
    seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');

    expect(liveTable.announced()).toEqual(['this minute moved to 2 of 5']);
  });
});

describe('sort criteria menus', () => {
  const retraded = (thisMinute: number): Measures[] => [measuresFor('minute', 'this minute', thisMinute), ...startingRows.slice(1)];

  test('a direction chosen from the column menu sorts the rows', async () => {
    seat();

    await liveTable.choose('trades', 'descending');

    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'last 15 minutes', 'this minute', 'session']);
    expect(liveTable.header('trades')).toHaveAttribute('aria-sort', 'descending');
  });

  test('the sort keeps sorting as the values change', async () => {
    const {rerender} = seat();

    await liveTable.choose('trades', 'ascending');
    expect(liveTable.lookbackNames()).toEqual(['session', 'this minute', 'last 15 minutes', 'this hour', 'last 5 minutes']);

    rerender(<Page rows={retraded(10)}/>);
    expect(liveTable.lookbackNames()).toEqual(['session', 'last 15 minutes', 'this hour', 'last 5 minutes', 'this minute']);
  });

  test('an arrow at the edge of a sorted table keeps the sort and adds no report', async () => {
    seat();
    await liveTable.choose('trades', 'descending');

    liveTable.focusRow('last 5 minutes');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.header('trades')).toHaveAttribute('aria-sort', 'descending');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'last 15 minutes', 'this minute', 'session']);
    expect(liveTable.announced()).toEqual(['trades sorted descending']);
  });

  test('choosing a sort says it', async () => {
    seat();

    await liveTable.choose('trades', 'descending');
    expect(liveTable.announced()).toEqual(['trades sorted descending']);

    await liveTable.choose('trades', 'reset');
    expect(liveTable.announced()).toEqual(['trades sort reset']);
  });

  test('a sort on a second column replaces what the page said about the first', async () => {
    seat();

    await liveTable.choose('trades', 'descending');
    await liveTable.choose('buys', 'ascending');

    expect(liveTable.announced()).toEqual(['buys sorted ascending']);
  });

  test('a table speaks through one move report', () => {
    seat();

    expect(liveTable.moveReports()).toHaveLength(1);
  });

  test('reset returns the rows to the order before the sort', async () => {
    seat();

    await liveTable.choose('trades', 'descending');
    await liveTable.choose('trades', 'reset');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    expect(liveTable.header('trades')).not.toHaveAttribute('aria-sort');
  });

  test('reset returns a row moved before the sort to the seat it held before the sort', async () => {
    seat();
    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    const beforeTheSort = liveTable.lookbackNames();

    await liveTable.choose('trades', 'descending');
    await liveTable.choose('trades', 'reset');

    expect(beforeTheSort).not.toEqual(lookbacks);
    expect(liveTable.lookbackNames()).toEqual(beforeTheSort);
  });

  test('a hand on a row ends the sort and keeps the standing order', async () => {
    seat();

    await liveTable.choose('trades', 'descending');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'last 15 minutes', 'this minute', 'session']);

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'this minute', 'last 15 minutes', 'session']);
    expect(liveTable.header('trades')).not.toHaveAttribute('aria-sort');
  });

  test('the ended sort does not return when the values change', async () => {
    const {rerender} = seat();
    await liveTable.choose('trades', 'descending');
    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowUp}');

    rerender(<Page rows={retraded(10)}/>);

    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'this minute', 'last 15 minutes', 'session']);
  });
});

describe('animated moves', () => {
  test('a column walks the whole way right and back left, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
    await liveTable.press('{ArrowRight}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);

    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'trades', 'vwap', 'change']);
    await liveTable.press('{ArrowLeft}');
    await liveTable.press('{ArrowLeft}');
    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.header('trades')).toHaveFocus();
  });

  test('a row walks to the bottom and back to the top, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);

    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'this minute', 'session']);
    await liveTable.press('{ArrowUp}');
    await liveTable.press('{ArrowUp}');
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    expect(liveTable.grip('this minute')).toHaveFocus();
  });
});
