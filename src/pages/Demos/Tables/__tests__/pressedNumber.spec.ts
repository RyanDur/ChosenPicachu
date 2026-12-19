import {numberSets} from '../Builds/StillTable';
import {cells} from '../../Market';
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

describe('the number an arrow moves to', () => {
  const vwap = {lookback: 'five-minutes', measure: 'vwap'} as const;

  test('should be the next measure on the right arrow', () => {
    expect(pressedNumber.stepped(vwap, 'ArrowRight').orNull()).toEqual({lookback: 'five-minutes', measure: 'change'});
  });

  test('should be the measure before on the left arrow', () => {
    expect(pressedNumber.stepped(vwap, 'ArrowLeft').orNull()).toEqual({lookback: 'five-minutes', measure: 'volume'});
  });

  test('should be the next lookback on the down arrow', () => {
    expect(pressedNumber.stepped(vwap, 'ArrowDown').orNull()).toEqual({lookback: 'fifteen-minutes', measure: 'vwap'});
  });

  test('should be the lookback before on the up arrow', () => {
    expect(pressedNumber.stepped(vwap, 'ArrowUp').orNull()).toEqual({lookback: 'minute', measure: 'vwap'});
  });

  test('should stay on the first number at the table’s start', () => {
    const first = {lookback: 'minute', measure: 'trades'} as const;

    expect(pressedNumber.stepped(first, 'ArrowLeft').orNull()).toEqual(first);
    expect(pressedNumber.stepped(first, 'ArrowUp').orNull()).toEqual(first);
  });

  test('should stay on the last number at the table’s end', () => {
    const last = {lookback: 'session', measure: 'change'} as const;

    expect(pressedNumber.stepped(last, 'ArrowRight').orNull()).toEqual(last);
    expect(pressedNumber.stepped(last, 'ArrowDown').orNull()).toEqual(last);
  });

  test('should be no number for a key that is not an arrow', () => {
    expect(pressedNumber.stepped(vwap, 'Enter').orNull()).toBeNull();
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
