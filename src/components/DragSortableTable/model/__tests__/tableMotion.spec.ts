import {arrangements} from '../arrangements';
import {arrows} from '../arrows';
import {tableActions} from '../actions';
import {tableReads} from '../reads';
import {tableReducer} from '../reducer';
import {tableState} from '../tableState';

type Step = Parameters<typeof tableReducer>[1];

const order: readonly string[] = ['lookback', 'trades', 'buys', 'sells', 'change'];
const widths = {lookback: 60, trades: 80, buys: 90, sells: 70, change: 60};
const standing: readonly string[] = ['minute', 'hour', 'session'];
const heights = {minute: 40, hour: 50, session: 30};
const nowhere = {seat: {x: 0, y: 0}, drift: {x: 0, y: 0}};
const survey = {left: 0, top: 0, width: 360, height: 120, columnWidths: widths, rowHeights: heights};

const after = (...steps: Step[]) => steps.reduce(tableReducer, tableState.resting);

const shown = (state: typeof tableState.resting, columns = order, rows = standing) => ({
  state, columns: columns.map(name => ({name, data: {label: name}})), rows: rows.map(key => ({key, values: {}}))
});

const liftedTrades = tableActions.lifted({
  carry: {type: 'column', held: 'trades'}, grab: {survey, stoodAt: 60, at: {x: 100, y: 10}}
});
const liftedMinute = tableActions.lifted({
  carry: {type: 'row', held: 'minute'}, grab: {survey, stoodAt: 0, at: {x: 10, y: 20}}
});
const tradesPast = (neighbor: string) => tableActions.columnMovedBeside({name: 'trades', neighbor, widths, order});
const columnWalked = (name: string, to: number) => tableActions.columnWalkedTo({name, to, widths, order});
const rowWalked = (row: string, to: number) => tableActions.rowWalkedTo({row, label: row, to, heights, standing});

const columnTraces = (name: string, state: typeof tableState.resting) => tableReads.columnTraces(name)(shown(state));
const rowTraces = (key: string, state: typeof tableState.resting) => tableReads.rowTraces(key)(shown(state));

describe('a column in hand', () => {
  test('should go as far as the pointer has', () => {
    const carried = after(liftedTrades, tableActions.drifted({clientX: 130, clientY: 25}));

    expect(tableReads.driftOfColumn('trades')(shown(carried)).orNull()).toEqual({x: 30, y: 15});
  });

  test('should stay under the pointer once its neighbor gives way', () => {
    const crossed = after(liftedTrades, tradesPast('buys'));
    const buysFirst = arrangements.movedTo(order, 'trades', 2);

    expect(tableReads.seatOfColumn('trades')(shown(crossed, buysFirst)).orNull()).toEqual({x: -90, y: 0});
  });

  test('should be the only one held', () => {
    const held = shown(after(liftedTrades));

    expect(order.filter(name => tableReads.columnHeld(name)(held))).toEqual(['trades']);
  });

  test('should shove only the columns between when it is carried to the end', () => {
    const crossed = after(liftedTrades, tradesPast('change'));

    expect(order.filter(name => columnTraces(name, crossed).shoved)).toEqual(['buys', 'sells']);
  });

  test('should shove only the columns between when it is carried to the start', () => {
    const crossed = after(
      tableActions.lifted({carry: {type: 'column', held: 'sells'}, grab: {survey, stoodAt: 230, at: {x: 250, y: 10}}}),
      tableActions.columnMovedBeside({name: 'sells', neighbor: 'lookback', widths, order})
    );

    expect(order.filter(name => columnTraces(name, crossed).shoved)).toEqual(['trades', 'buys']);
  });

  test('should settle from where it was let go', () => {
    const carried = after(liftedTrades, tableActions.drifted({clientX: 190, clientY: 10}), tradesPast('buys'));
    const buysFirst = arrangements.movedTo(order, 'trades', 2);
    const from = tableReads.columnOffsetIn('trades', buysFirst)(shown(carried, buysFirst)).orElse(nowhere);

    const dropped = tableReducer(carried, tableActions.dropped({
      carry: {type: 'column', held: 'trades'}, from, landing: {name: 'trades', order: buysFirst}
    }));

    expect(columnTraces('trades', dropped).settlingFrom).toEqual({seat: {x: -90, y: 0}, drift: {x: 90, y: 0}});
  });
});

describe('a row in hand', () => {
  test('should go as far as the pointer has', () => {
    const carried = after(liftedMinute, tableActions.drifted({clientX: 15, clientY: 60}));

    expect(tableReads.driftOfRow('minute')(shown(carried)).orNull()).toEqual({x: 5, y: 40});
  });

  test('should settle from where it was let go', () => {
    const carried = after(liftedMinute, tableActions.drifted({clientX: 10, clientY: 60}));
    const hourFirst = arrangements.movedTo(standing, 'minute', 1);
    const from = tableReads.rowOffsetIn('minute', hourFirst)(shown(carried, order, hourFirst)).orElse(nowhere);

    const dropped = tableReducer(carried, tableActions.dropped({
      carry: {type: 'row', held: 'minute'}, from, landing: {name: 'minute', order: hourFirst}
    }));

    expect(rowTraces('minute', dropped).settlingFrom).toEqual({seat: {x: 0, y: -50}, drift: {x: 0, y: 40}});
  });
});

describe('a move by an arrow', () => {
  test('should settle a column moved toward the end from the place it left', () => {
    expect(columnTraces('trades', after(columnWalked('trades', 2))).settlingFrom)
      .toEqual({seat: {x: -90, y: 0}, drift: {x: 0, y: 0}});
  });

  test('should settle a column moved toward the start from the place it left', () => {
    expect(columnTraces('buys', after(columnWalked('buys', 1))).settlingFrom)
      .toEqual({seat: {x: 80, y: 0}, drift: {x: 0, y: 0}});
  });

  test('should settle a row moved down from the place it left', () => {
    expect(rowTraces('minute', after(rowWalked('minute', 1))).settlingFrom)
      .toEqual({seat: {x: 0, y: -50}, drift: {x: 0, y: 0}});
  });

  test('should settle a row moved up from the place it left', () => {
    expect(rowTraces('hour', after(rowWalked('hour', 0))).settlingFrom)
      .toEqual({seat: {x: 0, y: 40}, drift: {x: 0, y: 0}});
  });

  test('should go on settling when the arrow is pressed again with no place left to go', () => {
    const steps: Step[] = [rowWalked('hour', 0)];
    const pressed = arrows.row('hour', () => ['hour', 'minute', 'session'], () => heights,
      ({to}) => steps.push(tableActions.rowWalkedTo({
        row: 'hour', label: 'hour', to, heights, standing: ['hour', 'minute', 'session']
      })));

    pressed(new KeyboardEvent('keydown', {key: 'ArrowUp'}));

    expect(rowTraces('hour', after(...steps)).settlingFrom).toEqual({seat: {x: 0, y: 40}, drift: {x: 0, y: 0}});
  });
});

describe('the neighbors of a move', () => {
  test('should slide to the start by the width of a column that passed them toward the end', () => {
    expect(columnTraces('buys', after(columnWalked('trades', 2))).shoved).toEqual({toward: 'start', by: 80});
  });

  test('should slide to the end by the width of a column that passed them toward the start', () => {
    expect(columnTraces('trades', after(columnWalked('buys', 1))).shoved).toEqual({toward: 'end', by: 90});
  });

  test('should slide up by the height of a row that passed them going down', () => {
    expect(rowTraces('hour', after(rowWalked('minute', 1))).shoved).toEqual({toward: 'up', by: 40});
  });

  test('should slide down by the height of a row that passed them going up', () => {
    expect(rowTraces('minute', after(rowWalked('hour', 0))).shoved).toEqual({toward: 'down', by: 50});
  });
});

describe('a cell that is settling', () => {
  test('should be at rest once it has settled, while its neighbor still slides', () => {
    const settled = after(columnWalked('trades', 2), tableActions.settled({carry: {type: 'column', held: 'trades'}}));

    expect(order.filter(name => Object.keys(columnTraces(name, settled)).length)).toEqual(['buys']);
  });

  test('should go on settling when another move shoves it', () => {
    const settling = after(columnWalked('trades', 2));
    const from = columnTraces('trades', settling).settlingFrom;

    const shoved = tableReducer(settling, tableActions.columnWalkedTo({
      name: 'sells', to: 2, widths, order: arrangements.movedTo(order, 'trades', 2)
    }));

    expect(columnTraces('trades', shoved)).toEqual({settlingFrom: from, shoved: {toward: 'end', by: 70}});
  });

  test('should be at rest once another column is lifted', () => {
    const lifted = after(columnWalked('sells', 2), rowWalked('minute', 1), liftedTrades);

    expect(order.map(name => columnTraces(name, lifted))).toEqual(order.map(() => ({})));
    expect(standing.map(key => rowTraces(key, lifted))).toEqual(standing.map(() => ({})));
  });
});
