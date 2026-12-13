import {FC, PropsWithChildren} from 'react';
import {ConnectionChoice, useFeed} from '../OpenASocket';
import {CandlesFigure, ChartDrawings, LineFigure, PieFigure, PressureFigure} from '../DrawTheChart';
import {DemoLink} from '@pages/Demos/DemoLink';
import {ResultLine} from '@pages/Demos/Exhibit';
import {chartsBook} from '../charts-book';
import {useChosenChart} from './useChosenChart';
import {theBuckets} from './the-buckets';
import {BucketsListing} from './BucketsListing';

const drawingPart = chartsBook.drawTheChart;
const pastPart = chartsBook.joinThePast;

const FeedDrawnCharts: FC<PropsWithChildren> = ({children}) => {
  const [{arrived}] = useFeed();
  return <ChartDrawings.Provider value={theBuckets.drawnAfter(arrived)}>{children}</ChartDrawings.Provider>;
};

const TradesSoFar: FC = () => {
  const [{arrived}] = useFeed();
  const {trades, liveBuckets} = theBuckets.countedAfter(arrived);
  return <p className="paragraph bold">{`${trades} trades so far, in ${liveBuckets} live buckets. `
    + 'Each trade changes the newest bucket, and the shapes follow.'}</p>;
};

const cssUnchanged = 'the rules from part 1, unchanged.';

export const DrawnByTheFeed: FC = () => {
  const chosenChart = useChosenChart();
  return <section className="exhibit-telling">
    <p className="paragraph"><code className="monospaced">bucketTrades</code> goes through the live trades in order
      and makes one candle for each bucket. <code className="monospaced">bucketOpening</code> finds a trade’s bucket
      by rounding its time down to the start of the bucket. The first trade in a bucket opens the candle. Each later
      one raises its high or lowers its low if it has to, becomes its close, and adds to its volume.</p>
    <p className="paragraph"><DemoLink
      to={chartsBook.address(drawingPart)}>Part {chartsBook.ordinalOf(drawingPart)}</DemoLink> worked out these
      numbers from buckets we made up, again each time we added one. Now the script works them out from live trades,
      on every trade, and writes them onto the shapes. The CSS still holds the transitions, so each bar, candle and
      wedge, and the line’s dot, slides to its new place by itself. The line itself is redrawn at once.</p>
    <ConnectionChoice/>
    <FeedDrawnCharts>
      {chosenChart.pick({
        price: () => <LineFigure/>,
        candles: () => <CandlesFigure/>,
        pressure: () => <PressureFigure/>,
        pie: () => <PieFigure/>
      })}
    </FeedDrawnCharts>
    <BucketsListing/>
    <TradesSoFar/>
    {chosenChart.pick({
      price: () => <ResultLine label="The CSS:">the rules from part 1, with the lines’ strokes moved to shared
        classes and the dot’s translate moved into its style attribute.</ResultLine>,
      candles: () => <ResultLine label="The CSS:">{cssUnchanged}</ResultLine>,
      pressure: () => <ResultLine label="The CSS:">{cssUnchanged}</ResultLine>,
      pie: () => <ResultLine label="The CSS:">{cssUnchanged}</ResultLine>
    })}
    <ResultLine label="In this drawing:">the trades are made up, and one
      arrives every second or two while the connection is open. The built page draws from Coinbase. The minutes fetched
      in <DemoLink to={chartsBook.address(pastPart)}>part {chartsBook.ordinalOf(pastPart)}</DemoLink> carry a volume
      but no sides, so pressure and the pie count only the live trades.</ResultLine>
  </section>;
};
