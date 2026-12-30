import {nothing, some} from '@ryandur/sand';
import {numberSets} from '../../builds/StillTable';
import {cells} from '@components/market/lookbacks';
import {pressedNumber} from '../pressedNumber';

const {rows} = numberSets.shown('set-1', {rows: cells.waiting, busy: true, refused: false});

describe('the pressed number, as the address holds it', () => {
  test('should read a lookback and a measure', () => {
    expect(pressedNumber.decoder.decode('five-minutes,vwap')).toBe('five-minutes,vwap');
  });

  test('should refuse a lookback the table does not have', () => {
    expect(pressedNumber.decoder.decode('ten-minutes,vwap')).toBeNull();
  });

  test('should refuse a measure the table does not have', () => {
    expect(pressedNumber.decoder.decode('five-minutes,price')).toBeNull();
  });

  test('should refuse the lookback column, which holds no number', () => {
    expect(pressedNumber.decoder.decode('five-minutes,lookback')).toBeNull();
  });

  test('should refuse a lookback and a measure with anything written after them', () => {
    expect(pressedNumber.decoder.decode('five-minutes,vwap,')).toBeNull();
  });

  test('should write the number it read', () => {
    expect(pressedNumber.numberIn('hour,trades').map(pressedNumber.writtenFrom).orNull()).toBe('hour,trades');
  });
});

describe('the number a key presses', () => {
  const vwap = {lookback: 'five-minutes', measure: 'vwap'} as const;
  const trades = {lookback: 'hour', measure: 'trades'} as const;
  const first = {lookback: 'minute', measure: 'trades'} as const;
  const last = {lookback: 'session', measure: 'change'} as const;

  test('should be the next measure on the right arrow', () => {
    expect(pressedNumber.keyed('ArrowRight', vwap, some(vwap)).orNull())
      .toEqual({lookback: 'five-minutes', measure: 'change'});
  });

  test('should be the measure before on the left arrow', () => {
    expect(pressedNumber.keyed('ArrowLeft', vwap, some(vwap)).orNull())
      .toEqual({lookback: 'five-minutes', measure: 'volume'});
  });

  test('should be the next lookback on the down arrow', () => {
    expect(pressedNumber.keyed('ArrowDown', vwap, some(vwap)).orNull())
      .toEqual({lookback: 'fifteen-minutes', measure: 'vwap'});
  });

  test('should be the lookback before on the up arrow', () => {
    expect(pressedNumber.keyed('ArrowUp', vwap, some(vwap)).orNull()).toEqual({lookback: 'minute', measure: 'vwap'});
  });

  test('should step from the pressed number when another holds the focus', () => {
    expect(pressedNumber.keyed('ArrowRight', trades, some(vwap)).orNull())
      .toEqual({lookback: 'five-minutes', measure: 'change'});
  });

  test('should step from the focused number while none is pressed', () => {
    expect(pressedNumber.keyed('ArrowRight', trades, nothing()).orNull()).toEqual({lookback: 'hour', measure: 'buys'});
  });

  test('should stay where it is on the left arrow at the table’s first column of numbers', () => {
    expect(pressedNumber.keyed('ArrowLeft', first, some(first)).orNull()).toEqual(first);
  });

  test('should stay where it is on the up arrow at the table’s first row', () => {
    expect(pressedNumber.keyed('ArrowUp', first, some(first)).orNull()).toEqual(first);
  });

  test('should stay where it is on the right arrow at the table’s last column', () => {
    expect(pressedNumber.keyed('ArrowRight', last, some(last)).orNull()).toEqual(last);
  });

  test('should stay where it is on the down arrow at the table’s last row', () => {
    expect(pressedNumber.keyed('ArrowDown', last, some(last)).orNull()).toEqual(last);
  });

  test('should be the focused number on Enter', () => {
    expect(pressedNumber.keyed('Enter', trades, some(vwap)).orNull()).toEqual(trades);
  });

  test('should be the focused number on Space', () => {
    expect(pressedNumber.keyed(' ', trades, some(vwap)).orNull()).toEqual(trades);
  });

  test('should be none for any other key', () => {
    expect(pressedNumber.keyed('Home', vwap, some(vwap)).orNull()).toBeNull();
  });
});

describe('what a screen reader says of a number', () => {
  test('should be its lookback, its measure and the number', () => {
    expect(pressedNumber.saidOf({lookback: 'five-minutes', measure: 'vwap'}, rows).orNull())
      .toBe('last 5 minutes, vwap, $97,405.66');
  });

  test('should be nothing while the number is still a dash', () => {
    expect(pressedNumber.saidOf({lookback: 'five-minutes', measure: 'vwap'}, cells.waiting).orNull()).toBeNull();
  });
});
