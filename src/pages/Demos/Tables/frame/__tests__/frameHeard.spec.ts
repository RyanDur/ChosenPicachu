import {frameHeard} from '../frameHeard';
import {frameHeardChange} from '../frameHeardChange';
import {TradesHeld, tradesHeld} from '../../tradesHeld';

const rows = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute']};
const trades: TradesHeld = {held: 2, cellsChanged: 25, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

describe('what the page has heard from the frame', () => {
  test('holds no rows before the frame tells them', () => {
    expect(frameHeard.rowsFactsIn(frameHeard.initial).orNull()).toBeNull();
  });

  test('holds the rows the frame told', () => {
    const heard = frameHeard.reduce(frameHeard.initial, frameHeardChange.rowsTold({facts: rows}));

    expect(frameHeard.rowsFactsIn(heard).orNull()).toEqual(rows);
  });

  test('keeps the rows when the table tells next', () => {
    const heard = [frameHeardChange.rowsTold({facts: rows}), frameHeardChange.told({facts: {arrangement: ['lookback']}})]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.rowsFactsIn(heard).orNull()).toEqual(rows);
  });

  test('has not stood for the rows alone', () => {
    expect(frameHeard.hasStood(
      frameHeard.reduce(frameHeard.initial, frameHeardChange.rowsTold({facts: rows}))
    )).toBe(false);
  });

  test('forgets the rows it was told once the frame loads again', () => {
    const heard = [frameHeardChange.rowsTold({facts: rows}), frameHeardChange.loaded({framed: window})]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.rowsFactsIn(heard).orNull()).toBeNull();
  });

  test('holds no trades before the frame tells them', () => {
    expect(frameHeard.tradesIn(frameHeard.initial)).toEqual(tradesHeld.noneYet);
  });

  test('holds the trades the frame told', () => {
    expect(frameHeard.tradesIn(frameHeard.reduce(frameHeard.initial, frameHeardChange.tradesHeld({trades}))))
      .toEqual(trades);
  });

  test('forgets the trades it was told once the frame loads again', () => {
    const heard = [
      frameHeardChange.loaded({framed: window}),
      frameHeardChange.tradesHeld({trades}),
      frameHeardChange.loaded({framed: window})
    ]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.tradesIn(heard)).toEqual(tradesHeld.noneYet);
  });

  test('holds what the frame says of the number pressed', () => {
    const heard = frameHeard.reduce(frameHeard.initial, frameHeardChange.numberSaid({said: 'this hour, vwap, $1.00'}));

    expect(frameHeard.saidIn(heard).orNull()).toBe('this hour, vwap, $1.00');
  });

  test('holds nothing said once the number pressed has none', () => {
    const heard = [frameHeardChange.numberSaid({said: 'this hour, vwap, $1.00'}), frameHeardChange.numberSaid()]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.saidIn(heard).orNull()).toBeNull();
  });

  test('holds the number the frame holds', () => {
    const heard = frameHeard.reduce(frameHeard.initial, frameHeardChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}));

    expect(frameHeard.numberHeldIn(heard).orNull()).toEqual({lookback: 'hour', measure: 'vwap'});
  });

  test('forgets the number the frame held once it loads again, so the page tells it once more', () => {
    const heard = [frameHeardChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}), frameHeardChange.loaded({framed: window})]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.numberHeldIn(heard).orNull()).toBeNull();
  });

  test('tells each load of the frame from the one before, though its window stays the same', () => {
    const firstLoad = frameHeard.reduce(frameHeard.initial, frameHeardChange.loaded({framed: window}));
    const nextLoad = frameHeard.reduce(firstLoad, frameHeardChange.loaded({framed: window}));

    expect(nextLoad.load).not.toBe(firstLoad.load);
    expect(nextLoad.load?.framed).toBe(window);
  });
});
