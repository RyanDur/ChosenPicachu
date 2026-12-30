import {FC} from 'react';
import {RememberedFoldCitation} from '@pages/Demos/Accordions/partLinks';
import {TabLink} from '@pages/Demos/TabLink';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import {DemoLink} from '@pages/Demos/DemoLink';
import {Tabs} from '@pages/Demos/tab';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {MdnLink} from '@components/MdnLink';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../../tutorial/AnnotatedListing';
import {maybeDefinitionAddress} from '../../partPages';
import {pieceTimings} from '../../pieceTimings';
import {pressureDefinitionAddress} from './pressureDefinitionAddress';
import priceSource from '../../PriceChart/PriceChart.tsx?sample';
import axesSource from '../../Axes/Axes.tsx?sample';
import axisExtentSource from '../../Axes/axisExtent.ts?sample';
import chartAxesContextSource from '../../Axes/chartAxesContext.ts?sample';
import useChartAxesSource from '../../Axes/useChartAxes.ts?sample';
import axesCss from '../../Axes/Axes.css?sample';

const axesHeadingId = 'label-the-prices-and-the-time';

const runsOnEveryDraw = 'Runs each time the chart is drawn.';

export const AxesListing: FC = () => <section aria-labelledby={axesHeadingId} className="exhibit-telling">
  <h3 id={axesHeadingId} className="sub-title bold">Label the prices and the time</h3>
  <p className="paragraph">The workspace’s live price line labels the high, the low and the time, because a live chart
    without them leaves the trader guessing.</p>
  <p className="paragraph"><code className="monospaced">Axes</code>, the component that labels a chart’s prices and
    its time, places its parts on the chart’s own grid, with a column at the side for the prices. React is the library
    this site’s script is written in, as taught in the z-index part <PartLink part="why-the-popover-wins"/>.</p>
  <AnnotatedListing heading={listingHeadings.script}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(axisExtentSource, 'type Bounds'), lines.blank,
        ...carve.unit(axisExtentSource, 'export type AxisExtent'), lines.blank,
        ...carve.unit(chartAxesContextSource, 'export type ChartAxes')
      ]}/></code></pre>
      <PieceNote when={pieceTimings.never}>The types. <code className="monospaced">Bounds</code> is what the labels are
        drawn from: the high, the low and the times. <code className="monospaced">AxisExtent</code> holds the bounds,
        or nothing before the first candle arrives. <code className="monospaced">ChartAxes</code> is all that <code
        className="monospaced">Axes</code> is told about its chart.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(axisExtentSource, 'const extentOf'), lines.blank,
        ...carve.unit(axisExtentSource, 'const of ='), lines.blank,
        ...carve.unit(axisExtentSource, 'const ofCandles'), lines.blank,
        ...carve.between(priceSource, 'const extent = axisExtent.ofCandles', 'const extent = axisExtent.ofCandles')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>What there is to label. Before the first candle arrives there is nothing. The
        extent holds the times, the high and the low that the labels are drawn from, and <code
        className="monospaced">ofCandles</code> reads them off the candles. The first time can be missing, so the
        extent keeps them in a Maybe, as the <DemoLink to={maybeDefinitionAddress}>Open a socket
          part</DemoLink> explains, and its <code className="monospaced">labeled</code> writes the labels and the marks
        only once it holds them. Until then it writes nothing.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(chartAxesContextSource, 'export const ChartAxesContext')}/></code></pre>
      <PieceNote when={pieceTimings.once}>Where the chart’s details go. <code
        className="monospaced">ChartAxesContext</code> is a React <PartTermLink
        part="lets-build-this-feature">context</PartTermLink>, and it holds nothing until a chart fills it.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(useChartAxesSource, 'export const useChartAxes'), lines.blank,
        ...carve.elided(carve.between(priceSource, '<ChartAxesContext.Provider', '</ChartAxesContext.Provider>'),
          '<svg className="sparkline"', '</Axes>', '{/* …the line */}')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>How the chart tells <code className="monospaced">Axes</code> what to
        label. <code className="monospaced">PriceChart</code>, the workspace’s live price line, hands it over
        through <code className="monospaced">ChartAxesContext</code>: which chart it is, the extent of the candles, the
        room the time axis leaves after the newest candle, two buckets wide, and the function that writes each
        price. <code
        className="monospaced">Axes</code> reads it with <code className="monospaced">useChartAxes</code>, a hook: a
        function a component calls to read something React holds, such as a context. When no chart wraps <code
        className="monospaced">Axes</code> in <code className="monospaced">ChartAxesContext</code>, the hook throws
        rather than draw empty axes. <DemoLink to={pressureDefinitionAddress}>The pressure</DemoLink> hands <code
        className="monospaced">Axes</code> its own label function, <code className="monospaced">money.bitcoin</code>,
        so its scale reads in bitcoin rather than dollars.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(axesSource, 'const placed'), lines.blank,
        ...carve.unit(axesSource, 'export const Axes')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>What <code className="monospaced">Axes</code> writes. At the side it labels the
        highest price, the lowest, and the one midway between them. Along the bottom it marks the time. How far apart
        the time marks sit comes from the period: every ten minutes on the hour chart, every four hours on the day
        chart, every two days on the week chart. Where the chart is too narrow for them all, the style sheet hides
        some, so no two touch. <code className="monospaced">usePageTime</code>, a hook of the site’s own, gives the
        reader’s time zone, and the marks and their words are worked out in that zone. <code
        className="monospaced">Axes</code> reads its chart’s period from the address, where the menu that picks the
        hour, day or week keeps it, and puts each mark on the reader’s own clock, at a whole ten minutes, a whole hour
        or a midnight, whether or not a candle starts there. <code className="monospaced">placed</code> works out how
        far along the axis each mark stands, as a percentage of the time shown, with the room after the newest candle
        counted in.</PieceNote>
    </li>
  </AnnotatedListing>
  <AnnotatedListing heading={listingHeadings.styleSheet}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={carve.unit(axesCss, '.chart-stage:has(> .y-labels) {')}/></code></pre>
      <PieceNote when="Applies while the stage holds price labels.">The stage becomes a grid only when it holds price
        labels: <code className="monospaced">{'.chart-stage:has(> .y-labels)'}</code>. <MdnLink path="Web/CSS/:has"><code
        className="monospaced">:has()</code></MdnLink>, as the <TabLink to={Tabs.accordions}>accordions
          tab</TabLink> says, picks an element by what it contains. The <code className="monospaced">{'>'}</code> is
        the <MdnLink path="Web/CSS/Child_combinator">child combinator</MdnLink>, which keeps the match to the stage’s
        own children. Every part starts across both columns. The price labels then take the first column. <MdnLink
        path="Web/CSS/minmax"><code className="monospaced">minmax()</code></MdnLink> gives that column a least width and
        a most: at least <code className="monospaced">var(--base-x-8)</code>, and wider only when its labels are. In a
        card wide enough for it, the least width holds the column’s place until the first prices arrive, so the drawing
        doesn’t move when they do. The time marks take the second column, and so does every part between the price
        labels and the time marks: <code className="monospaced">.y-labels ~ :has(~ .x-labels)</code> picks each part
        that comes after the price labels and has the time marks still after it. The <code
        className="monospaced">~</code> is the combinator that picks the siblings that come later, as taught in the
        accordions part <RememberedFoldCitation/>.</PieceNote>
    </li>
  </AnnotatedListing>
</section>;
