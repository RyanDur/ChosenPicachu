import {describe, expect, it} from 'vitest';
import {Maybe, maybe} from '@ryandur/sand';
import {render, screen} from '@testing-library/react';
import {lostHold} from '../lostHold';
import {Resized, tableActions, tableStore} from '../model';
import {resizeDispatch} from '../resizeDispatch';
import {columnShares} from '../__test_support';

const tableWhoseTradesHandleLostItsPointer = (): Maybe<HTMLTableElement> => {
  render(<table>
    <thead>
      <tr>
        <th data-column="lookback">lookback<button type="button" data-resize-handle aria-label="resize lookback"/></th>
        <th data-column="trades">trades<button type="button" data-resize-handle aria-label="resize trades"/></th>
        <th data-column="buys">buys<button type="button" data-resize-handle aria-label="resize buys"/></th>
      </tr>
    </thead>
  </table>);
  const tradesHandle = screen.getByRole('button', {name: 'resize trades'});
  tradesHandle.hasPointerCapture = () => false;
  return maybe(tradesHandle.closest('table'));
};

const heldTable = () => {
  const store = tableStore();
  const told: Resized[] = [];
  store.dispatch(tableActions.measured(columnShares(40, 30), {}));
  store.dispatch(tableActions.gripped('trades', {fromX: 0, pxPerShare: 1}, 7));
  const now = () => store.state;
  const tell = (resized: Resized) => told.push(resized);
  return {dispatch: store.dispatch, now, tell, reporting: resizeDispatch.reporting(store.dispatch, now, tell), told};
};

describe('a pointer hold whose handle lost its pointer', () => {
  it('is released, so an arrow after it trades as keyed and its lift reports the resize', () => {
    const held = heldTable();

    tableWhoseTradesHandleLostItsPointer().map(lostHold.released(held.dispatch, held.now, held.tell));
    held.reporting(tableActions.tradedBy('trades', 'buys', 2));
    held.reporting(tableActions.arrowLifted('trades'));

    expect(held.told).toEqual([{column: 'trades', shares: {lookback: 40, trades: 32, buys: 28}}]);
  });
});
