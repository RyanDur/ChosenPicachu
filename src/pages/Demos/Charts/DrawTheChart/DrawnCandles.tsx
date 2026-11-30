import {FC} from 'react';
import {AnnotatedListing, InkedLines, Piece, PieceCode, PieceNote, WorkingCode} from '../../Recipe';
import {Verdict} from '../../Exhibit';
import {Candlesticks, ShapedCandles} from '../Candles';
import {barDepth} from '../bar-depth';
import {Place} from '../shapes';
import {sideOf} from '../sides';
import {handDrawnCandles} from './hand-drawn-candles';
import {printed} from './printed';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {listingLines} from './listing-lines';
import {MadeUpBucket} from './made-up-buckets';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '@pages/Demos/Accordions/part-pages';

const styleAttributeLines = ({x, foot, width, height}: Place): string[] => [
  '        style="',
  `          --shape-x: ${printed.tenths(x)}px;`,
  `          --shape-foot: ${printed.tenths(foot)}px;`,
  `          --shape-width: ${printed.tenths(width)};`,
  `          --shape-height: ${printed.tenths(height)};"/>`
];

const changesWithTheBucket = 'These numbers change when a bucket is added.';

const HtmlListing: FC = () => {
  const [first] = useBuckets().candles.bodies;
  const {width, height, volumeHeight} = handDrawnCandles;
  const body = {x: first.x, foot: first.bodyTop + first.bodyHeight, width: first.width, height: first.bodyHeight};
  const wall = {...body, x: body.x + barDepth.across, foot: body.foot + barDepth.down};
  const wick = {x: first.center, foot: first.wickBottom, width: 1, height: first.wickBottom - first.wickTop};
  return <AnnotatedListing heading="HTML · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '<svg class="candlesticks" aria-hidden="true"',
        `     viewBox="0 0 ${width} ${height}"`,
        '     preserveAspectRatio="none">'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The drawing’s own coordinates: {width} across and {height} down, from 0,0 in
        the top left. <code className="monospaced">preserveAspectRatio="none"</code> stretches them to fill the
        drawing’s box. The volume under it is a second drawing, {width} by {volumeHeight}, stretched the same way, so
        each bar sits under its candle. aria-hidden keeps the shapes from a screen reader, since the list beside the
        buttons says the same numbers in words.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `  <g class="candle ${sideOf[first.direction]}">`
      ])}/></PieceCode>
      <PieceNote when="The side class changes when the candle changes direction.">A group for one bucket. It draws
        nothing itself. Its side class colors the body and its wall: buy-side, green, when the bucket closed at or
        above its open, and sell-side, orange, when it closed below. The wick wears drawn, as every line in these
        drawings does.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain(['    <g>'])}/></PieceCode>
      <PieceNote when="Never changes.">The bar’s own group. It holds the wall, the wick and the face, in that order,
        so the face is drawn last and sits in front.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '      <rect class="shape side-wall"',
        '        y="-1" width="1" height="1"',
        ...styleAttributeLines(wall)
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>The unit rect, one unit wide and one tall. <code
        className="monospaced">y="-1"</code> puts its top one unit above zero, so its bottom left corner sits at 0,0.
        Its style attribute carries its place and size as four custom properties, values we name ourselves. <code
        className="monospaced">--shape-x</code> and <code className="monospaced">--shape-foot</code> say where its
        bottom left corner goes: how far across, and how far down its foot stands. <code
        className="monospaced">--shape-width</code> and <code className="monospaced">--shape-height</code> say how
        many times wider and taller than one unit it is. The wall sits {barDepth.across} further across
        and {barDepth.down} further down than the face.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '      <line class="wick shape drawn"',
        '        y1="-1" y2="0"',
        ...styleAttributeLines(wick)
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>The wick: a line one unit tall with its foot at 0,0, stood at the
        bucket’s lowest price and stretched to reach the highest.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '      <rect class="shape side-face"',
        '        y="-1" width="1" height="1"',
        ...styleAttributeLines(body)
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>The face: the same rect, at the body’s own place. It is drawn last, so it
        sits in front of the wall and the wick.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '    </g>',
        '  </g>',
        '  …',
        '</svg>'
      ])}/></PieceCode>
      <PieceNote when="A new group arrives with each new bucket.">One group like this for each bucket.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const CssListing: FC = () =>
  <AnnotatedListing heading="CSS · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.shape {',
        '  transform-box: fill-box;',
        '  transform-origin: 0 100%;'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The stretch grows from one corner. <code
        className="monospaced">fill-box</code> makes that the shape’s own corner, and <code
        className="monospaced">0 100%</code> is its bottom left.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  transform:',
        '    translate(var(--shape-x),',
        '              var(--shape-foot))',
        '    scale(var(--shape-width),',
        '          var(--shape-height));'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Stretches the unit rect to its size, then moves its corner to its place. It
        reads the four custom properties each shape carries on its style attribute.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">When the properties change, the browser slides the bar to its new place and
        size over 300 milliseconds.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.side-face { fill: var(--side-face); }',
        '.side-wall { fill: var(--side-wall); }'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The side class on the group sets two colors, and the face and the wall each
        take theirs.</PieceNote>
    </Piece>
  </AnnotatedListing>;

const TheDrawing: FC = () => {
  const {candles, bodies, volumes, highest, lowest} = useBuckets().candles;
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawnCandles.width} across, {handDrawnCandles.height} down, and the volume under it</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest: {highest}</p>
      <ShapedCandles.Provider value={{
        candles,
        bodies,
        volumes,
        drawingWidth: handDrawnCandles.width,
        candlesHeight: handDrawnCandles.height,
        volumeHeight: handDrawnCandles.volumeHeight
      }}>
        <Candlesticks/>
      </ShapedCandles.Provider>
      <p className="caption monospaced">lowest: {lowest}. Under the candles: how much changed hands in each
        bucket.</p>
    </section>
  </figure>;
};

const bucketNumbers = ({open, high, low, close, bought, sold}: MadeUpBucket): string =>
  `${open} ${high} ${low} ${close} ${bought + sold}`;

const measuredHeightAt = accordionParts.addressOf('the-measured-height');

export const DrawnCandles: FC = () => {
  const {candles: {buckets}, allDrawn} = useBuckets();
  return <section className="drawn-by-hand">
    <p className="paragraph">A candle is one mark that carries four numbers for a bucket of time: the price the bucket
      opened at, the price it closed at, and the highest and the lowest it reached. The body runs from open to close,
      green when the bucket closed at or above its open and orange when it closed below. The wick runs from high to
      low.</p>
    <p className="paragraph">Every bar on these charts is the same rect, the SVG element for a rectangle, one unit wide
      and one unit tall. CSS moves it to its place and stretches it to its size with a transform, which moves and
      scales a shape without moving anything around it, and four <DemoLink to={measuredHeightAt}>custom
        properties</DemoLink> carry the numbers. Because the size is a transform, the browser slides a bar to its
      new size when a bucket is added. A second rect, set a little down and to the right, gives the bar its depth.</p>
    <BucketButtons><p className="caption monospaced">open, high, low, close, volume: {buckets
      .map(bucketNumbers).join(' | ')}</p></BucketButtons>
    <TheDrawing/>
    <HtmlListing/>
    <CssListing/>
    <p className="caption ink"><strong className="bold">Script:</strong> a few lines work out every number above from
      the buckets, each time a bucket is added. The listing shows what they wrote for the buckets drawn now, rounded to
      tenths.</p>
    <WorkingCode paths={['src/pages/Demos/Charts/Candles/candle-shapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <Verdict>{`${buckets.length} buckets, ${buckets.length} candles.`
      + (allDrawn ? '' : ' Add a bucket, and every candle slides to its new place and size.')}</Verdict>
    <p className="paragraph">All the heights come from one scale, the lowest price of any bucket at the bottom and the
      highest at the top. A body always gets at least one unit of height, so a bucket that closed where it opened
      still shows.</p>
    <p className="paragraph">The volume under the candles is the same unit rect again, in its own
      drawing {handDrawnCandles.volumeHeight} units tall, scaled by the heaviest bucket.</p>
  </section>;
};
