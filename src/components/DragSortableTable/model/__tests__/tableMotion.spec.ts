import {has, not} from '@ryandur/sand';
import {arrangements} from '../arrangements';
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

const columnMotion = (name: string, state: typeof tableState.resting) => tableReads.motionOfColumn(name)(shown(state));
const cellMotion = (column: string, row: string, state: typeof tableState.resting) =>
  tableReads.motionOfCell(column, row)(shown(state));
const rowMotion = (key: string, state: typeof tableState.resting) => cellMotion('lookback', key, state);
const isAtRest = ({carriedAt, settlingFrom, shoved}: ReturnType<typeof columnMotion>) =>
  carriedAt.isNothing && not(has(settlingFrom)) && not(has(shoved));

describe('a column in hand', () => {
  test('should go as far as the pointer has', () => {
    const carried = after(liftedTrades, tableActions.drifted({clientX: 130, clientY: 25}));

    expect(columnMotion('trades', carried).carriedAt.orNull()?.drift).toEqual({x: 30, y: 15});
  });

  test('should stay under the pointer once its neighbor gives way', () => {
    const crossed = after(liftedTrades, tradesPast('buys'));
    const buysFirst = arrangements.movedTo(order, 'trades', 2);

    expect(tableReads.motionOfColumn('trades')(shown(crossed, buysFirst)).carriedAt.orNull()?.seat)
      .toEqual({x: -90, y: 0});
  });

  test('should be the only one held', () => {
    const held = after(liftedTrades);

    expect(order.filter(name => not(columnMotion(name, held).carriedAt.isNothing))).toEqual(['trades']);
  });

  test('should shove only the columns between when it is carried to the end', () => {
    const crossed = after(liftedTrades, tradesPast('change'));

    expect(order.filter(name => columnMotion(name, crossed).shoved)).toEqual(['buys', 'sells']);
  });

  test('should shove only the columns between when it is carried to the start', () => {
    const crossed = after(
      tableActions.lifted({carry: {type: 'column', held: 'sells'}, grab: {survey, stoodAt: 230, at: {x: 250, y: 10}}}),
      tableActions.columnMovedBeside({name: 'sells', neighbor: 'lookback', widths, order})
    );

    expect(order.filter(name => columnMotion(name, crossed).shoved)).toEqual(['trades', 'buys']);
  });

  test('should settle from where it was let go', () => {
    const carried = after(liftedTrades, tableActions.drifted({clientX: 190, clientY: 10}), tradesPast('buys'));
    const buysFirst = arrangements.movedTo(order, 'trades', 2);
    const from = tableReads.motionOfColumn('trades')(shown(carried, buysFirst)).carriedAt.orElse(nowhere);

    const dropped = tableReducer(carried, tableActions.dropped({
      carry: {type: 'column', held: 'trades'}, from, landing: {name: 'trades', order: buysFirst}
    }));

    expect(columnMotion('trades', dropped).settlingFrom).toEqual({seat: {x: -90, y: 0}, drift: {x: 90, y: 0}});
  });
});

describe('a row in hand', () => {
  test('should go as far as the pointer has', () => {
    const carried = after(liftedMinute, tableActions.drifted({clientX: 15, clientY: 60}));

    expect(rowMotion('minute', carried).carriedAt.orNull()?.drift).toEqual({x: 5, y: 40});
  });

  test('should settle from where it was let go', () => {
    const carried = after(liftedMinute, tableActions.drifted({clientX: 10, clientY: 60}));
    const hourFirst = arrangements.movedTo(standing, 'minute', 1);
    const from = tableReads.motionOfCell('lookback', 'minute')(shown(carried, order, hourFirst))
      .carriedAt.orElse(nowhere);

    const dropped = tableReducer(carried, tableActions.dropped({
      carry: {type: 'row', held: 'minute'}, from, landing: {name: 'minute', order: hourFirst}
    }));

    expect(rowMotion('minute', dropped).settlingFrom).toEqual({seat: {x: 0, y: -50}, drift: {x: 0, y: 40}});
  });
});

describe('a move by an arrow', () => {
  test('should settle a column moved toward the end from the place it left', () => {
    expect(columnMotion('trades', after(columnWalked('trades', 2))).settlingFrom)
      .toEqual({seat: {x: -90, y: 0}, drift: {x: 0, y: 0}});
  });

  test('should settle a column moved toward the start from the place it left', () => {
    expect(columnMotion('buys', after(columnWalked('buys', 1))).settlingFrom)
      .toEqual({seat: {x: 80, y: 0}, drift: {x: 0, y: 0}});
  });

  test('should settle a row moved down from the place it left', () => {
    expect(rowMotion('minute', after(rowWalked('minute', 1))).settlingFrom)
      .toEqual({seat: {x: 0, y: -50}, drift: {x: 0, y: 0}});
  });

  test('should settle a row moved up from the place it left', () => {
    expect(rowMotion('hour', after(rowWalked('hour', 0))).settlingFrom)
      .toEqual({seat: {x: 0, y: 40}, drift: {x: 0, y: 0}});
  });
});

describe('the neighbors of a move', () => {
  test('should slide to the start by the width of a column that passed them toward the end', () => {
    expect(columnMotion('buys', after(columnWalked('trades', 2))).shoved).toEqual({toward: 'start', by: 80});
  });

  test('should slide to the end by the width of a column that passed them toward the start', () => {
    expect(columnMotion('trades', after(columnWalked('buys', 1))).shoved).toEqual({toward: 'end', by: 90});
  });

  test('should slide up by the height of a row that passed them going down', () => {
    expect(rowMotion('hour', after(rowWalked('minute', 1))).shoved).toEqual({toward: 'up', by: 40});
  });

  test('should slide down by the height of a row that passed them going up', () => {
    expect(rowMotion('minute', after(rowWalked('hour', 0))).shoved).toEqual({toward: 'down', by: 50});
  });
});

describe('a cell that is settling', () => {
  test('should be at rest once it has settled, while its neighbor still slides', () => {
    const settled = after(columnWalked('trades', 2), tableActions.settled({carry: {type: 'column', held: 'trades'}}));

    expect(order.filter(name => not(isAtRest(columnMotion(name, settled))))).toEqual(['buys']);
  });

  test('should be at rest once its row has settled, while the row beside it still slides', () => {
    const settled = after(rowWalked('minute', 1), tableActions.settled({carry: {type: 'row', held: 'minute'}}));

    expect(standing.filter(key => not(isAtRest(rowMotion(key, settled))))).toEqual(['hour']);
  });

  test('should go on settling when another move shoves it', () => {
    const settling = after(columnWalked('trades', 2));
    const from = columnMotion('trades', settling).settlingFrom;

    const shoved = tableReducer(settling, tableActions.columnWalkedTo({
      name: 'sells', to: 2, widths, order: arrangements.movedTo(order, 'trades', 2)
    }));

    expect(columnMotion('trades', shoved).settlingFrom).toEqual(from);
    expect(columnMotion('trades', shoved).shoved).toEqual({toward: 'end', by: 70});
  });

  test('should be at rest once another column is lifted', () => {
    const lifted = after(columnWalked('sells', 2), rowWalked('minute', 1), liftedTrades);

    expect(order.filter(name => not(isAtRest(columnMotion(name, lifted))))).toEqual(['trades']);
    expect(standing.filter(key => not(isAtRest(rowMotion(key, lifted))))).toEqual([]);
  });
});

describe('a cell where a sliding column and a sliding row meet', () => {
  const columnThenRow = after(columnWalked('trades', 2), rowWalked('minute', 1));

  test('should settle with its column', () => {
    expect(cellMotion('trades', 'minute', columnThenRow).settlingFrom)
      .toEqual({seat: {x: -90, y: 0}, drift: {x: 0, y: 0}});
  });

  test('should make way with its column', () => {
    expect(cellMotion('buys', 'hour', columnThenRow).shoved).toEqual({toward: 'start', by: 80});
  });

  test('should settle with its row once its column has settled', () => {
    const columnSettled = tableReducer(columnThenRow, tableActions.settled({carry: {type: 'column', held: 'trades'}}));

    expect(cellMotion('trades', 'minute', columnSettled).settlingFrom)
      .toEqual({seat: {x: 0, y: -50}, drift: {x: 0, y: 0}});
  });
});

describe('a cell of what is in hand', () => {
  test('should be carried with its column, as far as the pointer has gone', () => {
    const carried = after(liftedTrades, tableActions.drifted({clientX: 130, clientY: 25}));

    expect(cellMotion('trades', 'hour', carried).carriedAt.orNull()?.drift).toEqual({x: 30, y: 15});
  });

  test('should stay under the pointer once the row beside its own gives way', () => {
    const crossed = after(liftedMinute, tableActions.rowMovedBeside({
      row: 'minute', label: 'minute', neighbor: 'hour', heights, standing
    }));
    const hourFirst = arrangements.movedTo(standing, 'minute', 1);

    expect(tableReads.motionOfCell('buys', 'minute')(shown(crossed, order, hourFirst)).carriedAt.orNull()?.seat)
      .toEqual({x: 0, y: -50});
  });

  test('should leave the cells beside it in their own places', () => {
    const crossed = shown(after(liftedTrades, tradesPast('buys')), arrangements.movedTo(order, 'trades', 2));

    expect(order.filter(name => not(tableReads.motionOfCell(name, 'hour')(crossed).carriedAt.isNothing)))
      .toEqual(['trades']);
  });

  test('should be carried with its row', () => {
    const carried = after(liftedMinute);

    expect(standing.filter(key => not(cellMotion('buys', key, carried).carriedAt.isNothing))).toEqual(['minute']);
  });
});
