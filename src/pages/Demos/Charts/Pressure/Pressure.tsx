import {Explainer} from '@components/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {notEmpty} from '@ryandur/sand';
import {liveTrades, marketReads, money, Period, periods} from '../../Market';
import {useMarketRead} from '../../Market/Trading';
import {Axes, axisRange} from '../Axes';
import {periodDisplay} from '../period-display';
import {pressureShapes} from './pressure-shapes';
import {PressureBars} from './PressureBars';
import {ShapedPressure} from './ShapedPressure';
import '../chart-card.css';
import {chartKinds} from '../chart-kinds';
import {ChartHeading} from '../ChartHeading';

const CHART_WIDTH = 240;
const CHART_HEIGHT = 104;
const BUCKET_MILLISECONDS = periods.bucketMilliseconds[Period.hour];
const MOST_BUCKETS_SHOWN = 60;

export const Pressure: FC<PropsWithChildren> = ({children}) => {
  const trades = useMarketRead(marketReads.liveTrades);
  const pressures = pressureShapes.buckets(trades, BUCKET_MILLISECONDS).slice(-MOST_BUCKETS_SHOWN);
  const bars = pressureShapes.drawn(pressures, CHART_WIDTH, CHART_HEIGHT, BUCKET_MILLISECONDS);
  const peak = pressureShapes.heaviestSide(pressures);
  const headingId = `pressure${useId()}`;
  return <section aria-labelledby={headingId} className="chart padded">
    <ChartHeading id={headingId}>{chartKinds.names.pressure}</ChartHeading>
    <header className="chart-header">
      {children}
    </header>
    <figure className="chart-stage paper-veiled-before">
      <Axes extent={axisRange.of(pressures.map(pressure => pressure.openedAt), peak, -peak)} scaleText={money.bitcoin}
        timeFormat={periodDisplay.timePattern[Period.hour]}
        tickEveryMilliseconds={periodDisplay.tickEveryMilliseconds[Period.hour]}
        headroomMilliseconds={2 * BUCKET_MILLISECONDS}>
        <ShapedPressure.Provider
          value={{pressures, bars, drawingWidth: CHART_WIDTH, drawingHeight: CHART_HEIGHT}}>
          <PressureBars/>
        </ShapedPressure.Provider>
      </Axes>
      <figcaption className="chart-caption caption">
        {notEmpty(pressures)
          ? `${pressures.length} ${pressures.length === 1 ? 'minute' : 'minutes'} · up to the last ${liveTrades.cap.toLocaleString('en-US')} trades`
          : 'waiting for the first trade'}
      </figcaption>
    </figure>
    <Explainer>
      Every trade has two orders: one that was waiting, and one that came and took it. When the one that came was a
      buyer, the trade counts as bought. When it was a seller, it counts as sold. Each bar is one minute. Bought size
      rises above the line and sold size falls below it, both on the same scale, so the taller side is the side that
      was pushing. The fetched past doesn’t say who took each trade, so this chart counts only the trades that arrive
      while the page is open.
    </Explainer>
  </section>;
};
