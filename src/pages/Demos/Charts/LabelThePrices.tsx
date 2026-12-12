import {FC} from 'react';
import {RemembersTheFoldCited} from '@pages/Demos/Accordions';
import {TabLink} from '@pages/Demos/TabLink';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndexDemo';
import {DemoLink} from '@pages/Demos/DemoLink';
import {DemoTopics} from '@pages/Demos';
import {carve, lines, Mdn, Snippet} from '../Recipe';
import {maybeTaughtAt} from './maybe-taught';
import {pressureDefinedAt} from './pressure-defined';
import priceSource from './PriceChart/PriceChart.tsx?sample';
import axesSource from './Axes/Axes.tsx?sample';
import axisExtentSource from './Axes/axisExtent.ts?sample';
import chartAxesSource from './Axes/ChartAxes.ts?sample';
import useChartAxesSource from './Axes/useChartAxes.ts?sample';
import axesCss from './Axes/Axes.css?sample';

const axesHeadingId = 'label-the-prices-and-the-time';

export const LabelThePrices: FC = () => <section aria-labelledby={axesHeadingId} className="exhibit-telling">
  <h3 id={axesHeadingId} className="sub-title bold">Label the prices and the time</h3>
  <p className="paragraph">The workspace’s live price line labels the high, the low and the time, because a live chart
    without them leaves the trader guessing.</p>
  <p className="paragraph"><code className="monospaced">Axes</code>, the component that labels a chart’s prices and
    its time, places its parts on the chart’s own grid, with a column at the side for the prices. At the side it
    labels the highest price, the lowest, and the one midway between them. Along the bottom it marks the time.</p>
  <p className="paragraph">The stage becomes a grid only when it holds price labels: <code
    className="monospaced">{'.chart-stage:has(> .y-labels)'}</code>. <Mdn path="Web/CSS/:has"><code
    className="monospaced">:has()</code></Mdn>, as the <TabLink to={DemoTopics.accordions}>accordions
      tab</TabLink> says, picks an element by what it contains. The <code className="monospaced">{'>'}</code> is
    the <Mdn path="Web/CSS/Child_combinator">child combinator</Mdn>, which keeps the match to the stage’s own
    children. Every part starts across both columns. The price labels then take the first column. The time
    marks take the second, and so does every part between the price labels and the time marks: <code
    className="monospaced">.y-labels ~ :has(~ .x-labels)</code> picks each part that comes after the price
    labels and has the time marks still after it. The <code className="monospaced">~</code> is the
    combinator that picks the siblings that come later, as taught in the accordions
    part <RemembersTheFoldCited/>.</p>
  <p className="paragraph">How far apart the time marks sit comes from the period: every ten minutes on the hour
    chart, every four hours on the day chart, every two days on the week chart. <code
    className="monospaced">Axes</code> reads its chart’s period from the address, where the menu that picks the hour,
    day or week keeps it, and puts each mark on the reader’s own clock, at a whole ten minutes, a whole hour or a
    midnight, whether or not a candle starts there.</p>
  <p className="paragraph">React is the library this site’s script is written in, as taught in the z-index
    part <PartLink part="why-the-popover-wins"/>. <code className="monospaced">PriceChart</code>, the workspace’s live
    price line,
    hands <code className="monospaced">Axes</code> what it labels through a
    React <PartTermLink part="lets-build-this-feature">context</PartTermLink>, <code
    className="monospaced">ChartAxes</code>: the extent of the candles, the room the time axis leaves after the
    newest candle, two buckets wide, and the function that writes each price. <code
    className="monospaced">Axes</code> reads it with <code className="monospaced">useChartAxes</code>, a hook: a
    function a component calls to read something React holds, such as a context. When no chart wraps <code
    className="monospaced">Axes</code> in <code className="monospaced">ChartAxes</code>, the hook throws rather than
    draw empty axes.</p>
  <p className="paragraph"><DemoLink to={pressureDefinedAt}>The pressure</DemoLink> hands <code
    className="monospaced">Axes</code> its own label function, <code
    className="monospaced">money.bitcoin</code>, through <code className="monospaced">ChartAxes</code>, so its scale
    reads in bitcoin rather than dollars.</p>
  <p className="paragraph">Before the first candle arrives there is nothing to label. The extent holds the times, the
    high and the low that the labels are drawn from, and <code className="monospaced">ofCandles</code> reads them
    off the candles. The first time can be missing, so the extent keeps them in a Maybe, as the <DemoLink
    to={maybeTaughtAt}>Open a socket part</DemoLink> explains, and its <code
    className="monospaced">labeled</code> writes the labels and the marks only once it holds them. Until then
    it writes nothing.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(axisExtentSource, 'type Bounds'), lines.blank,
    ...carve.unit(axisExtentSource, 'export type AxisExtent'), lines.blank,
    ...carve.unit(axisExtentSource, 'const extentOf'), lines.blank,
    ...carve.unit(axisExtentSource, 'const of ='), lines.blank,
    ...carve.unit(axisExtentSource, 'const ofCandles'), lines.blank,
    ...carve.between(priceSource, 'const extent = axisExtent.ofCandles', 'const extent = axisExtent.ofCandles'),
    lines.blank,
    ...carve.unit(chartAxesSource, 'export type ChartAxes'), lines.blank,
    ...carve.unit(chartAxesSource, 'export const ChartAxes'), lines.blank,
    ...carve.unit(useChartAxesSource, 'export const useChartAxes'), lines.blank,
    ...carve.elided(carve.between(priceSource, '<ChartAxes.Provider', '</ChartAxes.Provider>'),
      '<svg className="sparkline"', '</Axes>', '{/* …the line */}'), lines.blank,
    ...carve.unit(axesSource, 'export const Axes')
  ]}/>
  <Snippet label="CSS" lines={[
    ...carve.unit(axesCss, '.chart-stage:has(> .y-labels) {')
  ]}/>
</section>;
