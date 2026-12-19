import {FC} from 'react';
import {MemoryRouter} from 'react-router';
import {render} from '@testing-library/react';
import {Lookback} from '@pages/Demos/Market';
import {measuresFor} from '../__test_support/measures';
import {TableSnapshot, StillTable} from '../StillTable';
import {stillTable} from '../__test_support/still-table';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {tableShape} from '../../Frame/__test_support';

const keys: readonly Lookback[] = ['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session'];
const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const rows = [12, 58, 171, 702, 4118].map((trades, at) => measuresFor(keys[at], lookbacks[at], trades));

const FilledTable: FC = () =>
  <TableSnapshot value={{rows, busy: false, refused: false}}><StillTable/></TableSnapshot>;

describe('the still table', () => {
  test('heads each column with its measure', () => {
    render(<FilledTable/>, {wrapper: MemoryRouter});

    expect(stillTable.columnNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('heads each row with its lookback', () => {
    render(<FilledTable/>, {wrapper: MemoryRouter});

    expect(stillTable.rowNames()).toEqual(lookbacks);
  });

  test('a number sits where its lookback and its measure cross', () => {
    render(<FilledTable/>, {wrapper: MemoryRouter});

    expect(stillTable.numberAt('this hour', 'trades')).toBe('702');
  });

  test('holds no grip, no menu and no handle', () => {
    render(<FilledTable/>, {wrapper: MemoryRouter});

    expect(stillTable.controls()).toEqual([]);
  });

  test('Vanilla stands the same table React renders', () => {
    const {unmount} = render(<StillTable/>, {wrapper: MemoryRouter});
    const react = tableShape.read(document.body);
    unmount();

    document.body.innerHTML = stillHtml;

    expect(tableShape.read(document.body)).toEqual(react);
  });
});
