import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {maybe, notEmpty} from '@ryandur/sand';
import {classes} from '@components';
import {marketReads, money} from '@components/market';
import {periodHistory} from '@components/market/candles';
import {useMarketRead} from '@components/market/Trading';
import {chartCaption} from '../chartCaption';
import {useShownCandles} from '../useShownCandles';
import {PeriodMenu} from '../PeriodMenu';
import {sparkline} from '../sparkline';
import {Axes, axisExtent, ChartAxesContext} from '../Axes';
import '../chart-card.css';
import './PriceChart.css';
import {chartKinds} from '../chartKinds';
import {ChartHeading} from '../ChartHeading';
import {priceHeadline} from './priceHeadline';

const CHART_WIDTH = 240;
const CHART_HEIGHT = 60;

type Props = {
  id?: string;
};

export const PriceChart: FC<PropsWithChildren<Props>> = ({id: given, children}) => {
  const trades = useMarketRead(marketReads.liveTrades);
  const generated = useId();
  const id = maybe(given).orElse(`price${generated}`);
  const headingId = `${id}-heading`;
  const {period, fetchedPast, bucketMilliseconds, candles} = useShownCandles('price');
  const headline = priceHeadline.of(candles, trades[trades.length - 1]);
  const series = candles.map(candle => ({at: candle.openedAt, price: candle.close}));
  const points = sparkline.points(series, CHART_WIDTH, CHART_HEIGHT, 2 * bucketMilliseconds);
  const extent = axisExtent.ofCandles(candles);
  const trendPoints = points.map(point => `${point.x},${point.y}`).join(' ');
  return <section aria-labelledby={headingId} className={classes.of('price-chart chart padded', headline.sideClass)}>
    <ChartHeading id={headingId}>{chartKinds.names.price}</ChartHeading>
    <header className="chart-header">
      {children}
      <PeriodMenu id={`${id}-period`} kind="price"/>
    </header>
    <figure className="chart-stage paper-veiled-before">
      <ChartAxesContext.Provider value={{
        kind: 'price',
        extent,
        headroomMilliseconds: 2 * bucketMilliseconds,
        scaleText: money.wholeDollars
      }}>
        <Axes>
          <svg className="sparkline" aria-hidden="true"
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            preserveAspectRatio="none">
            {notEmpty(points) && <line className="baseline drawn"
              x1={0} y1={points[0].y}
              x2={CHART_WIDTH} y2={points[0].y}/>}
            <polyline className="trend side-line line-shadowed" points={trendPoints} fill="none" vectorEffect="non-scaling-stroke"/>
            {notEmpty(points) && <circle className="marker side-dot" r={3}
              style={{translate: `${points[points.length - 1].x}px ${points[points.length - 1].y}px`}}/>}
          </svg>
        </Axes>
      </ChartAxesContext.Provider>
      <p className="headline monospaced">{headline.quoted(({first, last}) => <>
        <data className="title bold ink" value={last}>{money.dollarsAndCents(last)}</data>
        <data className="side-ink" value={last - first}>{money.deltaLabel(first, last)}</data>
      </>)}</p>
      {periodHistory.stillComing(fetchedPast) && <progress className="chart-loading loading spinning-dots" aria-label="loading"/>}
      <figcaption className="chart-caption caption">{chartCaption.of(fetchedPast, candles.length, period)}</figcaption>
    </figure>
    <Explainer>
      This measures the price of one bitcoin in US dollars, live. The line is the closing price of each bucket in the
      period: the fetched past fills the left, and new trades fold into the newest bucket as they happen. The dotted
      line marks the first price in the period, the close of its first candle, and the color shows the trend against it.
      High and low mark the period’s range; the headline is the latest price paid and how far it has moved. The
      period menu sets how much time the chart covers. Every period stays live.
    </Explainer>
  </section>;
};
