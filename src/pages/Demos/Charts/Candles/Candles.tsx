import {Explainer} from '@components/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {periodHistory} from '../../Market';
import {candleShapes} from './candle-shapes';
import {chartCaption} from '../chart-caption';
import {useShownCandles} from '../useShownCandles';
import {Loading} from '@components/Loading';
import {periodDisplay} from '../period-display';
import {PeriodMenu} from '../PeriodMenu';
import {Axes, axisRange} from '../Axes';
import '../chart-card.css';
import './Candles.css';
import {chartKinds} from '../chart-kinds';
import {ChartHeading} from '../ChartHeading';
import {Candlesticks} from './Candlesticks';
import {ShapedCandles} from './ShapedCandles';

const CHART_WIDTH = 240;
const CANDLE_HEIGHT = 80;
const VOLUME_HEIGHT = 24;

type Props = {
  id?: string;
};

export const Candles: FC<PropsWithChildren<Props>> = ({id: given, children}) => {
  const generated = useId();
  const id = given ?? `candles${generated}`;
  const headingId = `${id}-heading`;
  const {period, fetchedPast, bucketMilliseconds, candles} = useShownCandles('candles');
  const bodies = candleShapes.drawn(candles, CHART_WIDTH, CANDLE_HEIGHT, bucketMilliseconds);
  const volumes = candleShapes.volumes(candles, CHART_WIDTH, VOLUME_HEIGHT, bucketMilliseconds);
  const extent = axisRange.of(
    candles.map(candle => candle.openedAt),
    Math.max(...candles.map(candle => candle.high)),
    Math.min(...candles.map(candle => candle.low))
  );
  return <section aria-labelledby={headingId} className="candles chart padded">
    <ChartHeading id={headingId}>{chartKinds.names.candles}</ChartHeading>
    <header className="chart-header">
      {children}
      <PeriodMenu id={`${id}-period`} kind="candles"/>
    </header>
    <figure className="chart-stage paper-veiled-before">
      <Axes extent={extent}
        timeFormat={periodDisplay.timePattern[period]}
        tickEveryMilliseconds={periodDisplay.tickEveryMilliseconds[period]}
        headroomMilliseconds={2 * bucketMilliseconds}>
        <ShapedCandles.Provider
          value={{
            candles,
            bodies,
            volumes,
            drawingWidth: CHART_WIDTH,
            candlesHeight: CANDLE_HEIGHT,
            volumeHeight: VOLUME_HEIGHT
          }}>
          <Candlesticks/>
        </ShapedCandles.Provider>
      </Axes>
      {periodHistory.stillComing(fetchedPast) && <Loading className="chart-loading"/>}
      <figcaption className="chart-caption caption">{chartCaption.of(fetchedPast, candles.length, period)}</figcaption>
    </figure>
    <Explainer>
      The same measurement, grouped: each candle summarizes one bucket of time. The body runs from the first to the
      last price, green when the last is at or above the first and orange when the last is below. The wick runs from
      the bucket’s high to its low. The bars beneath show how much bitcoin changed hands in each bucket. New trades
      keep filling the newest candle; the period menu sets how much time the chart covers.
    </Explainer>
  </section>;
};
