import {render, screen, within} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {money} from '@pages/Demos/Market';
import {Axes, axisExtent} from '@pages/Demos/Charts/Axes';

const candle = (openedAt: number, high: number, low: number) =>
  ({openedAt, open: low, high, low, close: high, volume: 1});

const theAxes = (): HTMLElement => screen.getByRole('region', {name: 'a chart'});

describe('the axes of a chart', () => {
  test('should write no price labels and no time marks before the first candle', () => {
    render(<TestApp at="/"><section aria-label="a chart">
      <Axes extent={axisExtent.ofCandles([])} kind="price"/>
    </section></TestApp>);

    expect(theAxes()).toHaveTextContent(/^$/);
  });

  test('should label the highest high, the midpoint and the lowest low once candles arrive', () => {
    render(<TestApp at="/"><section aria-label="a chart">
      <Axes extent={axisExtent.ofCandles([candle(0, 120, 90), candle(60_000, 140, 100)])} kind="price"/>
    </section></TestApp>);

    expect(within(theAxes()).getByText(money.wholeDollars(140))).toBeInTheDocument();
    expect(within(theAxes()).getByText(money.wholeDollars(115))).toBeInTheDocument();
    expect(within(theAxes()).getByText(money.wholeDollars(90))).toBeInTheDocument();
  });

  test('should mark the time once candles arrive', () => {
    render(<TestApp at="/"><section aria-label="a chart">
      <Axes extent={axisExtent.ofCandles([candle(0, 120, 90), candle(3_600_000, 140, 100)])} kind="price"/>
    </section></TestApp>);

    expect(within(theAxes()).getAllByRole('time')).not.toHaveLength(0);
  });
});
