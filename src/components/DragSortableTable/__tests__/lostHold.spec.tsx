import {describe, expect, it} from 'vitest';
import {Maybe, maybe} from '@ryandur/sand';
import {render, screen} from '@testing-library/react';
import {lostHold} from '../lostHold';
import {Resized, tableActions, tableState, tableStore} from '../model';
import {resizeDispatch} from '../resizeDispatch';
import {columnShares} from '../__test_support';

const tableWhoseTradesHandleCaptures = (capturing: (pointerId: number) => boolean): Maybe<HTMLTableElement> => {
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
  tradesHandle.hasPointerCapture = capturing;
  return maybe(tradesHandle.closest('table'));
};

const measuredTable = () => {
  const store = tableStore();
  const told: Resized[] = [];
  store.dispatch(tableActions.measured(columnShares(40, 30), {}));
  return {store, told};
};

const heldTable = () => {
  const {store, told} = measuredTable();
  store.dispatch(tableActions.gripped('trades', {fromX: 0, pxPerShare: 1}, 7));
  const now = () => store.state;
  const tell = (resized: Resized) => told.push(resized);
  return {dispatch: store.dispatch, now, tell, reporting: resizeDispatch.reporting(store.dispatch, now, tell), told};
};

describe('a pointer hold whose handle lost its pointer', () => {
  it('is released, so an arrow after it trades as keyed and its lift reports the resize', () => {
    const held = heldTable();

    tableWhoseTradesHandleCaptures(() => false).map(lostHold.released(held.dispatch, held.now, held.tell));
    held.reporting(tableActions.tradedBy('trades', 'buys', 2));
    held.reporting(tableActions.arrowLifted('trades'));

    expect(held.told).toEqual([{column: 'trades', shares: {lookback: 40, trades: 32, buys: 28}}]);
  });
});

describe('releasing a lost pointer hold', () => {
  it('leaves a hold whose handle still captures its pointer', () => {
    const held = heldTable();

    const capturingTheHolder = (pointerId: number): boolean => pointerId === 7;

    tableWhoseTradesHandleCaptures(capturingTheHolder).map(lostHold.released(held.dispatch, held.now, held.tell));

    expect(tableState.pointerHolds(held.now(), 'trades')).toBe(true);
  });

  it('ends a hold whose handle no longer captures its pointer', () => {
    const held = heldTable();

    tableWhoseTradesHandleCaptures(() => false).map(lostHold.released(held.dispatch, held.now, held.tell));

    expect(tableState.pointerHolds(held.now(), 'trades')).toBe(false);
  });

  it('changes nothing when no pointer holds a resize', () => {
    const {store} = measuredTable();
    const before = store.state;

    tableWhoseTradesHandleCaptures(() => false).map(lostHold.released(store.dispatch, () => store.state));

    expect(store.state).toBe(before);
  });
});
