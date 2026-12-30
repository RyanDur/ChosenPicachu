import {frameReport} from '../frameReport';
import {frameReportChange} from '../frameReportChange';
import {TradesReport, tradesReport} from '../../tradesReport';

const rows = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute']};
const trades: TradesReport = {held: 2, cellsChanged: 25, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

describe('what the page has heard from the frame', () => {
  test('holds no rows before the frame tells them', () => {
    expect(frameReport.rowsFactsIn(frameReport.initial).orNull()).toBeNull();
  });

  test('holds the rows the frame told', () => {
    const report = frameReport.reduce(frameReport.initial, frameReportChange.rowsTold({facts: rows}));

    expect(frameReport.rowsFactsIn(report).orNull()).toEqual(rows);
  });

  test('keeps the rows when the table tells next', () => {
    const report = [frameReportChange.rowsTold({facts: rows}), frameReportChange.told({facts: {arrangement: ['lookback']}})]
      .reduce(frameReport.reduce, frameReport.initial);

    expect(frameReport.rowsFactsIn(report).orNull()).toEqual(rows);
  });

  test('has not stood for the rows alone', () => {
    expect(frameReport.hasStood(
      frameReport.reduce(frameReport.initial, frameReportChange.rowsTold({facts: rows}))
    )).toBe(false);
  });

  test('forgets the rows it was told once the frame loads again', () => {
    const report = [frameReportChange.rowsTold({facts: rows}), frameReportChange.loaded({framed: window})]
      .reduce(frameReport.reduce, frameReport.initial);

    expect(frameReport.rowsFactsIn(report).orNull()).toBeNull();
  });

  test('holds no trades before the frame tells them', () => {
    expect(frameReport.tradesIn(frameReport.initial)).toEqual(tradesReport.noneYet);
  });

  test('holds the trades the frame told', () => {
    expect(frameReport.tradesIn(frameReport.reduce(frameReport.initial, frameReportChange.tradesHeld({trades}))))
      .toEqual(trades);
  });

  test('forgets the trades it was told once the frame loads again', () => {
    const report = [
      frameReportChange.loaded({framed: window}),
      frameReportChange.tradesHeld({trades}),
      frameReportChange.loaded({framed: window})
    ]
      .reduce(frameReport.reduce, frameReport.initial);

    expect(frameReport.tradesIn(report)).toEqual(tradesReport.noneYet);
  });

  test('holds what the frame says of the number pressed', () => {
    const report = frameReport.reduce(frameReport.initial, frameReportChange.numberSaid({said: 'this hour, vwap, $1.00'}));

    expect(frameReport.saidIn(report).orNull()).toBe('this hour, vwap, $1.00');
  });

  test('holds nothing said once the number pressed has none', () => {
    const report = [frameReportChange.numberSaid({said: 'this hour, vwap, $1.00'}), frameReportChange.numberSaid()]
      .reduce(frameReport.reduce, frameReport.initial);

    expect(frameReport.saidIn(report).orNull()).toBeNull();
  });

  test('holds the number the frame holds', () => {
    const report = frameReport.reduce(frameReport.initial, frameReportChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}));

    expect(frameReport.numberHeldIn(report).orNull()).toEqual({lookback: 'hour', measure: 'vwap'});
  });

  test('forgets the number the frame held once it loads again, so the page tells it once more', () => {
    const report = [frameReportChange.numberHeld({held: {lookback: 'hour', measure: 'vwap'}}), frameReportChange.loaded({framed: window})]
      .reduce(frameReport.reduce, frameReport.initial);

    expect(frameReport.numberHeldIn(report).orNull()).toBeNull();
  });

  test('tells each load of the frame from the one before, though its window stays the same', () => {
    const firstLoad = frameReport.reduce(frameReport.initial, frameReportChange.loaded({framed: window}));
    const nextLoad = frameReport.reduce(firstLoad, frameReportChange.loaded({framed: window}));

    expect(nextLoad.load).not.toBe(firstLoad.load);
    expect(nextLoad.load?.framed).toBe(window);
  });
});
