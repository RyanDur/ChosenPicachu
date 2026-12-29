import {FC} from 'react';
import {CandlesFigure} from './CandlesFigure';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import {InkedLines} from '@components/samples/InkedLines';
import {ResultNote} from '../../Exhibit';
import {barDepth} from '../barDepth';
import {sideOf} from '../sides';
import {handDrawnCandles} from './handDrawnCandles';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {listingLines} from './listingLines';
import {listingNotes} from './listingNotes';
import {customPropertiesTaughtAt} from '@pages/Demos/Accordions/partPages';
import {ShapeCssListing} from './ShapeCssListing';
import {scriptInTenths} from './scriptInTenths';
import {MadeUpBucket} from './madeUpBuckets';
import {DemoLink} from '@pages/Demos/DemoLink';

const {changesWithTheBucket, neverChanges} = listingNotes;

const HtmlListing: FC = () => {
  const [first] = useBuckets().candles.bodies;
  const {width, height, volumeHeight} = handDrawnCandles;
  const body = {x: first.x, foot: first.bodyTop + first.bodyHeight, width: first.width, height: first.bodyHeight};
  const wick = {x: first.center, foot: first.wickBottom, width: 1, height: first.wickBottom - first.wickTop};
  return <AnnotatedListing heading={listingHeadings.markup}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '<svg class="candlesticks" aria-hidden="true"',
        `     viewBox="0 0 ${width} ${height}"`,
        '     preserveAspectRatio="none">'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The drawing’s own coordinates: {width} across and {height} down, from 0,0 in
        the top left. <code className="monospaced">preserveAspectRatio="none"</code> stretches them to fill the
        drawing’s box. The volume under it is a second drawing, {width} by {volumeHeight}, stretched the same way, so
        each bar sits under its candle. aria-hidden keeps the shapes from a screen reader, since the list beside the
        buttons says the same numbers in words.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `  <g class="candle ${sideOf[first.direction]}">`
      ])}/></code></pre>
      <PieceNote when="The side class changes when the candle changes direction.">A group for one bucket. It draws
        nothing itself. Its side class colors the body and its wall: buy-side, green, when the bucket closed at or
        above its open, and sell-side, orange, when it closed below. The volume drawing below wears volume-side, which
        colors each bar’s face faded leather and its wall drab. The wick wears drawn, as every line in these
        drawings does.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain(['    <g>'])}/></code></pre>
      <PieceNote when={neverChanges}>The bar’s own group. It holds the wall, the wick and the face, in that order,
        so the face is drawn last and sits in front.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '      <rect class="shape side-wall"',
        '        y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('        ', barDepth.walled(body))
      ])}/></code></pre>
      <PieceNote when={changesWithTheBucket}>The unit rect, one unit wide and one tall. <code
        className="monospaced">y="-1"</code> puts its top one unit above zero, so its bottom left corner sits at 0,0.
        Its style attribute carries its place and size as four custom properties, values we name ourselves. <code
        className="monospaced">--shape-x</code> and <code className="monospaced">--shape-foot</code> say where its
        bottom left corner goes: how far across, and how far down its foot stands. <code
        className="monospaced">--shape-width</code> and <code className="monospaced">--shape-height</code> say how
        many times wider and taller than one unit it is. The wall sits {barDepth.across} further across
        and {barDepth.down} further down than the face.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '      <line class="wick shape drawn"',
        '        y1="-1" y2="0"',
        ...listingLines.styleAttribute('        ', wick)
      ])}/></code></pre>
      <PieceNote when={changesWithTheBucket}>The wick: a line one unit tall with its foot at 0,0, stood at the
        bucket’s lowest price and stretched to reach the highest.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '      <rect class="shape side-face"',
        '        y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('        ', body)
      ])}/></code></pre>
      <PieceNote when={changesWithTheBucket}>The face: the same rect, at the body’s own place. It is drawn last, so it
        sits in front of the wall and the wick.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '    </g>',
        '  </g>',
        '  …',
        '</svg>'
      ])}/></code></pre>
      <PieceNote when="A new group arrives with each new bucket.">One group like this for each bucket.</PieceNote>
    </li>
  </AnnotatedListing>;
};

const bucketNumbers = ({open, high, low, close, bought, sold}: MadeUpBucket): string =>
  `${open} ${high} ${low} ${close} ${bought + sold}`;

export const DrawnCandles: FC = () => {
  const {buckets, allDrawn} = useBuckets();
  return <section className="exhibit-telling">
    <p className="paragraph">A candle is one mark that carries four numbers for a bucket of time: the price the bucket
      opened at, the price it closed at, and the highest and the lowest it reached. The body runs from open to close,
      green when the bucket closed at or above its open and orange when it closed below. The wick runs from high to
      low.</p>
    <p className="paragraph">Every bar on these charts is the same rect, the SVG element for a rectangle, one unit wide
      and one unit tall. CSS moves it to its place and stretches it to its size with a transform, which moves and
      scales a shape without moving anything around it, and four <DemoLink to={customPropertiesTaughtAt}>custom
        properties</DemoLink> carry the numbers. Because the size is a transform, the browser slides a bar to its
      new size when a bucket is added. A second rect, set a little down and to the right, gives the bar its depth.</p>
    <BucketButtons><p className="caption monospaced">open, high, low, close, volume: {buckets
      .map(bucketNumbers).join(' | ')}</p></BucketButtons>
    <CandlesFigure/>
    <HtmlListing/>
    <ShapeCssListing/>
    <ResultNote label="Script:">{scriptInTenths}</ResultNote>
    <WorkingCode paths={['src/pages/Demos/Charts/Candles/candleShapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <output className="paragraph bold">{`${buckets.length} buckets, ${buckets.length} candles.`
      + (allDrawn ? '' : ' Add a bucket, and every candle slides to its new place and size.')}</output>
    <p className="paragraph">All the heights come from one scale, the lowest price of any bucket at the bottom and the
      highest at the top. A body always gets at least one unit of height, so a bucket that closed where it opened
      still shows.</p>
    <p className="paragraph">The volume under the candles is the same unit rect again, in its own
      drawing {handDrawnCandles.volumeHeight} units tall, scaled by the heaviest bucket.</p>
  </section>;
};
