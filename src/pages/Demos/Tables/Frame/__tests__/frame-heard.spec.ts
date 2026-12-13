import {frameHeard} from '../frame-heard';
import {frameHeardChange} from '../frame-heard-change';

const rows = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute']};

describe('what the page has heard from the frame', () => {
  test('holds no rows before the frame tells them', () => {
    expect(frameHeard.rowsIn(frameHeard.initial).orNull()).toBeNull();
  });

  test('holds the rows the frame told', () => {
    expect(frameHeard.rowsIn(frameHeard.reduce(frameHeard.initial, frameHeardChange.rowsTold(rows))).orNull())
      .toEqual(rows);
  });

  test('keeps the rows when the table tells next', () => {
    const heard = [frameHeardChange.rowsTold(rows), frameHeardChange.told({arrangement: ['lookback']})]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.rowsIn(heard).orNull()).toEqual(rows);
  });

  test('has not stood for the rows alone', () => {
    expect(frameHeard.hasStood(frameHeard.reduce(frameHeard.initial, frameHeardChange.rowsTold(rows)))).toBe(false);
  });

  test('forgets the rows it was told once the frame loads again', () => {
    const heard = [frameHeardChange.rowsTold(rows), frameHeardChange.loaded(window)]
      .reduce(frameHeard.reduce, frameHeard.initial);

    expect(frameHeard.rowsIn(heard).orNull()).toBeNull();
  });
});
