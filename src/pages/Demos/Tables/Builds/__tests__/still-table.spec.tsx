import {render} from '@testing-library/react';
import {Lookback} from '@pages/Demos/Market';
import {measuresFor} from '../../Aggregations/__test_support';
import {StillTable} from '../StillTable';
import {stillTable} from '../__test_support/still-table';
import {marketSnapshot} from '../StillTable/snapshot';
import stillHtml from '../StillTable/still-table.html?raw';
import {tableShape} from '../../Frame/__test_support';

const keys: readonly Lookback[] = ['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session'];
const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const rows = [12, 58, 171, 702, 4118].map((trades, at) => measuresFor(keys[at], lookbacks[at], trades));

describe('the still table', () => {
  test('heads each column with its measure', () => {
    render(<StillTable caption="Totals by lookback" rows={rows} busy={false}/>);

    expect(stillTable.columnNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('heads each row with its lookback', () => {
    render(<StillTable caption="Totals by lookback" rows={rows} busy={false}/>);

    expect(stillTable.rowNames()).toEqual(lookbacks);
  });

  test('a number sits where its lookback and its measure cross', () => {
    render(<StillTable caption="Totals by lookback" rows={rows} busy={false}/>);

    expect(stillTable.numberAt('this hour', 'trades')).toBe('702');
  });

  test('holds no grip, no menu and no handle', () => {
    render(<StillTable caption="Totals by lookback" rows={rows} busy={false}/>);

    expect(stillTable.controls()).toEqual([]);
  });

  test('Vanilla stands the same table React renders', () => {
    const {unmount} = render(<StillTable caption="Totals by lookback" rows={marketSnapshot.waitingRows} busy/>);
    const react = tableShape.read(document.body);
    unmount();

    document.body.innerHTML = stillHtml;

    expect(tableShape.read(document.body)).toEqual(react);
  });
});
