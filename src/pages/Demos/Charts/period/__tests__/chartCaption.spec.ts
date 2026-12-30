import {Period} from '@components/market/candles';
import {chartCaption} from '../chartCaption';

describe('the chart caption', () => {
  it('a period nothing has asked for is captioned as loading history', () => {
    expect(chartCaption.of({type: 'unasked'}, 0, Period.hour)).toBe('loading history');
  });
});
