import {describe, expect, it} from 'vitest';
import {lostHold} from '../lostHold';
import {Resized, tableActions, tableState, tableStore} from '../model';
import {resizeDispatch} from '../resizeDispatch';
import {columnShares, handleHeld} from '../__test_support';

const measuredTable = () => {
  const store = tableStore();
  store.dispatch(tableActions.measured({widths: columnShares(40, 30), floors: {}}));
  return store;
};

const heldTable = (pointerId: number) => {
  const store = measuredTable();
  const told: Resized[] = [];
  store.dispatch(tableActions.gripped({column: 'trades', grip: {fromX: 0, pxPerShare: 1}, pointerId}));
  const now = () => store.state;
  const tell = (resized: Resized) => told.push(resized);
  return {dispatch: store.dispatch, now, tell, reporting: resizeDispatch.reporting(store.dispatch, now, tell), told};
};

describe('a pointer hold whose handle lost its pointer', () => {
  it('is released, so an arrow after it trades as keyed and its lift reports the resize', async () => {
    const {table, pointerId, lose} = await handleHeld('trades');
    const held = heldTable(pointerId);
    lose();

    table.map(lostHold.released(held.dispatch, held.now, held.tell));
    held.reporting(tableActions.tradedBy({column: 'trades', neighbor: 'buys', delta: 2}));
    held.reporting(tableActions.arrowLifted({column: 'trades'}));

    expect(held.told).toEqual([{column: 'trades', shares: {lookback: 40, trades: 32, buys: 28}}]);
  });
});

describe('releasing a lost pointer hold', () => {
  it('leaves a hold whose handle still captures its pointer', async () => {
    const {table, pointerId} = await handleHeld('trades');
    const held = heldTable(pointerId);

    table.map(lostHold.released(held.dispatch, held.now, held.tell));

    expect(tableState.pointerHolds(held.now(), 'trades')).toBe(true);
  });

  it('ends a hold whose handle no longer captures its pointer', async () => {
    const {table, pointerId, lose} = await handleHeld('trades');
    const held = heldTable(pointerId);
    lose();

    table.map(lostHold.released(held.dispatch, held.now, held.tell));

    expect(tableState.pointerHolds(held.now(), 'trades')).toBe(false);
  });

  it('changes nothing when no pointer holds a resize', async () => {
    const {table, lose} = await handleHeld('trades');
    const store = measuredTable();
    const before = store.state;
    lose();

    table.map(lostHold.released(store.dispatch, () => store.state));

    expect(store.state).toBe(before);
  });
});
