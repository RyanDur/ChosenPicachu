import {FC, PropsWithChildren} from 'react';
import {Verdict} from '@pages/Demos/Exhibit';
import {ConnectionChoice, useFeed} from '../OpenASocket';
import {CandlesWindow, ChartDrawings, LineWindow, PieWindow, PressureWindow} from '../DrawTheChart';
import {chartKinds} from '../chart-kinds';
import {useControls} from '../../Controls';
import {theBuckets} from './the-buckets';
import './GroupTradesIntoBuckets.css';

const FeedDrawnCharts: FC<PropsWithChildren> = ({children}) => {
  const [{arrived}] = useFeed();
  return <ChartDrawings.Provider value={theBuckets.drawnAfter(arrived)}>{children}</ChartDrawings.Provider>;
};

const TradesSoFar: FC = () => {
  const [{arrived}] = useFeed();
  const {trades, liveBuckets} = theBuckets.countedAfter(arrived);
  return <Verdict>{`${trades} trades so far, in ${liveBuckets} live buckets. Each trade changes the newest bucket, `
    + 'and the shapes follow.'}</Verdict>;
};

export const DrawnByTheFeed: FC = () => {
  const {builds} = useControls();
  return <section className="drawn-by-the-feed">
    <p className="paragraph"><code className="monospaced">bucketTrades</code> goes through the live trades in order
      and makes one candle for each bucket. <code className="monospaced">bucketOpening</code> finds a trade’s bucket
      by rounding its time down to the start of the bucket. The first trade in a bucket opens the candle. Each later
      one raises its high or lowers its low if it has to, becomes its close, and adds to its volume.</p>
    <p className="paragraph">Those are the numbers we wrote by hand in part 1. Now the script works them out on every
      trade and writes them onto the shapes. The CSS has not changed, so each shape slides to its new place by
      itself.</p>
    <ConnectionChoice/>
    <FeedDrawnCharts>
      {chartKinds.match(builds, {
        price: () => <LineWindow/>,
        candles: () => <CandlesWindow/>,
        pressure: () => <PressureWindow/>,
        pie: () => <PieWindow/>
      }).orNull()}
    </FeedDrawnCharts>
    <TradesSoFar/>
    <p className="paragraph">The CSS: the rules from part 1, with the blocks of hand-written numbers taken out.
      Nothing else in it changed.</p>
    <p className="caption ink"><strong className="bold">In this drawing:</strong> the trades are made up, and one
      arrives every second or two while the connection is open. The built page draws from Coinbase.</p>
  </section>;
};
