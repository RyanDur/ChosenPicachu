import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../../tutorial';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../../tutorial/AnnotatedListing';
import candlesSource from '@components/market/candles/candles.ts?sample';
import sparklineSource from '../../sparkline.ts?sample';
import handDrawnLineSource from '../../chartDrawingPart/drawings/handDrawnLine.ts?sample';
import shapesSource from '../../shapes.ts?sample';
import pieSource from '../../Pie/pieShapes.ts?sample';
import tallySource from '../../tally.ts?sample';
import pressureSource from '../../Pressure/pressureShapes.ts?sample';
import pressureChartSource from '../../Pressure/Pressure.tsx?sample';
import useShapedPressureSource from '../../Pressure/PressureBars/useShapedPressure.ts?sample';
import pressureBarsSource from '../../Pressure/PressureBars/PressureBars.tsx?sample';
import candlesChartSource from '../../Candles/Candles.tsx?sample';
import useShapedCandlesSource from '../../Candles/Candlesticks/useShapedCandles.ts?sample';
import candlesticksSource from '../../Candles/Candlesticks/Candlesticks.tsx?sample';
import candleShapesSource from '../../Candles/candleShapes.ts?sample';
import bucketPlacesSource from '../../bucketPlaces.ts?sample';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import lineFigurePath from '../../chartDrawingPart/LineFigure/LineFigure.tsx?path';
import barPath from '../../Bar.tsx?path';
import pieWedgesPath from '../../Pie/PieWedges/PieWedges.tsx?path';
import {useChosenChart} from '../../chosenChart';
import {HtmlListing} from './HtmlListing';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook, maybeDefinitionAddress} from '../../partPages';
import {pieceTimings} from '../../pieceTimings';

const drawingPart = chartsBook.chartDrawingPart;

const scaling = carve.between(sparklineSource, '  const prices = ',
  'return series.map(timed => ({x: scaleX(timed.at), y: scaleY(timed.price)}));');

const LinePlaces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={scaling}/></code></pre>
    <PieceNote when="Runs each time a trade arrives.">Builds the two scales once for each drawing, then runs them for
      every point. The width, the height and the headroom, the room at the right for two more buckets, come in from
      the drawing. The highest price lands at the top and the lowest at the bottom. Across, the buckets sit in order.
      When every price is the same, the line runs across the middle.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(handDrawnLineSource, 'const pointsText = ')}/></code></pre>
    <PieceNote when="Runs each time a trade arrives.">Joins the points into the text the polyline reads. In <DemoLink
      to={chartsBook.address(drawingPart)}>part {chartsBook.ordinalOf(drawingPart)}</DemoLink> a few
      lines worked that text out from buckets we made up, each time we added one.</PieceNote>
  </li>
</>;

const BucketPlacesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(bucketPlacesSource, 'const of = (')}/></code></pre>
  <PieceNote when="Runs each time a trade arrives.">Gives every bucket an equal place across the drawing, with one
    empty place after the newest. Every candle body, volume bar and pressure bar is 60% of its place wide and sits in
    the middle of it, so neighbors never touch.</PieceNote>
</li>;

const BarPlaces: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(shapesSource, 'const placed = ')}/></code></pre>
  <PieceNote when="Runs for every bar, each time a trade arrives.">Turns a bar’s place and size into the four
    properties the CSS reads. In <DemoLink
    to={chartsBook.address(drawingPart)}>part {chartsBook.ordinalOf(drawingPart)}</DemoLink> those four
    numbers were worked out from buckets we made up, each time we added one. Each shape is drawn by <code
    className="monospaced">Bar</code>, which the candles and the pressure share. <code
    className="monospaced">Bar</code> is a component, a function that writes a piece of the page, as taught in the
    z-index part <PartLink part="why-the-popover-wins"/>. It draws the wall first, then
    what the chart puts inside it, such as the candle’s wick, then the face on top.</PieceNote>
</li>;

const contextTaught = <PartTermLink part="lets-build-this-feature">context</PartTermLink>;

const CandleShapesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(candlesChartSource, '<ShapedCandlesContext.Provider value={{', '</ShapedCandlesContext.Provider>'),
    lines.blank,
    ...carve.unit(useShapedCandlesSource, 'export const useShapedCandles'),
    lines.blank,
    ...carve.unit(candlesticksSource, 'const {candles, bodies')
  ]}/></code></pre>
  <PieceNote when="Runs each time the chart draws."><code className="monospaced">Candles</code> works out every shape
    from the trades and hands them to <code className="monospaced">Candlesticks</code> through <code
    className="monospaced">ShapedCandlesContext</code>,
    a {contextTaught}. <code className="monospaced">Candlesticks</code> reads them there
    with <code className="monospaced">useShapedCandles</code>, which calls <code
    className="monospaced">useContext</code>, and draws.</PieceNote>
</li>;

const PressureShapesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(pressureChartSource, '<ShapedPressureContext.Provider value={{', '</ShapedPressureContext.Provider>'),
    lines.blank,
    ...carve.unit(useShapedPressureSource, 'export const useShapedPressure'),
    lines.blank,
    ...carve.unit(pressureBarsSource, 'const {pressures, bars')
  ]}/></code></pre>
  <PieceNote when="Runs each time the chart draws."><code className="monospaced">Pressure</code> works out every bar
    from the trades and hands them to <code className="monospaced">PressureBars</code> through <code
    className="monospaced">ShapedPressureContext</code>,
    a {contextTaught}. <code className="monospaced">PressureBars</code> reads them there
    with <code className="monospaced">useShapedPressure</code>, which calls <code
    className="monospaced">useContext</code>, and draws.</PieceNote>
</li>;

const CandleScalePieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candleShapesSource, 'const drawn = (')}/></code></pre>
    <PieceNote when="Runs each time the chart draws.">Turns each candle into its shapes in the drawing. The highest high
      lands at the top and the lowest low at the bottom. The body runs from the open to the close, and the wick from
      the high to the low. A body is never less than one unit tall, so a candle that closed where it opened still
      shows. When every price is the same, the candles sit across the middle. A candle’s look comes from the site’s
      shared style sheet. The chart’s own style sheet keeps only what is not a look: the chart’s size and the wick’s
      hairline width.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candleShapesSource, 'const volumes = (')}/></code></pre>
    <PieceNote when="Runs each time the chart draws.">A price move on little trading and one on heavy trading
      mean different things, and the strip lets the trader read both at once. <code
      className="monospaced">volumes</code> turns each candle’s volume into a bar in the strip below. The bucket
      with the most traded fills the strip, and every other bar is measured against it.</PieceNote>
  </li>
  <BucketPlacesPiece/>
  <BarPlaces/>
  <CandleShapesPiece/>
</>;

const SideCountPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tallySource, 'const add: ')}/></code></pre>
  <PieceNote when="Runs for every trade.">Counts one trade on its side. If the trader who took a waiting order
    was buying, the trade’s size is added to bought. Otherwise it is added to sold.</PieceNote>
</li>;

const PressureCountPieces: FC = () => <>
  <SideCountPiece/>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(pressureSource, 'const fold = '),
      lines.blank,
      ...carve.unit(pressureSource, 'const openedBy = '),
      lines.blank,
      ...carve.unit(pressureSource, 'const buckets = '),
      lines.blank,
      ...carve.unit(pressureChartSource, 'const pressures = periods.lastOf')
    ]}/></code></pre>
    <PieceNote when="Runs each time the chart draws.">The pressure’s own grouping. It goes through the trades in order
      as <code className="monospaced">bucketTrades</code> does, and finds each trade’s bucket with the same <code
      className="monospaced">bucketOpening</code>. Each bucket keeps only what was bought and what was sold. The first
      trade in a bucket opens it, and each later one is added to it. It looks only at the last bucket it has kept. The
      find may come back empty, so <code className="monospaced">maybe</code> wraps it in a Maybe, a value that holds the
      bucket or nothing, as <DemoLink to={maybeDefinitionAddress}>part {chartsBook
      .ordinalOf(chartsBook.tradeSocketPart)}</DemoLink> explains: <code className="monospaced">map</code> adds the
      trade to that bucket, and <code className="monospaced">orElse</code> opens a new one with <code
      className="monospaced">openedBy</code>. The chart keeps only its period’s last buckets, with <code
      className="monospaced">periods.lastOf</code>, which at the hour is up to 60 minutes.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(pressureSource, 'const heaviestSide'),
      lines.blank,
      ...carve.unit(pressureSource, 'const drawn = (')
    ]}/></code></pre>
    <PieceNote when="Runs each time the chart draws.">Turns each bucket into two bars that meet at the middle line.
      What was bought rises from it and what was sold hangs below it. The heaviest side in any bucket reaches the edge,
      and every other bar is measured against it.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(pressureSource, 'const boughtPlace'),
      lines.blank,
      ...carve.unit(pressureSource, 'const soldPlace')
    ]}/></code></pre>
    <PieceNote when="Runs for every bar, each time a trade arrives.">Works out where each bar stands. A bought bar’s
      foot is the middle line, so it rises from it. A sold bar’s foot is its own height below the line, so it hangs
      from it.</PieceNote>
  </li>
  <BucketPlacesPiece/>
  <BarPlaces/>
  <PressureShapesPiece/>
</>;

const PieWedgePieces: FC = () => <>
  <SideCountPiece/>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(pieSource, 'const sideTotals = ')}/></code></pre>
    <PieceNote when="Runs each time a trade arrives.">The pie needs no buckets. <code
      className="monospaced">reduce</code> adds every live trade to one pair of totals, bought and sold.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(pieSource, 'const sweepGates =')}/></code></pre>
    <PieceNote when="Runs each time a trade arrives.">How far each half disc swings, worked out from the wedge’s share
      of the turn. In <DemoLink
      to={chartsBook.address(drawingPart)}>part {chartsBook.ordinalOf(drawingPart)}</DemoLink> those angles
      were worked out from buckets we made up, each time we added one.</PieceNote>
  </li>
</>;

export const BucketsListing: FC = () => {
  const chosenChart = useChosenChart();
  return <><AnnotatedListing heading={listingHeadings.script}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'export type Candle')}/></code></pre>
      <PieceNote when={pieceTimings.never}>The type. A
        candle is one bucket of time: the moment it opened, the first, highest, lowest and last price in it, and how
        much was traded.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'const bucketOpening = ')}/></code></pre>
      <PieceNote when="Runs for every trade.">Finds a trade’s bucket. Dividing its time by the bucket’s length,
        rounding down and multiplying back gives the moment the bucket opened.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'const openedBy = ')}/></code></pre>
      <PieceNote when="Runs for the first trade in each bucket.">Opens a candle from the first trade in a bucket. With
        one trade, the open, high, low and close are all that trade’s price.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'const fold = ')}/></code></pre>
      <PieceNote when="Runs for every trade after the first in a bucket.">Adds one trade to a candle that is already
        open. The trade raises the high or lowers the low if it has to, becomes the close, and adds its size to the
        volume.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'const bucketTrades = ')}/></code></pre>
      <PieceNote when="Runs each time a trade arrives.">The grouping. <code className="monospaced">reduce</code> goes
        through the trades in order and builds the list of candles. <code className="monospaced">has</code> asks whether
        there is a newest candle yet. If the trade belongs to that candle, the candle is replaced by the folded one. If
        not, the trade opens a new candle.</PieceNote>
    </li>
    {chosenChart.pick({
      price: () => <LinePlaces/>,
      candles: () => <CandleScalePieces/>,
      pressure: () => <PressureCountPieces/>,
      pie: () => <PieWedgePieces/>
    })}
  </AnnotatedListing>
  <HtmlListing/>
  {chosenChart.pick({
    price: () =>
      <WorkingCode paths={[candlesSource.path, sparklineSource.path, handDrawnLineSource.path, lineFigurePath]}/>,
    candles: () =>
      <WorkingCode paths={[candlesSource.path, candleShapesSource.path, bucketPlacesSource.path, shapesSource.path,
        barPath, candlesChartSource.path, useShapedCandlesSource.path, candlesticksSource.path]}/>,
    pressure: () => <WorkingCode paths={[candlesSource.path, tallySource.path, pressureSource.path,
      pressureChartSource.path, bucketPlacesSource.path, shapesSource.path, barPath, useShapedPressureSource.path,
      pressureBarsSource.path]}/>,
    pie: () => <WorkingCode paths={[candlesSource.path, tallySource.path, pieSource.path, pieWedgesPath]}/>
  })}
  </>;
};
