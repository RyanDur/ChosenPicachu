import {frameState} from '../frameState';
import {frameStateChange} from '../frameStateChange';
import {TradesFacts, tradesFacts} from '../../tradesFacts';

const rows = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute']};
const trades: TradesFacts = {held: 2, cellsChanged: 25, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

describe('what the page has heard from the frame', () => {
  test('holds no rows before the frame tells them', () => {
    expect(frameState.rowsFactsIn(frameState.initial).orNull()).toBeNull();
  });

  test('holds the rows the frame told', () => {
    const state = frameState.reduce(frameState.initial, frameStateChange.rowsTold({facts: rows}));

    expect(frameState.rowsFactsIn(state).orNull()).toEqual(rows);
  });

  test('keeps the rows when the table tells next', () => {
    const state = [frameStateChange.rowsTold({facts: rows}), frameStateChange.told({facts: {arrangement: ['lookback']}})]
      .reduce(frameState.reduce, frameState.initial);

    expect(frameState.rowsFactsIn(state).orNull()).toEqual(rows);
  });

  test('has not stood for the rows alone', () => {
    expect(frameState.hasStood(
      frameState.reduce(frameState.initial, frameStateChange.rowsTold({facts: rows}))
    )).toBe(false);
  });

  test('forgets the rows it was told once the frame loads again', () => {
    const state = [frameStateChange.rowsTold({facts: rows}), frameStateChange.loaded({framed: window})]
      .reduce(frameState.reduce, frameState.initial);

    expect(frameState.rowsFactsIn(state).orNull()).toBeNull();
  });

  test('holds no trades before the frame tells them', () => {
    expect(frameState.tradesIn(frameState.initial)).toEqual(tradesFacts.noneYet);
  });

  test('holds the trades the frame told', () => {
    expect(frameState.tradesIn(frameState.reduce(frameState.initial, frameStateChange.tradesHeld({trades}))))
      .toEqual(trades);
  });

  test('forgets the trades it was told once the frame loads again', () => {
    const state = [
      frameStateChange.loaded({framed: window}),
      frameStateChange.tradesHeld({trades}),
      frameStateChange.loaded({framed: window})
    ]
      .reduce(frameState.reduce, frameState.initial);

    expect(frameState.tradesIn(state)).toEqual(tradesFacts.noneYet);
  });

  test('holds what the frame says of the number pressed', () => {
    const state = frameState.reduce(frameState.initial, frameStateChange.numberSaid({said: 'this hour, vwap, $1.00'}));

    expect(frameState.saidIn(state).orNull()).toBe('this hour, vwap, $1.00');
  });

  test('holds nothing said once the number pressed has none', () => {
    const state = [frameStateChange.numberSaid({said: 'this hour, vwap, $1.00'}), frameStateChange.numberSaid()]
      .reduce(frameState.reduce, frameState.initial);

    expect(frameState.saidIn(state).orNull()).toBeNull();
  });

  test('holds the number the frame holds', () => {
    const state = frameState.reduce(frameState.initial, frameStateChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}));

    expect(frameState.numberHeldIn(state).orNull()).toEqual({lookback: 'hour', measure: 'vwap'});
  });

  test('forgets the number the frame held once it loads again, so the page tells it once more', () => {
    const state = [frameStateChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}), frameStateChange.loaded({framed: window})]
      .reduce(frameState.reduce, frameState.initial);

    expect(frameState.numberHeldIn(state).orNull()).toBeNull();
  });

  test('tells each load of the frame from the one before, though its window stays the same', () => {
    const firstLoad = frameState.reduce(frameState.initial, frameStateChange.loaded({framed: window}));
    const nextLoad = frameState.reduce(firstLoad, frameStateChange.loaded({framed: window}));

    expect(nextLoad.load).not.toBe(firstLoad.load);
    expect(nextLoad.load?.framed).toBe(window);
  });
});
