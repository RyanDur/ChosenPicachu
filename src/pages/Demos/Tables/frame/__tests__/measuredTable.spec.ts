import {measuredTable} from '../vanilla/tableBehavior/measuredTable';

const tableOf = (row: string): HTMLTableElement => {
  const table = document.createElement('table');
  table.innerHTML = `
    <thead><tr><th data-column="lookback">lookback</th><th data-column="trades">trades</th></tr></thead>
    <tbody>${row}</tbody>`;
  document.body.append(table);
  return table;
};

const firstColumnGripMarkup = `<tr>
  <th style="padding-inline-start: 6px"><button data-row-grip>last 5 minutes</button></th>
  <td style="padding-inline-start: 30px">12</td>
</tr>`;

describe('a table the plain script measures', () => {
  afterEach(() => document.body.replaceChildren());

  test('should count the padding before a row’s grip, and none in a column without one', () => {
    const {rowHeaders} = measuredTable.of(tableOf(firstColumnGripMarkup), ['lookback', 'trades']);

    expect(rowHeaders).toEqual({lookback: 6});
  });
});
