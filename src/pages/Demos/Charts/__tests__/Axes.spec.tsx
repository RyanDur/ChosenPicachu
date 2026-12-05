import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Candle, money} from '@pages/Demos/Market';
import {Axes, axisExtent, ChartAxes} from '@pages/Demos/Charts/Axes';
import {chartAxes} from '@pages/Demos/Charts/__test_support';

const candle = (openedAt: number, high: number, low: number): Candle =>
  ({openedAt, open: low, high, low, close: high, volume: 1});

const renderAxesOf = (candles: readonly Candle[]) => render(<TestApp at="/"><section aria-label="a chart">
  <ChartAxes.Provider value={{
    kind: 'price', extent: axisExtent.ofCandles(candles), headroomMilliseconds: 0, scaleText: money.wholeDollars
  }}>
    <Axes/>
  </ChartAxes.Provider>
</section></TestApp>);

describe('the axes of a chart', () => {
  test('should write no price labels and no time marks before the first candle', () => {
    renderAxesOf([]);

    expect(chartAxes.theChart('a chart')).toHaveTextContent(/^$/);
  });

  test('should label the highest high, the midpoint and the lowest low once candles arrive', () => {
    renderAxesOf([candle(0, 120, 90), candle(60_000, 140, 100)]);

    expect(chartAxes.priceLabel('a chart', money.wholeDollars(140))).toBeInTheDocument();
    expect(chartAxes.priceLabel('a chart', money.wholeDollars(115))).toBeInTheDocument();
    expect(chartAxes.priceLabel('a chart', money.wholeDollars(90))).toBeInTheDocument();
  });

  test('should mark the time once candles arrive', () => {
    renderAxesOf([candle(0, 120, 90), candle(3_600_000, 140, 100)]);

    expect(chartAxes.timeMarks('a chart')).not.toHaveLength(0);
  });
});
