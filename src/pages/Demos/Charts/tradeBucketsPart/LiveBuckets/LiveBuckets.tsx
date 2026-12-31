import {FC, PropsWithChildren} from 'react';
import {ConnectionChoice, useFeed} from '../../tradeSocketPart';
import {LineFigure} from '../../chartDrawingPart/LineFigure';
import {PressureFigure} from '../../chartDrawingPart/DrawnPressure';
import {PieFigure} from '../../chartDrawingPart/DrawnPie';
import {CandlesFigure} from '../../chartDrawingPart/DrawnCandles';
import {ChartDrawingsContext} from '../../chartDrawingPart/drawings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {ResultLine, ResultNote} from '@pages/Demos/Exhibit';
import {chartsBook} from '../../partPages';
import {useChosenChart} from '../../chosenChart';
import {tradeBuckets} from './tradeBuckets';
import {BucketsListing} from './BucketsListing';

const drawingPart = 'draw-the-chart';
const pastPart = 'join-the-past';

const FeedDrawingsProvider: FC<PropsWithChildren> = ({children}) => {
  const [{arrived}] = useFeed();
  return <ChartDrawingsContext.Provider value={tradeBuckets.drawnAfter(arrived)}>
    {children}
  </ChartDrawingsContext.Provider>;
};

const TradeCountLine: FC = () => {
  const [{arrived}] = useFeed();
  const {trades, liveBuckets} = tradeBuckets.countedAfter(arrived);
  return <p className="paragraph bold">{`${trades} trades so far, in ${liveBuckets} live buckets. `
    + 'Each trade changes the newest bucket, and the shapes follow.'}</p>;
};

const drawingRules = `the rules from part ${chartsBook.ordinalOf(drawingPart)}`;
const cssUnchanged = `${drawingRules}, unchanged.`;
const priceLineCssNote = `${drawingRules}, with the lines’ strokes moved to shared classes and the dot’s translate moved into its style attribute.`;

export const LiveBuckets: FC = () => {
  const chosenChart = useChosenChart();
  return <section className="exhibit-telling">
    <p className="paragraph"><code className="monospaced">bucketTrades</code> goes through the live trades in order
      and makes one candle for each bucket. <code className="monospaced">bucketOpening</code> finds a trade’s bucket
      by rounding its time down to the start of the bucket. The first trade in a bucket opens the candle. Each later
      one raises its high or lowers its low if it has to, becomes its close, and adds to its volume.</p>
    <p className="paragraph"><DemoLink
      to={chartsBook.addressOf(drawingPart)}>Part {chartsBook.ordinalOf(drawingPart)}</DemoLink> worked out these
      numbers from buckets we made up, again each time we added one. Now the script works them out from live trades,
      on every trade, and writes them onto the shapes. The CSS still holds the transitions, so each bar, candle and
      wedge, and the line’s dot, slides to its new place by itself. The line itself is redrawn at once.</p>
    <ConnectionChoice/>
    <FeedDrawingsProvider>
      {chosenChart.pick({
        price: () => <LineFigure/>,
        candles: () => <CandlesFigure/>,
        pressure: () => <PressureFigure/>,
        pie: () => <PieFigure/>
      })}
    </FeedDrawingsProvider>
    <BucketsListing/>
    <TradeCountLine/>
    <ResultLine label="The CSS:">{chosenChart.pick({
      price: () => priceLineCssNote,
      candles: () => cssUnchanged,
      pressure: () => cssUnchanged,
      pie: () => cssUnchanged
    })}</ResultLine>
    <ResultNote label="In this drawing:">the trades are made up, and one arrives every second or two while the
      connection is open. The built page draws from Coinbase. The minutes fetched in <DemoLink
      to={chartsBook.addressOf(pastPart)}>part {chartsBook.ordinalOf(pastPart)}</DemoLink> carry a volume but no
      sides, so pressure and the pie count only the live trades.</ResultNote>
  </section>;
};
