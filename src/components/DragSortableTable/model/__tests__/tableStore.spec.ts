import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {TableMiddleware, tableStore} from '../store';
import {threeColumnShares} from '../../__test_support';
import {tableActions} from '../actions';
import {Direction} from '../sorting';
import {tableReducer} from '../reducer';
import {tableState} from '../tableState';
import {arrangements} from '../arrangements';
import {tableReads} from '../reads';
import {Report} from '../report';

const noFloors = {};

type Step = Parameters<typeof tableReducer>[1];

const after = (...steps: Step[]) => steps.reduce(tableReducer, tableState.resting);

const widths = (state: typeof tableState.resting): readonly number[] =>
  Object.values(tableState.widthsOf(state).orElse({}));

describe('the table store', () => {
  test('a dispatch applies the reducer and every subscriber hears it once', () => {
    const store = tableStore();
    const heard: (readonly number[])[] = [];
    store.subscribe(() => heard.push(widths(store.state)));

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));

    expect(widths(store.state)).toEqual([40, 30, 30]);
    expect(heard).toEqual([[40, 30, 30]]);
  });

  test('the reducer applies its own actions', () => {
    const measuredState = tableReducer(
      tableState.resting,
      tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors})
    );

    expect(widths(measuredState)).toEqual([40, 30, 30]);
  });

  test('floors measured again, as when the window narrows, leave the shares a link was raised to', () => {
    const store = tableStore();
    store.dispatch(tableActions.widthsGiven({widths: threeColumnShares(40, 30), floors: {trades: 35}}));

    store.dispatch(tableActions.floorsMeasured({floors: {trades: 45}}));

    expect(widths(store.state)).toEqual([35, 35, 30]);
  });

  test('floors measured again unchanged leave the table as it was, so nothing redraws', () => {
    const store = tableStore();
    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: {trades: 20}}));
    const before = store.state;

    store.dispatch(tableActions.floorsMeasured({floors: {trades: 20}}));

    expect(store.state).toBe(before);
  });

  test('floors measured while the table holds no shares leave the table as it was, so nothing redraws', () => {
    const store = tableStore();
    const before = store.state;

    store.dispatch(tableActions.floorsMeasured({floors: {trades: 35}}));

    expect(store.state).toBe(before);
  });

  test("the reducer hands back the same state for anyone else's action", () => {
    const untouched = tableReducer(tableState.resting, {type: 'userArrived'});

    expect(untouched).toBe(tableState.resting);
  });

  test('an unsubscribed listener hears nothing more', () => {
    const store = tableStore();
    let heard = 0;
    const leave = store.subscribe(() => heard++);

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));
    leave();
    store.dispatch(tableActions.measured({widths: threeColumnShares(50, 20), floors: noFloors}));

    expect(heard).toBe(1);
  });

  test('the state read between dispatches is the same value', () => {
    const store = tableStore();

    expect(store.state).toBe(store.state);
    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));
    expect(store.state).toBe(store.state);
  });

  test('middleware sees every dispatch before the reducer runs', () => {
    const seen: (readonly number[])[] = [];
    const watching: TableMiddleware = () => next => action => {
      seen.push(widths(store.state));
      next(action);
    };
    const store = tableStore(watching);

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));

    expect(seen).toEqual([[]]);
    expect(widths(store.state)).toEqual([40, 30, 30]);
  });

  test("nothing outside can swap the store's dispatch or its state", () => {
    const store = tableStore();

    expect(Reflect.set(store, 'dispatch', () => undefined)).toBe(false);
    expect(Reflect.set(store, 'state', tableState.resting)).toBe(false);
  });

  test('a middleware has two dispatches: next goes down the chain, the api goes back to the top', () => {
    const passed: string[] = [];
    const outer: TableMiddleware = () => next => action => {
      passed.push('outer');
      next(action);
    };
    const inner: TableMiddleware = api => next => action => {
      passed.push('inner');
      next(action);
      if (passed.length === 2) {
        api.dispatch(tableActions.measured({widths: threeColumnShares(50, 20), floors: noFloors}));
      }
    };
    const store = tableStore(outer, inner);

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));

    expect(passed).toEqual(['outer', 'inner', 'outer', 'inner']);
    expect(widths(store.state)).toEqual([50, 20, 30]);
  });

  test('a listener sees the state before and after the change, and can dispatch again', () => {
    const store = tableStore();
    const heard: [readonly number[], readonly number[]][] = [];
    store.subscribe((previous, current, dispatch) => {
      heard.push([widths(previous), widths(current())]);
      if (heard.length === 1) {
        dispatch(tableActions.measured({widths: threeColumnShares(50, 20), floors: noFloors}));
      }
    });

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));

    expect(heard).toEqual([
      [[], [40, 30, 30]],
      [[40, 30, 30], [50, 20, 30]]
    ]);
  });

  test('the pattern holds its order: middleware, then the reducer, then the listeners', () => {
    const order: string[] = [];
    const recording: TableMiddleware = () => next => action => {
      order.push('middleware');
      next(action);
      order.push('middleware after');
    };
    const store = tableStore(recording);
    store.subscribe(previous => order.push(`listener saw ${widths(previous).join()} become ${widths(store.state).join()}`));

    store.dispatch(tableActions.measured({widths: threeColumnShares(40, 30), floors: noFloors}));

    expect(order).toEqual(['middleware', 'listener saw  become 40,30,30', 'middleware after']);
  });
});

describe('the arrangement', () => {
  const trades: Readonly<Record<string, number>> = {'this minute': 3, 'this hour': 9, session: 5};
  const sortKeyOf = (row: string, column: string): Maybe<number> => column === 'trades' ? maybe(trades[row]) : nothing();
  const arranged = arrangements.of(['lookback', 'trades', 'buys'], ['this minute', 'this hour']);

  test('keys that arrive later sit after the ones still seated, and the sort ranks them all', () => {
    const byTrades = arrangements.reducer(arranged, arrangements.sorted({column: 'trades', direction: some<Direction>('descending')}));

    const more = arrangements.reducer(byTrades, arrangements.arrived({keys: ['this minute', 'this hour', 'session']}));

    expect(more.rows).toEqual(['this minute', 'this hour', 'session']);
    expect(arrangements.standingOf(more, sortKeyOf)).toEqual(['this hour', 'session', 'this minute']);
  });

  test('an order given whole replaces the columns and leaves the rows and the sort as they were', () => {
    const byTrades = arrangements.reducer(arranged, arrangements.sorted({column: 'trades', direction: some<Direction>('descending')}));

    const rearranged = arrangements.reducer(byTrades, arrangements.columnsGiven({columns: ['lookback', 'buys', 'trades']}));

    expect(rearranged).toEqual({...byTrades, columns: ['lookback', 'buys', 'trades']});
  });

  test('an order of rows given whole replaces the rows and leaves the columns and the sort as they were', () => {
    const byTrades = arrangements.reducer(arranged, arrangements.sorted({column: 'trades', direction: some<Direction>('descending')}));

    const rearranged = arrangements.reducer(byTrades, arrangements.rowsGiven({rows: ['this hour', 'this minute']}));

    expect(rearranged).toEqual({...byTrades, rows: ['this hour', 'this minute']});
  });

  test('a foreign action leaves the arrangement as it was', () => {
    const tradeBatch = {type: 'tradesArrived', trades: []};

    expect(arrangements.reducer(arranged, tradeBatch)).toBe(arranged);
  });
});

describe('a lift', () => {
  test('clears the report the last move left', () => {
    const order = ['trades', 'volume', 'price', 'lookback'];
    const widths = {trades: 100, volume: 80, price: 80, lookback: 60};
    const walked = tableReducer(tableState.resting, tableActions.columnWalkedTo({name: 'volume', to: 2, widths, order}));
    const grab = {
      survey: {left: 0, top: 0, width: 320, height: 200, columnWidths: widths, rowHeights: {}},
      stoodAt: 100,
      at: {x: 140, y: 10}
    };

    const lifted = tableReducer(walked, tableActions.lifted({carry: {type: 'column', held: 'price'}, grab}));

    expect(walked.report).toBeDefined();
    expect(lifted.report).toBeUndefined();
  });
});

describe('a held row', () => {
  const standing = ['minute', 'hour', 'session'];
  const rowHeights = {minute: 40, hour: 40, session: 40};
  const lifted = tableReducer(tableState.resting, tableActions.lifted({carry: {type: 'row', held: 'session'}, grab: {
    survey: {left: 0, top: 0, width: 360, height: 120, columnWidths: {}, rowHeights},
    stoodAt: 80,
    at: {x: 10, y: 100}
  }}));
  const landingOf = (shown: readonly string[]): readonly string[] =>
    tableReads.rowDrag('session')({state: lifted, columns: [], rows: []})
      .mBind(held => tableState.rowLanding(held, shown)).orElse([]);

  test('lands on the order the page shows once it stands somewhere new', () => {
    expect(landingOf(['session', 'minute', 'hour'])).toEqual(['session', 'minute', 'hour']);
  });

  test('lands nowhere when the page shows the order it was lifted from', () => {
    expect(landingOf(standing)).toEqual([]);
  });

  test('stays under the pointer once the row above it gives way', () => {
    expect(tableState.carriedOffset(lifted, [], ['minute', 'session', 'hour']).seat).toEqual({x: 0, y: 40});
  });
});

describe('a held column', () => {
  const order = ['lookback', 'trades', 'buys', 'sells', 'change'];
  const widths = {lookback: 60, trades: 80, buys: 80, sells: 80, change: 60};
  const grab = {
    survey: {left: 0, top: 0, width: 360, height: 200, columnWidths: widths, rowHeights: {}},
    stoodAt: 60,
    at: {x: 100, y: 10}
  };
  const heldTrades = tableReducer(tableState.resting, tableActions.lifted({carry: {type: 'column', held: 'trades'}, grab}));
  const landingOf = (state: typeof tableState.resting): readonly string[] =>
    tableState.dragOfColumn(state, 'trades').mBind(tableState.landing).orElse([]);

  test('lands on the order its crossings made, though each crossing told the order the page last showed', () => {
    const crossed = [
      tableActions.columnMovedBeside({name: 'trades', neighbor: 'buys', widths, order}),
      tableActions.columnMovedBeside({name: 'trades', neighbor: 'sells', widths, order})
    ].reduce(tableReducer, heldTrades);

    expect(landingOf(crossed)).toEqual(['lookback', 'buys', 'sells', 'trades', 'change']);
  });

  test('lands nowhere when its crossings bring it back to where it was grabbed', () => {
    const crossed = [
      tableActions.columnMovedBeside({name: 'trades', neighbor: 'buys', widths, order}),
      tableActions.columnMovedBeside({name: 'trades', neighbor: 'lookback', widths, order})
    ].reduce(tableReducer, heldTrades);

    expect(landingOf(crossed)).toEqual([]);
  });

  test('moves its order in hand once when a crossing is told twice against the order the page last showed', () => {
    const crossingBuys = tableActions.columnMovedBeside({name: 'trades', neighbor: 'buys', widths, order});
    const twice = [crossingBuys, crossingBuys].reduce(tableReducer, heldTrades);

    expect(landingOf(twice)).toEqual(['lookback', 'buys', 'trades', 'sells', 'change']);
  });

  test('tells the page each crossing at its place in hand, so the page shows the order it would land on', () => {
    const crossed = tableReducer(heldTrades, tableActions.columnMovedBeside({name: 'trades', neighbor: 'buys', widths, order}));
    const page = tableState.placeInHand(crossed, 'trades').map(to => arrangements.movedTo(order, 'trades', to)).orElse(order);

    expect(page).toEqual(tableState.dragOfColumn(crossed, 'trades').map(drag => drag.orderInHand).orElse([]));
  });

  test('lands nowhere when it was only pressed', () => {
    expect(landingOf(heldTrades)).toEqual([]);
  });
});

describe('a resize', () => {
  test('keeps the shares and takes the new floors when a handle is pressed again', () => {
    const pressedAgain = after(
      tableActions.awoken({widths: threeColumnShares(40, 30), floors: noFloors}),
      tableActions.awoken({widths: threeColumnShares(20, 50), floors: {lookback: 35}})
    );

    const narrowed = tableReducer(pressedAgain, tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: -20}));

    expect(widths(pressedAgain)).toEqual([40, 30, 30]);
    expect(widths(narrowed)).toEqual([35, 35, 30]);
  });

  test('says nothing when it ends on the whole percent it began at, however far the fractions drifted', () => {
    const ended = after(
      tableActions.measured({
        widths: {lookback: 12.999544950163525, trades: 40, buys: 47.000455049836475},
        floors: noFloors
      }),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 1}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: -1.000012166}),
      tableActions.arrowLifted({column: 'lookback'}));

    expect(ended.report).toBeUndefined();
  });

  test('says nothing when a handle dragged away from a half percent comes home', () => {
    const home = 729.90625;
    const ended = after(
      tableActions.measured({widths: {lookback: 26, vwap: 12.5, change: 61.5}, floors: noFloors}),
      tableActions.gripped({column: 'vwap', grip: {fromX: home, pxPerShare: 6.2400001}, pointerId: 1}),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0]
        .map(step => tableActions.handleDragged({column: 'vwap', neighbor: 'change', pointer: {clientX: home + 5 * step, pointerId: 1}})),
      tableActions.handleReleased({column: 'vwap', pointerId: 1}));

    expect(ended.report).toBeUndefined();
  });

  test('a handle dragged until its neighbor meets its floor, and back, ends where it began', () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 40, vwap: 12, change: 48}, floors: {change: 44}}),
      tableActions.gripped({column: 'vwap', grip: {fromX: 500, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'vwap', neighbor: 'change', pointer: {clientX: 560, pointerId: 1}}),
      tableActions.handleDragged({column: 'vwap', neighbor: 'change', pointer: {clientX: 500, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).orNull()).toEqual({lookback: 40, vwap: 12, change: 48});
  });

  test('says the new share when it ends on another whole percent', () => {
    const ended = after(
      tableActions.measured({
        widths: {lookback: 12.999544950163525, trades: 40, buys: 47.000455049836475},
        floors: noFloors
      }),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}),
      tableActions.arrowLifted({column: 'lookback'}));

    expect(ended.report).toEqual({type: 'share', name: 'lookback', share: 14.999544950163525});
  });

  test('an arrow on another handle ends a keyboard resize and says its new share', () => {
    const ended = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}),
      tableActions.tradedBy({column: 'trades', neighbor: 'buys', delta: 1}));

    expect(ended.report).toEqual({type: 'share', name: 'lookback', share: 15});
  });

  test('a press on another handle ends a keyboard resize and says its new share', () => {
    const ended = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}),
      tableActions.gripped({column: 'trades', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}));

    expect(ended.report).toEqual({type: 'share', name: 'lookback', share: 15});
  });

  test('hands over every share once it ends on another whole percent', () => {
    const traded = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}));

    const ended = tableReducer(traded, tableActions.arrowLifted({column: 'lookback'}));

    expect(tableState.resized(traded, ended).orNull())
      .toEqual({column: 'lookback', shares: {lookback: 15, trades: 38, buys: 47}});
  });

  test('hands over nothing when it ends on the whole percent it began at', () => {
    const traded = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 0.4}));

    const ended = tableReducer(traded, tableActions.arrowLifted({column: 'lookback'}));

    expect(tableState.resized(traded, ended).isNothing).toBe(true);
  });

  test('hands over nothing while it is still under way', () => {
    const traded = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}));

    const tradedAgain = tableReducer(traded, tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}));

    expect(tableState.resized(traded, tradedAgain).isNothing).toBe(true);
  });

  test('hands over nothing for a step after the one that ended it', () => {
    const ended = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}),
      tableActions.arrowLifted({column: 'lookback'}));

    const leftAfter = tableReducer(ended, tableActions.handleLeft({column: 'lookback'}));

    expect(tableState.resized(ended, leftAfter).isNothing).toBe(true);
  });

  test('a lifted arrow leaves a pointer drag of the same column under way', () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 1}),
      tableActions.arrowLifted({column: 'lookback'}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
  });

  test('a pointer moving while an arrow holds the resize trades nothing', () => {
    const keyed = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 200, pointerId: 1}}));

    expect(tableState.widthsOf(keyed).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(14);
  });

  test('a pointer move on a handle that holds no grip trades nothing', () => {
    const elsewhere = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'trades', neighbor: 'buys', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(elsewhere).orNull()).toEqual({lookback: 13, trades: 40, buys: 47});
  });

  test('a release on another handle leaves the grip under way', () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleReleased({column: 'trades', pointerId: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
  });

  test('a release on the gripped handle ends the grip and says its new share', () => {
    const released = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}),
      tableActions.handleReleased({column: 'lookback', pointerId: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 200, pointerId: 1}}));

    expect(tableState.widthsOf(released).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
    expect(released.report).toEqual({type: 'share', name: 'lookback', share: 15});
  });

  test("a second pointer's press on another handle leaves the first pointer's drag under way", () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.gripped({column: 'trades', grip: {fromX: 300, pxPerShare: 10}, pointerId: 2}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
  });

  test('a press from the pointer whose release was lost ends its old resize and grips the new handle', () => {
    const regripped = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}),
      tableActions.gripped({column: 'trades', grip: {fromX: 300, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'trades', neighbor: 'buys', pointer: {clientX: 320, pointerId: 1}}));

    expect(regripped.report).toEqual({type: 'share', name: 'lookback', share: 15});
    expect(tableState.widthsOf(regripped).orNull()).toEqual({lookback: 15, trades: 40, buys: 45});
  });

  test('a release replayed for a pointer whose capture was lost hands the resize to the next pointer', () => {
    const takenOver = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleReleased({column: 'lookback', pointerId: 1}),
      tableActions.gripped({column: 'trades', grip: {fromX: 300, pxPerShare: 10}, pointerId: 2}),
      tableActions.handleDragged({column: 'trades', neighbor: 'buys', pointer: {clientX: 320, pointerId: 2}}));

    expect(tableState.widthsOf(takenOver).orNull()).toEqual({lookback: 13, trades: 42, buys: 45});
  });

  test("a second pointer's drag trades nothing while the first pointer holds a handle", () => {
    const held = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.gripped({column: 'trades', grip: {fromX: 300, pxPerShare: 10}, pointerId: 2}),
      tableActions.handleDragged({column: 'trades', neighbor: 'buys', pointer: {clientX: 350, pointerId: 2}}));

    expect(tableState.widthsOf(held).orNull()).toEqual({lookback: 13, trades: 40, buys: 47});
  });

  test("a blur of the gripped handle leaves the pointer's drag under way", () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleLeft({column: 'lookback'}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
  });

  test("a second pointer lifting from the gripped handle leaves the first pointer's drag under way", () => {
    const dragged = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleReleased({column: 'lookback', pointerId: 2}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}));

    expect(tableState.widthsOf(dragged).mBind(({lookback}) => maybe(lookback)).orNull()).toBe(15);
  });
});

describe('widths a link gives', () => {
  test('become the table’s shares', () => {
    const given = after(tableActions.widthsGiven({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}));

    expect(tableState.widthsOf(given).orNull()).toEqual({lookback: 13, trades: 40, buys: 47});
  });

  test('raise a share under its floor to the floor, taken from the column with the most room above its own', () => {
    const given = after(tableActions.widthsGiven(
      {widths: {lookback: 8, trades: 40, buys: 52},
        floors: {lookback: 10, trades: 30, buys: 5}}));

    expect(tableState.widthsOf(given).orNull()).toEqual({lookback: 10, trades: 40, buys: 50});
  });

  test('raise a share under the slimmest a column may be, where no floor was measured', () => {
    const given = after(tableActions.widthsGiven({widths: {lookback: 3, trades: 40, buys: 57}, floors: noFloors}));

    expect(tableState.widthsOf(given).orNull()).toEqual({lookback: 5, trades: 40, buys: 55});
  });

  test('keep a share under its floor where no column has room above its own to give', () => {
    const given = after(tableActions.widthsGiven({widths: {a: 3, b: 3, c: 94}, floors: {a: 10, b: 10, c: 99}}));

    expect(tableState.widthsOf(given).orNull()).toEqual({a: 3, b: 3, c: 94});
  });

  test('raise a share under its floor with room taken from as many columns as it needs', () => {
    const given = after(tableActions.widthsGiven({
      widths: {a: 2, b: 8, c: 8, d: 82},
      floors: {a: 10, b: 5, c: 5, d: 80}
    }));

    expect(tableState.widthsOf(given).orNull()).toEqual({a: 10, b: 5, c: 5, d: 80});
  });

  test('become a lone column’s share', () => {
    const given = after(tableActions.widthsGiven({widths: {a: 100}, floors: noFloors}));

    expect(tableState.widthsOf(given).orNull()).toEqual({a: 100});
  });

  test('are forgotten when the link that gave them is left', () => {
    const forgotten = after(
      tableActions.widthsGiven({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.widthsForgotten());

    expect(tableState.widthsOf(forgotten).isNothing).toBe(true);
  });
});

describe('a held column carried onto an end of the table', () => {
  const order = ['lookback', 'trades', 'buys', 'sells', 'change'];
  const widths = {lookback: 60, trades: 80, buys: 80, sells: 80, change: 60};
  const survey = {left: 0, top: 0, width: 360, height: 200, columnWidths: widths, rowHeights: {}};
  const heldBuys = tableReducer(tableState.resting, tableActions.lifted({
    carry: {type: 'column', held: 'buys'}, grab: {survey, stoodAt: 140, at: {x: 180, y: 10}}
  }));
  const landingOf = (state: typeof tableState.resting): readonly string[] =>
    tableState.dragOfColumn(state, 'buys').mBind(tableState.landing).orElse([]);

  test('lands beside the first column, which keeps its place', () => {
    const carried = tableReducer(heldBuys, tableActions.columnMovedBeside({name: 'buys', neighbor: 'lookback', widths, order}));

    expect(landingOf(carried)).toEqual(['lookback', 'buys', 'trades', 'sells', 'change']);
  });

  test('lands beside the last column, which keeps its place', () => {
    const carried = tableReducer(heldBuys, tableActions.columnMovedBeside({name: 'buys', neighbor: 'change', widths, order}));

    expect(landingOf(carried)).toEqual(['lookback', 'trades', 'sells', 'buys', 'change']);
  });
});

describe('a held row carried past its neighbors', () => {
  const standing = ['minute', 'hour', 'session'];
  const heights = {minute: 40, hour: 40, session: 40};
  const carry = {type: 'row' as const, held: 'session'};
  const grab = {
    survey: {left: 0, top: 0, width: 360, height: 120, columnWidths: {}, rowHeights: heights},
    stoodAt: 80,
    at: {x: 10, y: 100}
  };

  test('is reported once, where it is dropped, and not at each row it crosses', () => {
    const store = tableStore();
    const reported: Report[] = [];
    store.subscribe((previous, current) => {
      const {report} = current();
      if (report && report !== previous.report) {
        reported.push(report);
      }
    });
    store.dispatch(tableActions.lifted({carry, grab}));

    store.dispatch(tableActions.rowMovedBeside({row: 'session', label: 'session', neighbor: 'hour', heights, standing}));
    store.dispatch(tableActions.rowMovedBeside({
      row: 'session', label: 'session', neighbor: 'minute', heights, standing: ['minute', 'session', 'hour']
    }));
    store.dispatch(tableActions.dropped({
      carry,
      from: tableState.offsetWithoutDrift({x: 0, y: 0}),
      landing: {name: 'session', order: ['session', 'minute', 'hour']}
    }));

    expect(reported).toEqual([{type: 'row', name: 'session', landedAt: 0, outOf: 3}]);
  });
});

describe('a resize by hand and by key', () => {
  const toldOver = (...steps: Step[]): readonly unknown[] => steps
    .map((step, at) => {
      const before = after(...steps.slice(0, at));
      return tableState.resized(before, tableReducer(before, step));
    })
    .flatMap(told => told.map(resized => [resized]).orElse([]));

  test('a drag stops a column at the floor an arrow stops it at', () => {
    const measured = tableActions.measured({widths: {trades: 30, buys: 30, sells: 40}, floors: {buys: 19}});
    const narrowed = tableActions.tradedBy({column: 'buys', neighbor: 'sells', delta: -2});

    const keyed = after(measured, narrowed, narrowed, narrowed, narrowed, narrowed, narrowed, narrowed);
    const dragged = after(
      measured,
      tableActions.gripped({column: 'buys', grip: {fromX: 500, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'buys', neighbor: 'sells', pointer: {clientX: 200, pointerId: 1}}));

    expect(tableState.widthsOf(keyed).orNull()).toEqual({trades: 30, buys: 19, sells: 51});
    expect(tableState.widthsOf(dragged).orNull()).toEqual({trades: 30, buys: 19, sells: 51});
  });

  test('an arrow back from the floor widens the column at once, however often the reader pressed on at the floor', () => {
    const narrowed = tableActions.tradedBy({column: 'buys', neighbor: 'sells', delta: -2});

    const widened = after(
      tableActions.measured({widths: {trades: 30, buys: 20, sells: 50}, floors: {buys: 19}}),
      narrowed, narrowed, narrowed,
      tableActions.tradedBy({column: 'buys', neighbor: 'sells', delta: 2}));

    expect(tableState.widthsOf(widened).orNull()).toEqual({trades: 30, buys: 21, sells: 49});
  });

  test('a drag and an arrow widen a column only until the one beside it meets its floor', () => {
    const measured = tableActions.measured({widths: {lookback: 40, vwap: 12, change: 48}, floors: {change: 45}});
    const widened = tableActions.tradedBy({column: 'vwap', neighbor: 'change', delta: 2});

    const keyed = after(measured, widened, widened, widened);
    const dragged = after(
      measured,
      tableActions.gripped({column: 'vwap', grip: {fromX: 500, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'vwap', neighbor: 'change', pointer: {clientX: 560, pointerId: 1}}));

    expect(tableState.widthsOf(keyed).orNull()).toEqual({lookback: 40, vwap: 15, change: 45});
    expect(tableState.widthsOf(dragged).orNull()).toEqual({lookback: 40, vwap: 15, change: 45});
  });

  test('a second resize says its share in place of the first one’s', () => {
    const resizedTwice = after(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.tradedBy({column: 'lookback', neighbor: 'trades', delta: 2}),
      tableActions.arrowLifted({column: 'lookback'}),
      tableActions.tradedBy({column: 'trades', neighbor: 'buys', delta: 2}),
      tableActions.arrowLifted({column: 'trades'}));

    expect(resizedTwice.report).toEqual({type: 'share', name: 'trades', share: 40});
  });

  test('a handle dragged, let go and then left tells its share once', () => {
    const told = toldOver(
      tableActions.measured({widths: {lookback: 13, trades: 40, buys: 47}, floors: noFloors}),
      tableActions.gripped({column: 'lookback', grip: {fromX: 100, pxPerShare: 10}, pointerId: 1}),
      tableActions.handleDragged({column: 'lookback', neighbor: 'trades', pointer: {clientX: 120, pointerId: 1}}),
      tableActions.handleReleased({column: 'lookback', pointerId: 1}),
      tableActions.handleReleased({column: 'lookback', pointerId: 1}),
      tableActions.handleLeft({column: 'lookback'}));

    expect(told).toEqual([{column: 'lookback', shares: {lookback: 15, trades: 38, buys: 47}}]);
  });
});
