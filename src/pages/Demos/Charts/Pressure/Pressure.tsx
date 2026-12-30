import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {notEmpty} from '@ryandur/sand';
import {liveTrades, marketReads, money} from '@components/market';
import {periods} from '@components/market/candles';
import {useMarketRead} from '@components/market/Trading';
import {Axes, axisExtent, ChartAxesContext} from '../Axes';
import {pressureShapes} from './pressureShapes';
import {PressureBars} from './PressureBars';
import {ShapedPressureContext} from './shapedPressureContext';
import '../chart-card.css';
import {chartKinds} from '../chartKinds';
import {ChartHeading} from '../ChartHeading';
import {useDesk} from '../useDesk';

const CHART_WIDTH = 240;
const CHART_HEIGHT = 104;

export const Pressure: FC<PropsWithChildren> = ({children}) => {
  const trades = useMarketRead(marketReads.liveTrades);
  const period = useDesk().periodOf('pressure');
  const bucketMilliseconds = periods.bucketMilliseconds[period];
  const pressures = periods.lastOf(period, pressureShapes.buckets(trades, bucketMilliseconds));
  const bars = pressureShapes.drawn(pressures, CHART_WIDTH, CHART_HEIGHT, bucketMilliseconds);
  const peak = pressureShapes.heaviestSide(pressures);
  const headingId = `pressure${useId()}`;
  return <section aria-labelledby={headingId} className="chart padded">
    <ChartHeading id={headingId}>{chartKinds.names.pressure}</ChartHeading>
    <header className="chart-header">
      {children}
    </header>
    <figure className="chart-stage paper-veiled-before">
      <ChartAxesContext.Provider value={{
        kind: 'pressure',
        extent: axisExtent.of(pressures.map(pressure => pressure.openedAt), peak, -peak),
        headroomMilliseconds: 2 * bucketMilliseconds,
        scaleText: money.bitcoin
      }}>
        <Axes>
          <ShapedPressureContext.Provider value={{
            pressures,
            bars,
            drawingWidth: CHART_WIDTH,
            drawingHeight: CHART_HEIGHT
          }}>
            <PressureBars/>
          </ShapedPressureContext.Provider>
        </Axes>
      </ChartAxesContext.Provider>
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
