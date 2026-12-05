import {ClassGloss} from '@pages/Demos/Accordions';
import {TabLink} from '@pages/Demos/TabLink';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndexDemo';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '@pages/Demos/Accordions/part-pages';
import {tableParts} from '@pages/Demos/Tables';
import {FC, ReactNode} from 'react';
import {DemoTopics} from '@pages/Demos';
import {ChartKind} from '../ReaderSettings';
import {chartsBook} from './charts-book';
import {chartKinds} from './chart-kinds';
import {maybeTaughtAt} from './maybe-taught';
import {candleDefinedAt} from './candle-defined';
import {Codes, Mdn, Says, Snippet, Step, StepHeading, Steps, Stories, Story, Tell, Want, Words, lines, carve} from '../Recipe';
import candleShapesSource from './Candles/candle-shapes.ts?sample';
import candleSeriesSource from '@pages/Demos/Market/candles.ts?sample';
import sparklineSource from './sparkline.ts?sample';
import periodSource from '@pages/Demos/Market/periods.ts?sample';
import priceSource from './PriceChart/PriceChart.tsx?sample';
import periodMenuSource from './PeriodMenu.tsx?sample';
import candlesSource from './Candles/Candles.tsx?sample';
import candlesticksSource from './Candles/Candlesticks.tsx?sample';
import candlesticksCss from './Candles/Candlesticks.css?sample';
import barSource from './Bar.tsx?sample';
import shapesSource from './shapes.ts?sample';
import shapeCss from './shape.css?sample';
import pressureShapesSource from './Pressure/pressure-shapes.ts?sample';
import pressureBarsSource from './Pressure/PressureBars.tsx?sample';
import pressureBarsCss from './Pressure/PressureBars.css?sample';
import pressureSource from './Pressure/Pressure.tsx?sample';
import pieSource from './Pie/pie-shapes.ts?sample';
import pieComponent from './Pie/Pie.tsx?sample';
import pieWedgesSource from './Pie/PieWedges.tsx?sample';
import pieMeasuresSource from './Pie/pie-measures.ts?sample';
import pieWedgesCss from './Pie/PieWedges.css?sample';
import tallySource from './tally.ts?sample';
import drawingCss from '../../../styles/drawing.css?sample';
import moneySource from '@pages/Demos/Market/money.ts?sample';
import bucketPlacesSource from './bucket-places.ts?sample';
import coinbaseSource from '@pages/Demos/Market/coinbase.ts?sample';
import historySource from '@pages/Demos/Market/coinbase-history.ts?sample';
import marketSliceSource from '@pages/Demos/Market/marketSlice.ts?sample';
import liveTradesSource from '@pages/Demos/Market/live-trades.ts?sample';
import axesSource from './Axes/Axes.tsx?sample';
import axisExtentSource from './Axes/axisExtent.ts?sample';
import chartAxesSource from './Axes/ChartAxes.ts?sample';
import useChartAxesSource from './Axes/useChartAxes.ts?sample';
import axesCss from './Axes/Axes.css?sample';
import '../Recipe/Recipe.css';
import {CarriedLink} from '@navigation/carried-link';

const remembersTheFold = 'a-box-remembers-the-fold';
const remembersTheFoldTitle = accordionParts.told(remembersTheFold).name;
const remembersTheFoldAt = accordionParts.addressOf(remembersTheFold);
const liveTableAt = tableParts.addressOf('the-live-table-and-the-store');
const socketPart = chartsBook.openASocket;
const pastPart = chartsBook.joinThePast;
const bucketsPart = chartsBook.groupTradesIntoBuckets;

const PriceStory: FC = () =>
  <Story titleId="graph-price-story"
    can="The trader can watch the price move, live"
    soThat="the session reads at a glance">
    <Tell>I could have reached for a chart library, but this chart is one line and two axes. So I draw the line with
      SVG, the browser’s own format for shapes, and its points are arithmetic over the trades the page already
      holds.</Tell>
    <Tell>Trades arrive faster than anyone can read, so they are grouped into equal buckets of time. Each bucket becomes
      one candle, its open, high, low and close, as <DemoLink to={candleDefinedAt}>part {chartsBook
      .ordinalOf(chartsBook.drawTheChart)}</DemoLink> defines it.</Tell>
    <Tell>The past is fetched as candles and fills the left of the line. The live feed fills the right. The two are
      joined in time order.</Tell>
    <Tell>The page stores the trades and the fetched candles. React is the library this site’s script is written in, as
      taught in the z-index part <PartLink part="why-the-popover-wins"/>. Every time it redraws the chart, the candles
      made from live trades, the joined series and the points are worked out again. None of them is stored.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Hold the trades, and hand them to the store in batches"/>
        <Words>
          <Want><DemoLink
            to={chartsBook.address(socketPart)}>Part {chartsBook.ordinalOf(socketPart)}</DemoLink> opens the socket
            and keeps only the messages that decode.</Want>
          <Says>The charts draw only the newest 1,500 trades.</Says>
          <Says>The trades reach the store in batches: one each time the browser paints, one every 1,500 trades while
            the tab is hidden, and one with whatever is left when the feed closes. The same store holds the last hour
            for <DemoLink to={liveTableAt}>the Tables tab’s live table</DemoLink>. The store also keeps the last
            delivery. The React world’s path above the live table names this store’s last delivery. The vanilla frame
            keeps its own.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(liveTradesSource, 'export const liveTrades'), lines.blank,
            ...carve.between(marketSliceSource, "case 'tradesArrived'", '[...trades.streamed, ...action.trades]);')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Fetch the recent past, and join it to the live trades"/>
        <Words>
          <Want>A trader who opens the chart mid-session should see the session so far, not a line that starts the
            moment they arrived.</Want>
          <Says><DemoLink to={chartsBook.address(pastPart)}>Part {chartsBook.ordinalOf(pastPart)}</DemoLink> shows how
            we ask the exchange for the recent candles and join them to the live ones.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(historySource, 'const periodCandles'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const mergeLive')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Group the live trades into candles"/>
        <Words>
          <Want>The line needs one point for each bucket of time.</Want>
          <Says><DemoLink
            to={chartsBook.address(bucketsPart)}>Part {chartsBook.ordinalOf(bucketsPart)}</DemoLink> groups the live
            trades into one candle for each bucket with <code className="monospaced">bucketTrades</code>, and each
            candle’s close is one point on the line.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(candleSeriesSource, 'const fold'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const bucketOpening'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const bucketTrades')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Let the trader choose the period"/>
        <Words>
          <Want>A trader watching the last few minutes and one reading the whole week are asking different questions.
            The trader picks the period, and everything on the chart follows it.</Want>
          <Says>The period menu sits on the chart. It is a <Mdn path="Web/API/Popover_API">popover</Mdn>, the kind of
            menu taught in the z-index part <PartLink part="why-the-popover-wins"/>.</Says>
          <Says>Each period has a length of time, a bucket length for a candle, and its own spacing for the marks on
            the time axis. The chart keeps the candles that opened within the period’s length of the newest one, so it
            holds at most the length divided by the bucket. The hour has candles of a minute, at most 60 of them,
            marked every ten minutes. The day has candles of an hour, at most 24 of them, marked every four hours. The
            week has candles of six hours, at most 28 of them, marked every two days.</Says>
          <Says>Choosing a period fetches the past again at that period’s candle size.</Says>
          <Says>When a reader first arrives, the page is already drawn, made when the site was built, and its script
            hasn’t run yet. The browser could open the menu then, since a popover needs no script, but choosing a period
            needs the script, so until then the button is disabled. <code className="monospaced">useHydrated()</code> answers
            false until the page’s script first runs, and true from then on.</Says>
          <Says>The choice is written into the address, in its <code className="monospaced">demos-charts</code> value,
            so a link opens the chart at the same period. <code className="monospaced">candles:day</code> is the
            candle chart at a day, and a chart at the hour, the default, is written as its kind alone.</Says>
          <Says>The period menu is built from Menu, Entry and Item. Each is a component, a function that writes a piece
            of the page, as taught in the z-index part <PartLink part="why-the-popover-wins"/>. They write a menu, an
            li, which is one item of a list, and a button.</Says>
          <Says><ClassGloss/> Item gives its button the site’s shared classes that set its look. Menu leaves its
            own look to whatever draws it, so <code className="monospaced">PeriodMenu</code>, which the price and candle
            charts share, gives Menu its look with three of the site’s shared
            classes, <code className="monospaced">card</code>, <code className="monospaced">rounded-corners</code> and <code className="monospaced">lifted</code>, as the sample shows.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(periodSource, 'const lengthsByPeriod'), lines.blank,
            ...carve.unit(periodSource, 'type Lengths'), lines.blank,
            ...carve.unit(periodSource, 'const perPeriod'), lines.blank,
            ...carve.unit(periodSource, 'const bucketMilliseconds'), lines.blank,
            ...carve.unit(periodSource, 'type Opened'), lines.blank,
            ...carve.unit(periodSource, 'const lastOf'), lines.blank,
            ...carve.unit(periodMenuSource, 'const spoken'), lines.blank,
            ...carve.between(periodMenuSource, '  const {periodOf, choosePeriod}', '  const hydrated = useHydrated();')
          ]}/>
          <Snippet label="HTML" lines={[
            ...carve.between(periodMenuSource, '<button', '</Menu>')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Turn each candle into a point on the line"/>
        <Words>
          <Want>The line has to stay smooth while trades keep arriving, on a slow machine too.</Want>
          <Says>Each candle becomes a point by proportion. Its time sets how far across the point is, and its closing
            price sets how far down, with the highest price at the top.</Says>
          <Says>The points go to one SVG <Mdn path="Web/SVG/Element/polyline">polyline</Mdn>, a line drawn through a
            list of points. A new trade means new points, and React draws the new line. Nothing on the page is measured,
            and the line is never animated: it is drawn again. Only the dot on the newest point moves. It is placed
            by <code className="monospaced">translate</code>, a transform, so it slides to its new place over 300
            milliseconds.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.between(sparklineSource, 'const points = (', 'export const sparkline = {points};')
          ]}/>
          <Snippet label="HTML" lines={[
            ...carve.between(priceSource, '<svg className="sparkline"', '</svg>')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Label the prices and the time"/>
        <Words>
          <Want>A line with no labels is a shape, not a chart. The trader needs the high, the low and the time under
            it.</Want>
          <Says>Axes places its parts on the chart’s own grid, with a column at the side for the prices. At the side
            it labels the highest price, the lowest, and the one
            midway between them. Along the bottom it marks the time.</Says>
          <Says>The stage becomes a grid only when it holds price labels: <code
            className="monospaced">{'.chart-stage:has(> .y-labels)'}</code>. <Mdn path="Web/CSS/:has"><code
            className="monospaced">:has()</code></Mdn>, as the <TabLink to={DemoTopics.accordions}>accordions
              tab</TabLink> says, picks an element by what it contains. The <code className="monospaced">{'>'}</code> is
            the <Mdn path="Web/CSS/Child_combinator">child combinator</Mdn>, which keeps the match to the stage’s own
            children. Every part starts across both columns. The price labels then take the first column. The time
            marks take the second, and so does every part between the price labels and the time marks: <code
            className="monospaced">.y-labels ~ :has(~ .x-labels)</code> picks each part that comes after the price
            labels and has the time marks still after it. The <code className="monospaced">~</code> is the
            combinator that picks the siblings that come later, as taught in the accordions
            part <DemoLink to={remembersTheFoldAt}><cite>{remembersTheFoldTitle}</cite></DemoLink>.</Says>
          <Says>How far apart the time marks sit comes from the period: every ten minutes on the hour chart, every four
            hours on the day chart, every two days on the week chart. Axes reads its chart’s period from the address and
            puts each mark on the reader’s own clock, at a whole ten minutes, a whole hour or a midnight, whether or not
            a candle starts there.</Says>
          <Says>The chart hands Axes what it labels through a
            React <PartTermLink part="lets-build-this-feature">context</PartTermLink>, <code
            className="monospaced">ChartAxes</code>: the extent of the candles, the room the time axis leaves after the
            newest candle, two buckets wide, and the function that writes each price. Axes reads it with <code
            className="monospaced">useChartAxes</code>, a hook: a function a component calls to read something React
            holds, such as a context. When no chart wraps Axes in <code className="monospaced">ChartAxes</code>, the
            hook throws rather than draw empty axes.</Says>
          <Says>Before the first candle arrives there is nothing to label. The extent holds the times, the high and the
            low that the labels are drawn from, and <code className="monospaced">ofCandles</code> reads them off the
            candles. The first time can be missing, so the extent keeps them in a Maybe, as the <DemoLink
            to={maybeTaughtAt}>Open a socket part</DemoLink> explains, and its <code
            className="monospaced">labeled</code> writes the labels and the marks only once it holds them. Until then
            it writes nothing.</Says>
        </Words>
        <Codes>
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
        </Codes>
      </Step>
    </Steps>
  </Story>;

const CandlesStory: FC = () =>
  <Story titleId="graph-candles-story" can={chartKinds.candlesNeed.can} soThat={chartKinds.candlesNeed.soThat}>
    <Tell>A line shows where the price went. A <DemoLink to={candleDefinedAt}>candle</DemoLink> shows what each bucket
      of time did, its open, high, low and close, and how much was traded.</Tell>
    <Tell>This chart needs no new data and keeps none of its own. It reads the same trades from the market as the
      price line does, and it groups and joins them with the same two functions.</Tell>
    <Tell>So two charts set to the same period are drawn from the same candles and cannot disagree.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Make the candles the way the price line does"/>
        <Words>
          <Want>A second chart must not mean a second version of the market. Two charts of the same trades have to
            agree.</Want>
          <Says>Every chart reads the same trades from the market. This chart groups them into candles
            with <code className="monospaced">bucketTrades</code> and joins the fetched past with <code className="monospaced">mergeLive</code>, the same two functions the price line
            uses.</Says>
          <Says>The price line takes one price from each candle, its close. This chart draws all of it.</Says>
          <Says>The period menu is on this chart too, the same <Mdn path="Web/API/Popover_API">popover</Mdn> as on the
            price line: the kind of menu taught in the z-index part <PartLink part="why-the-popover-wins"/>.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(candleSeriesSource, 'const fold'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const bucketOpening'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const bucketTrades'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const mergeLive')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Draw each candle as a body, a wall and a wick"/>
        <Words>
          <Want>Open, high, low, close: four numbers for each bucket, drawn as one mark.</Want>
          <Says><code className="monospaced">candleShapes.drawn</code> turns each candle into two shapes. The body runs from the open to
            the close, and the wick, a thin line through the body, runs from the high to the low. The chart adds a
            third, the wall: a copy of the body moved 1 right and 1.5 down, which gives the body an edge.</Says>
          <Says>Prices are placed by the same proportion the price line uses, with the highest high at the top and the
            lowest low at the bottom. Across the chart, <code className="monospaced">bucketPlaces.of</code> gives each candle an equal place and makes the body
            60% of that place wide, so two candles never touch.</Says>
          <Says>Candles works out every shape from the trades and hands them to Candlesticks
            through <code className="monospaced">ShapedCandles</code>, a
            React <PartTermLink part="lets-build-this-feature">context</PartTermLink>. Candlesticks reads them there and
            draws.</Says>
          <Says><ClassGloss/> Each candle’s group wears the class <code className="monospaced">candle</code>.</Says>
          <Says>Some of what a candle looks like is shared with the rest of the site. A shared class is a look that
            lives in the site’s shared style sheet and that an element wears by name; the chart’s own style sheet keeps
            what is not a look: the chart’s size and the wick’s hairline width.</Says>
          <Says>Each candle wears a side beside its class: a candle that went up
            wears <code className="monospaced">buy-side</code> and one that went down
            wears <code className="monospaced">sell-side</code>, shared classes that set a side’s colors. The body
            wears <code className="monospaced">side-face</code> and the wall <code className="monospaced">side-wall</code>, so the shared style sheet paints
            them, and the wick wears <code className="monospaced">drawn</code>, which gives it its charcoal stroke.</Says>
          <Says><code className="monospaced">Bar</code> is a component, a function that writes a piece of the page, as
            taught in the z-index part <PartLink part="why-the-popover-wins"/>. It draws the wall first, then what the
            candle puts inside it, here the wick, then the body on top, so the wick shows over the wall.</Says>
          <Says>The body and the wall each start as a square one unit on a side, and the wick as a line one unit
            tall. <code className="monospaced">shapes.placed</code> gives every shape four custom properties: where the
            shape starts across, where its foot sits, how wide it is and how tall. A custom property is a value set by
            name on an element and read back in the style sheet with <code className="monospaced">var()</code>, as
            the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> explains. The charts share a style
            sheet, <code className="monospaced">shape.css</code>, and it reads all four in one transform that moves the
            shape into place and stretches it to size. I move things only by transform and opacity, which spare the
            browser a new layout on every frame, so a shape takes its size from the stretch, not from its width and
            height. When a candle’s prices change, the four numbers change, and its body, wall and wick move to them
            together over 300 milliseconds.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.between(bucketPlacesSource, 'const of = (', 'export const bucketPlaces = {of};'), lines.blank,
            ...carve.unit(candleShapesSource, 'const drawn'), lines.blank,
            ...carve.between(shapesSource, 'const placed = (', 'export const shapes = {placed};'), lines.blank,
            ...carve.between(barSource, 'export const Bar', '</g>;'), lines.blank,
            ...carve.between(candlesticksSource, 'const {candles', 'useContext(ShapedCandles);')
          ]}/>
          <Snippet label="HTML" lines={[
            ...carve.between(candlesSource, '<ShapedCandles.Provider', '</ShapedCandles.Provider>'), lines.blank,
            ...carve.between(candlesticksSource, '<svg className="candlesticks"', '</svg>')
          ]}/>
          <Snippet label="CSS" lines={[
            ...carve.unit(candlesticksCss, '.wick {'), lines.blank,
            ...carve.unit(shapeCss, '.shape {'), lines.blank,
            ...carve.unit(drawingCss, '.drawn {'), lines.blank,
            ...carve.unit(drawingCss, '.buy-side {'), lines.blank,
            ...carve.unit(drawingCss, '.sell-side {'), lines.blank,
            ...carve.unit(drawingCss, '.side-face {'), lines.blank,
            ...carve.unit(drawingCss, '.side-wall {')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Draw the volume under each candle"/>
        <Words>
          <Want>A price move on little trading and one on heavy trading mean different things. The trader reads both at
            once.</Want>
          <Says><code className="monospaced">candleShapes.volumes</code> draws a bar under each candle for how much was traded in
            that bucket. The tallest bar is the busiest bucket on the chart, and every other bar is in proportion to
            it.</Says>
          <Says>The bars are a second SVG under the candles, in the same places, so each bar sits under its
            candle.</Says>
          <Says>Each volume bar is the same <code className="monospaced">Bar</code> the candles use, and the step
            before shows it in full: its face wears <code className="monospaced">side-face</code> and its
            wall <code className="monospaced">side-wall</code>. The SVG around the bars wears <code className="monospaced">volume-side</code>. A side’s
            colors are custom properties, values a style sheet names once and other rules read, and a side class sets
            them. <code className="monospaced">volume-side</code> sets leather for the bar and drab for its edge, and the bars read
            both through <code className="monospaced">side-face</code> and <code className="monospaced">side-wall</code>.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(candleShapesSource, 'const volumes')
          ]}/>
          <Snippet label="HTML" lines={[
            ...carve.between(candlesticksSource, '<svg className="volumes volume-side"', '</svg>')
          ]}/>
          <Snippet label="CSS" lines={[
            ...carve.unit(shapeCss, '.shape {'), lines.blank,
            ...carve.unit(drawingCss, '.volume-side {'), lines.blank,
            ...carve.unit(drawingCss, '.side-face {'), lines.blank,
            ...carve.unit(drawingCss, '.side-wall {')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Use the same axes"/>
        <Words>
          <Want>Candles with no labels are a shape, not a chart. They need their prices labeled and their time
            marked.</Want>
          <Says>The same Axes wraps this chart. Its prices come from the highest high and the lowest low of the candles
            on show, and its time marks follow the period, as on the price line.</Says>
          <Says>Axes does one job, so every chart that has that job uses it.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.between(candlesSource, 'const extent = axisExtent.ofCandles', 'const extent = axisExtent.ofCandles'), lines.blank,
            ...carve.unit(axisExtentSource, 'const ofCandles'), lines.blank,
            ...carve.elided(carve.between(candlesSource, '<ChartAxes.Provider', '</ChartAxes.Provider>'),
              '<ShapedCandles.Provider', '</Axes>', '{/* …the candles */}')
          ]}/>
        </Codes>
      </Step>
    </Steps>
  </Story>;

const PressureStory: FC = () =>
  <Story titleId="graph-pressure-story"
    can={chartKinds.pressureNeed.can} soThat={chartKinds.pressureNeed.soThat}>
    <Tell>We could guess who is pushing from the direction of the price. But a rise on heavy buying and a rise because
      sellers stepped back draw the same line.</Tell>
    <Tell>So this chart reads something the feed already carries. Every trade has an order that was waiting and one that
      came and took it, and Coinbase marks each trade with the side of the one that was waiting. A trade marked sell is
      one a buyer took. The chart sums each minute into the size buyers took and the size sellers took.</Tell>
    <Tell>The fetched past is candles, and a candle doesn’t say who took a trade. So the chart counts only the trades
      that arrive while the page is open, and it draws the newest 1,500 of those.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Sum each minute by who took the trade"/>
        <Words>
          <Want>Volume says how much was traded, never who pushed. The split has to survive the grouping.</Want>
          <Says>The decoder accepts a match only if its side is buy or sell. Coinbase marks the side of the order that
            was waiting, so <code className="monospaced">takerSideOf</code> flips the mark to the side of the trader who
            took the trade: a mark of sell means a buyer took it. Every Trade keeps that
            as <code className="monospaced">takerSide</code>.</Says>
          <Says><code className="monospaced">pressureShapes.buckets</code> groups the trades into minutes and keeps two
            sums for each minute: the size buyers took and the size sellers took. The chart shows up to 60
            minutes.</Says>
          <Says><code className="monospaced">candles.bucketOpening</code> rounds a trade’s time down to the start of
            its minute, the same way the candles find theirs. For each
            trade, <code className="monospaced">buckets</code> looks at the last minute it has kept and finds it only
            when it started at that same time. <code className="monospaced">maybe</code> wraps that find, which can come back
            empty, in a Maybe, as the <DemoLink to={maybeTaughtAt}>Open a socket part</DemoLink> explains. <code className="monospaced">map</code> adds
            the trade to the minute when it holds one, and <code className="monospaced">orElse</code> handles nothing: <code className="monospaced">openedBy</code> starts a new minute with the trade.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(coinbaseSource, 'const tradeFields'), lines.blank,
            ...carve.unit(coinbaseSource, 'const MatchDecoder'), lines.blank,
            ...carve.unit(coinbaseSource, 'const takerSideOf'), lines.blank,
            ...carve.unit(tallySource, 'const add'), lines.blank,
            ...carve.unit(tallySource, 'const tally'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const fold'), lines.blank,
            ...carve.unit(candleSeriesSource, 'const bucketOpening'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const openedBy'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const buckets')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Scale both sides by the larger one"/>
        <Words>
          <Want>The two sides can only be compared on one scale. A taller bar has to mean more size and nothing
            else.</Want>
          <Says><code className="monospaced">pressureShapes.heaviestSide</code> finds the largest single side of any
            minute on the chart, and that sets the scale. <code
            className="monospaced">boughtPlace</code> puts a bought bar’s foot on the middle line, so it rises from
            there. <code className="monospaced">soldPlace</code> puts a sold bar’s foot below the line by the bar’s own
            height, so it hangs from it. A minute that bought four and sold two shows bars in that proportion.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.between(bucketPlacesSource, 'const of = (', 'export const bucketPlaces = {of};'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const heaviestSide'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const drawn'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const boughtPlace'), lines.blank,
            ...carve.unit(pressureShapesSource, 'const soldPlace')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Draw the bars, and label them in bitcoin"/>
        <Words>
          <Want>The reader should see which side is larger at a glance, and the labels should give size, not
            dollars.</Want>
          <Says>Each minute is a bar above a thin middle line for bought and a bar below it for sold: green above,
            orange below. The bought bars wear <code className="monospaced">buy-side</code> and the sold
            bars <code className="monospaced">sell-side</code>. <ClassGloss/> These two are shared classes, looks that live
            in the site’s shared style sheet.</Says>
          <Says>A side class sets a side’s colors as custom properties, which
            the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> explains:
            values a style sheet names once and other rules read. <code className="monospaced">side-face</code> reads the face
            color for the bar. <code className="monospaced">side-wall</code> reads the wall color for the second rectangle set just
            behind it, which gives it an edge. The middle line wears <code className="monospaced">drawn</code>, which gives it its charcoal
            stroke.</Says>
          <Says>Each bar is drawn by <code className="monospaced">Bar</code>, the component the candles use: a function
            that writes a piece of the page, as taught in the z-index
            part <PartLink part="why-the-popover-wins"/>. <code className="monospaced">Bar</code> draws a bar and the
            wall behind it, and <CarriedLink className="signpost" to={chartsBook.address('candles')}>the candles chart’s
              steps</CarriedLink> show it in full. Each shape starts as a square one unit on a side, takes its four
            custom properties from <code className="monospaced">shapes.placed</code>, and moves by
            the <Mdn path="Web/CSS/transform">transform</Mdn> in <code className="monospaced">shape.css</code>. I move
            things only by transform and opacity, which spare the browser a new layout on every frame. When a minute’s
            sums change, its bars grow to their new size over 300 milliseconds.</Says>
          <Says>Pressure works out every bar from the trades and hands them to PressureBars
            through <code className="monospaced">ShapedPressure</code>, a
            React <PartTermLink part="lets-build-this-feature">context</PartTermLink>. PressureBars reads them there
            and draws.</Says>
          <Says>The chart gives Axes a function for its labels through <code
            className="monospaced">ChartAxes</code>, so the scale reads in bitcoin instead of dollars. The caption says
            how many minutes are on show, up to the last 1,500 trades.</Says>
        </Words>
        <Codes>
          <Snippet label="HTML" lines={[
            ...carve.between(pressureSource, '<ShapedPressure.Provider', '</ShapedPressure.Provider>'), lines.blank,
            ...carve.markup(pressureBarsSource, '<svg className="pressures"', '</svg>')
          ]}/>
          <Snippet label="CSS" lines={[
            ...carve.unit(pressureBarsCss, '.midline {'), lines.blank,
            ...carve.unit(shapeCss, '.shape {'), lines.blank,
            ...carve.unit(drawingCss, '.drawn {'), lines.blank,
            ...carve.unit(drawingCss, '.buy-side {'), lines.blank,
            ...carve.unit(drawingCss, '.sell-side {'), lines.blank,
            ...carve.unit(drawingCss, '.side-face {'), lines.blank,
            ...carve.unit(drawingCss, '.side-wall {')
          ]}/>
          <Snippet label="TS" lines={[
            ...carve.between(pressureBarsSource, 'const {pressures', 'useContext(ShapedPressure);'), lines.blank,
            ...carve.elided(carve.elided(carve.between(pressureSource, '<ChartAxes.Provider', '</ChartAxes.Provider>'),
              'extent: axisExtent.of', 'headroomMilliseconds', '/* …the extent */'),
            '<ShapedPressure.Provider', '</Axes>', '{/* …the bars */}'), lines.blank,
            ...carve.unit(moneySource, 'const bitcoin = ')
          ]}/>
        </Codes>
      </Step>
    </Steps>
  </Story>;

const PieStory: FC = () =>
  <Story titleId="graph-pie-story"
    can={chartKinds.pieNeed.can} soThat={chartKinds.pieNeed.soThat}>
    <Tell>The pie sums up to the last 1,500 trades as a whole: one wedge for the size buyers took and one for the size
      sellers took.</Tell>
    <Tell>It counts only the trades that arrive while the page is open. The fetched past is candles, and a candle
      doesn’t say who took a trade.</Tell>
    <Tell>The circle has to move as the split changes, and move smoothly. So I make each wedge from two half discs that
      only ever rotate, and a share is how far they have turned into view.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Add up each side"/>
        <Words>
          <Want>One number for each side. The pie asks nothing about time.</Want>
          <Says><code className="monospaced">sideTotals</code> hands every trade
            to <code className="monospaced">tally.add</code>, which puts the trade’s size into one of two sums, bought
            or sold, by its <code className="monospaced">takerSide</code>: whether a buyer or a seller took the
            trade. There are no minutes and no buckets here: the pie is a pair of totals.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(coinbaseSource, 'const takerSideOf'), lines.blank,
            ...carve.unit(tallySource, 'const add'), lines.blank,
            ...carve.unit(tallySource, 'const tally'), lines.blank,
            ...carve.unit(pieSource, 'const sideTotals =')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Cut the circle with rotations only"/>
        <Words>
          <Want>The shares have to become shapes that can move. A split that changes with every trade should turn
            smoothly, not jump.</Want>
          <Says>You could paint the split with a conic gradient, a background that sweeps color round a point. But a
            painted background has no parts: nothing to label, nothing for a test to find, and nothing to give a
            class. <ClassGloss/></Says>
          <Says>I tried arc paths next. An SVG arc carries a flag that flips when the arc passes half the circle, and a
            flag can’t be moved gradually, so a split that crosses half jumps.</Says>
          <Says>A dashed stroke on a circle can be moved gradually, but the browser has to draw the stroke again on
            every frame.</Says>
          <Says>A rotation is one angle, and a CSS transition, which moves a property from its old value to its new
            one over a set time, can move it smoothly; the shape is never rebuilt. So I build the
            cut from rotation alone.</Says>
          <Says>Each wedge is two half discs. Each half disc sits behind its own window, a
            nested <Mdn path="Web/SVG/Element/svg">SVG viewport</Mdn>, that shows one half of the circle and hides the
            other.</Says>
          <Says>The first window shows the first half-turn of the wedge, and the second shows the rest. A share is how
            far the two half discs have turned into their windows, in degrees. A wedge of less than half a turn leaves
            its second half disc turned out of sight.</Says>
          <Says>A side that took everything is both half discs fully in view. Nothing changes shape. Everything that
            moves is a rotation or a shift, each over 300 milliseconds.</Says>
          <Says>Each wedge is also pushed a little way out from the center, along its own middle, unless it is the whole
            pie. And each is drawn twice, once a little lower, which gives the pie its edge.</Says>
          <Says>The markup passes each number to the style sheet as a custom property, such
            as <code className="monospaced">--turn</code>. A custom property is a value set by name on an element and
            read back in the style sheet with <code className="monospaced">var()</code>, as
            the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> explains. The style sheet declares each one
            with <code className="monospaced">@property</code>, a rule that gives a custom property a type and a
            starting value. The turn and the swing are angles, and the push out from the center is two lengths. Before
            the markup sets them, a wedge sits unturned at the center.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(pieSource, 'const wedges ='), lines.blank,
            ...carve.unit(pieSource, 'const explodedBy ='), lines.blank,
            ...carve.unit(pieSource, 'const sweepGates =')
          ]}/>
          <Snippet label="TS" lines={[
            ...carve.unit(pieMeasuresSource, 'const dressings'),
            ...carve.unit(pieMeasuresSource, 'const lowering'), lines.blank,
            ...carve.between(pieWedgesSource, '{dressings.map(dressed', '}))}')
          ]}/>
          <Snippet label="CSS" lines={[
            ...carve.unit(pieWedgesCss, '@property --explode-x {'), lines.blank,
            ...carve.unit(pieWedgesCss, '@property --explode-y {'), lines.blank,
            ...carve.unit(pieWedgesCss, '@property --turn {'), lines.blank,
            ...carve.unit(pieWedgesCss, '@property --swing {'), lines.blank,
            ...carve.unit(pieWedgesCss, '.wedge {')
          ]}/>
        </Codes>
      </Step>
      <Step>
        <StepHeading title="Print each share"/>
        <Words>
          <Want>A circle without numbers is only an impression. The trader wants the split in figures.</Want>
          <Says>The legend prints each share as a whole percentage, in its wedge’s color. It rounds every share but
            the last, and the last is what is left of 100, so the figures always add up to 100. The caption says what
            the pie is: the size traded on each side, up to the last 1,500 trades.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(pieSource, 'const wholePercents'), lines.blank,
            ...carve.unit(pieComponent, 'const percents')
          ]}/>
          <Snippet label="HTML" lines={[
            ...carve.between(pieComponent, '<ul className="legend caption">', '</ul>')
          ]}/>
        </Codes>
      </Step>
    </Steps>
  </Story>;

const chartStories: Record<ChartKind, ReactNode> = {
  price: <PriceStory/>,
  candles: <CandlesStory/>,
  pressure: <PressureStory/>,
  pie: <PieStory/>
};

export const ChartStories: FC<{kind: ChartKind}> = ({kind}) =>
  <Stories>{chartStories[kind]}</Stories>;
