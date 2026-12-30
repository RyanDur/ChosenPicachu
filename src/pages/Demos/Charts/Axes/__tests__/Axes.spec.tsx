import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {money} from '@components/market';
import {Candle} from '@components/market/candles';
import {Axes, axisExtent, ChartAxesContext} from '@pages/Demos/Charts/Axes';
import {axes} from '../__test_support/axes';

const candle = (openedAt: number, high: number, low: number): Candle =>
  ({openedAt, open: low, high, low, close: high, volume: 1});

const renderAxesOf = (candles: readonly Candle[]) => render(<TestApp at="/"><section aria-label="a chart">
  <ChartAxesContext.Provider value={{
    kind: 'price', extent: axisExtent.ofCandles(candles), headroomMilliseconds: 0, scaleText: money.wholeDollars
  }}>
    <Axes/>
  </ChartAxesContext.Provider>
</section></TestApp>);

describe('the axes of a chart', () => {
  test('should write no price labels and no time marks before the first candle', () => {
    renderAxesOf([]);

    expect(axes.of('a chart')).toHaveTextContent(/^$/);
  });

  test('should label the highest high, the midpoint and the lowest low once candles arrive', () => {
    renderAxesOf([candle(0, 120, 90), candle(60_000, 140, 100)]);

    expect(axes.priceLabel('a chart', money.wholeDollars(140))).toBeInTheDocument();
    expect(axes.priceLabel('a chart', money.wholeDollars(115))).toBeInTheDocument();
    expect(axes.priceLabel('a chart', money.wholeDollars(90))).toBeInTheDocument();
  });

  test('should mark the time once candles arrive', () => {
    renderAxesOf([candle(0, 120, 90), candle(3_600_000, 140, 100)]);

    expect(axes.timeMarks('a chart')).not.toHaveLength(0);
  });
});
