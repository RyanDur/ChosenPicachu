import {FC, PropsWithChildren} from 'react';
import {ConnectionChoice, useFeed} from '../OpenASocket';
import {CandlesFigure, ChartDrawings, LineFigure, PieFigure, PressureFigure} from '../DrawTheChart';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartKinds} from '../chart-kinds';
import {chartsBook} from '../charts-book';
import {useControls} from '../../Controls';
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
  return <p className="paragraph bold">{`${trades} trades so far, in ${liveBuckets} live buckets. Each trade changes the `
    + 'newest bucket, and the shapes follow.'}</p>;
};

export const DrawnByTheFeed: FC = () => {
  const {builds} = useControls();
  return <section className="exhibit-telling">
    <p className="paragraph">Now the script works out each bucket’s numbers on every trade, where <DemoLink
      to={chartsBook.address(drawingPart)}>part {chartsBook.ordinalOf(drawingPart)}</DemoLink> had them fixed. The
      listing below goes through it a step at a time. The rules that place the shapes haven’t changed, so each shape
      slides to its new place by itself.</p>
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
    <TradesSoFar/>
    <p className="caption ink"><strong className="bold">In this drawing:</strong> the trades are made up, and one
      arrives every second or two while the connection is open. The built page draws from Coinbase. The minutes fetched
      in <DemoLink to={chartsBook.address(pastPart)}>part {chartsBook.ordinalOf(pastPart)}</DemoLink> carry a volume
      but no sides, so pressure and the pie count only the live trades.</p>
  </section>;
};
