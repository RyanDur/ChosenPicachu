import {frameFacts} from '../frameFacts';
import {frameFactsChange} from '../frameFactsChange';
import {TradesFacts, tradesFacts} from '../../tradesFacts';

const rows = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute']};
const trades: TradesFacts = {held: 2, cellsChanged: 25, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

describe('what the page has heard from the frame', () => {
  test('holds no rows before the frame tells them', () => {
    expect(frameFacts.rowsIn(frameFacts.initial).orNull()).toBeNull();
  });

  test('holds the rows the frame told', () => {
    const state = frameFacts.reduce(frameFacts.initial, frameFactsChange.rowsTold({facts: rows}));

    expect(frameFacts.rowsIn(state).orNull()).toEqual(rows);
  });

  test('keeps the rows when the table tells next', () => {
    const state = [frameFactsChange.rowsTold({facts: rows}), frameFactsChange.told({facts: {arrangement: ['lookback']}})]
      .reduce(frameFacts.reduce, frameFacts.initial);

    expect(frameFacts.rowsIn(state).orNull()).toEqual(rows);
  });

  test('has not stood for the rows alone', () => {
    expect(frameFacts.hasStood(
      frameFacts.reduce(frameFacts.initial, frameFactsChange.rowsTold({facts: rows}))
    )).toBe(false);
  });

  test('forgets the rows it was told once the frame loads again', () => {
    const state = [frameFactsChange.rowsTold({facts: rows}), frameFactsChange.loaded({framed: window})]
      .reduce(frameFacts.reduce, frameFacts.initial);

    expect(frameFacts.rowsIn(state).orNull()).toBeNull();
  });

  test('holds no trades before the frame tells them', () => {
    expect(frameFacts.tradesIn(frameFacts.initial)).toEqual(tradesFacts.noneYet);
  });

  test('holds the trades the frame told', () => {
    expect(frameFacts.tradesIn(frameFacts.reduce(frameFacts.initial, frameFactsChange.tradesHeld({trades}))))
      .toEqual(trades);
  });

  test('forgets the trades it was told once the frame loads again', () => {
    const state = [
      frameFactsChange.loaded({framed: window}),
      frameFactsChange.tradesHeld({trades}),
      frameFactsChange.loaded({framed: window})
    ]
      .reduce(frameFacts.reduce, frameFacts.initial);

    expect(frameFacts.tradesIn(state)).toEqual(tradesFacts.noneYet);
  });

  test('holds what the frame says of the number pressed', () => {
    const state = frameFacts.reduce(frameFacts.initial, frameFactsChange.numberSaid({said: 'this hour, vwap, $1.00'}));

    expect(frameFacts.saidIn(state).orNull()).toBe('this hour, vwap, $1.00');
  });

  test('holds nothing said once the number pressed has none', () => {
    const state = [frameFactsChange.numberSaid({said: 'this hour, vwap, $1.00'}), frameFactsChange.numberSaid()]
      .reduce(frameFacts.reduce, frameFacts.initial);

    expect(frameFacts.saidIn(state).orNull()).toBeNull();
  });

  test('holds the number the frame holds', () => {
    const state = frameFacts.reduce(frameFacts.initial, frameFactsChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}));

    expect(frameFacts.numberHeldIn(state).orNull()).toEqual({lookback: 'hour', measure: 'vwap'});
  });

  test('forgets the number the frame held once it loads again, so the page tells it once more', () => {
    const state = [frameFactsChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}), frameFactsChange.loaded({framed: window})]
      .reduce(frameFacts.reduce, frameFacts.initial);

    expect(frameFacts.numberHeldIn(state).orNull()).toBeNull();
  });

  test('tells each load of the frame from the one before, though its window stays the same', () => {
    const firstLoad = frameFacts.reduce(frameFacts.initial, frameFactsChange.loaded({framed: window}));
    const nextLoad = frameFacts.reduce(firstLoad, frameFactsChange.loaded({framed: window}));

    expect(nextLoad.load).not.toBe(firstLoad.load);
    expect(nextLoad.load?.framed).toBe(window);
  });
});
