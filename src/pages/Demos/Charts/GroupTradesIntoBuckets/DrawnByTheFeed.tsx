import {FC, PropsWithChildren} from 'react';
import {ConnectionChoice, useFeed} from '../OpenASocket';
import {CandlesFigure, ChartDrawings, LineFigure, PieFigure, PressureFigure} from '../DrawTheChart';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartKinds} from '../chart-kinds';
import {chartsBook} from '../charts-book';
import {useControls} from '../../Controls';
import {theBuckets} from './the-buckets';
import {BucketsListing} from './BucketsListing';
import {WorkingCode} from '../../Recipe';
import candlesSource from '../../Market/candles.ts?sample';
import shapesSource from '../shapes.ts?sample';
import barSource from '../Bar.tsx?sample';
import sparklineSource from '../sparkline.ts?sample';
import priceSource from '../PriceChart/PriceChart.tsx?sample';
import pieSource from '../Pie/pie-shapes.ts?sample';

const pastPart = chartsBook.joinThePast;

const FeedDrawnCharts: FC<PropsWithChildren> = ({children}) => {
  const [{arrived}] = useFeed();
  return <ChartDrawings.Provider value={theBuckets.drawnAfter(arrived)}>{children}</ChartDrawings.Provider>;
};

const TradesSoFar: FC = () => {
  const [{arrived}] = useFeed();
  const {trades, liveBuckets} = theBuckets.countedAfter(arrived);
  return <p className="paragraph bold">{`${trades} trades so far, in ${liveBuckets} live buckets. Each trade changes the `
    + 'newest bucket, and the shapes follow.'}</p>;
};

export const DrawnByTheFeed: FC = () => {
  const {builds} = useControls();
  return <section className="exhibit-telling">
    <p className="paragraph"><code className="monospaced">bucketTrades</code> goes through the live trades in order
      and makes one candle for each bucket. <code className="monospaced">bucketOpening</code> finds a trade’s bucket
      by rounding its time down to the start of the bucket. The first trade in a bucket opens the candle. Each later
      one raises its high or lowers its low if it has to, becomes its close, and adds to its volume.</p>
    <p className="paragraph">Those are the numbers we wrote by hand in <DemoLink
      to={chartsBook.address(chartsBook.drawTheChart)}>part {chartsBook.ordinalOf(chartsBook.drawTheChart)}</DemoLink>.
      Now the script works them out on every trade and sets them on the shapes. The rules that place the shapes
      haven’t changed, so each shape slides to its new place by itself.</p>
    <ConnectionChoice/>
    <FeedDrawnCharts>
      {chartKinds.match(builds, {
        price: () => <LineFigure/>,
        candles: () => <CandlesFigure/>,
        pressure: () => <PressureFigure/>,
        pie: () => <PieFigure/>
      }).orNull()}
    </FeedDrawnCharts>
    <BucketsListing/>
    <WorkingCode paths={[
      candlesSource.path,
      shapesSource.path,
      barSource.path,
      sparklineSource.path,
      priceSource.path,
      pieSource.path
    ]}/>
    <TradesSoFar/>
    <p className="caption ink"><strong className="bold">In this drawing:</strong> the trades are made up, and one
      arrives every second or two while the connection is open. The built page draws from Coinbase. The minutes fetched
      in <DemoLink to={chartsBook.address(pastPart)}>part {chartsBook.ordinalOf(pastPart)}</DemoLink> carry a volume
      but no sides, so pressure and the pie count only the live trades.</p>
  </section>;
};
