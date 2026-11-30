import {FC} from 'react';
import {AnnotatedListing, InkedLines, Piece, PieceCode, PieceNote, WorkingCode} from '../../Recipe';
import {Verdict} from '../../Exhibit';
import {PressureBars, PressureShape, ShapedPressure} from '../Pressure';
import {barDepth} from '../bar-depth';
import {Place} from '../shapes';
import {handDrawnPressure} from './hand-drawn-pressure';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {MadeUpBucket} from './made-up-buckets';
import {listingLines} from './listing-lines';
import {ShapeCssListing} from './ShapeCssListing';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '@pages/Demos/Accordions/part-pages';

const bucketNumbers = ({bought, sold}: MadeUpBucket): string => `${bought} ${sold}`;

const measuredHeightAt = accordionParts.addressOf('the-measured-height');

const changesWithTheBucket = 'These numbers change when a bucket is added.';

const boughtFace = ({x, width, boughtTop, boughtHeight}: PressureShape): Place =>
  ({x, foot: boughtTop + boughtHeight, width, height: boughtHeight});

const soldFace = ({x, width, soldTop, soldHeight}: PressureShape): Place =>
  ({x, foot: soldTop + soldHeight, width, height: soldHeight});

const HtmlListing: FC = () => {
  const [first] = useBuckets().pressure.bars;
  const {width, height} = handDrawnPressure;
  const middle = height / 2;
  const bought = boughtFace(first);
  const wall = {...bought, x: bought.x + barDepth.across, foot: bought.foot + barDepth.down};
  return <AnnotatedListing heading="HTML · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '<svg class="pressures" aria-hidden="true"',
        `     viewBox="0 0 ${width} ${height}"`,
        '     preserveAspectRatio="none">'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The drawing’s own coordinates: {width} across and {height} down, from 0,0 in
        the top left. <code className="monospaced">preserveAspectRatio="none"</code> stretches them to fill the
        drawing’s box. aria-hidden keeps the shapes from a screen reader, since the list beside the buttons says the
        same numbers in words.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <line class="midline drawn"',
        `        x1="0" y1="${middle}" x2="${width}" y2="${middle}"/>`
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The line both sides start from. {middle} is half of {height}.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain(['  <g class="buy-side">'])}/></PieceCode>
      <PieceNote when="Never changes.">What was bought in the first bucket. The group draws nothing itself. Its side
        class colors the bar and its wall green.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '    <rect class="shape side-wall"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', wall)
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
        '    <rect class="shape side-face"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', bought),
        '  </g>'
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>The face: the same rect, drawn last so it sits in front of the wall. The
        bar stands on the middle line, so its foot is {middle}.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="sell-side">',
        '    <rect class="shape side-wall" …/>',
        '    <rect class="shape side-face"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', soldFace(first)),
        '  </g>',
        '  …',
        '</svg>'
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>What was sold in the same bucket: the same rect, under the other side’s
        class. The bar hangs from the middle line, so its foot is {middle} plus its own height. Two groups like these
        for each bucket.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const TheDrawing: FC = () => {
  const {pressures, bars, peak} = useBuckets().pressure;
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawnPressure.width} across, {handDrawnPressure.height} down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">above the line: bought. The tallest side is {peak} bitcoin.</p>
      <ShapedPressure.Provider value={{
        pressures,
        bars,
        drawingWidth: handDrawnPressure.width,
        drawingHeight: handDrawnPressure.height
      }}>
        <PressureBars/>
      </ShapedPressure.Provider>
      <p className="caption monospaced">below the line: sold.</p>
    </section>
  </figure>;
};

export const DrawnPressure: FC = () => {
  const {buckets, peak} = useBuckets().pressure;
  return <section className="drawn-by-hand">
    <p className="paragraph">Every trade has a side: someone bought, or someone sold. Pressure adds up each side for
      each bucket. What was bought rises above a line across the middle, and what was sold falls below it.</p>
    <p className="paragraph">The bars are rects, the SVG element for a rectangle, each one unit wide and one unit tall.
      CSS moves each bar to its place and stretches it to its size with a transform, which moves and scales a shape
      without moving anything around it, and <DemoLink to={measuredHeightAt}>custom properties</DemoLink> carry the
      numbers. Both sides share one scale: the tallest side of any bucket gets half the height, and every other bar is
      its share of that.</p>
    <BucketButtons><p className="caption monospaced">bought, sold: {buckets
      .map(bucketNumbers).join(' | ')}</p></BucketButtons>
    <TheDrawing/>
    <HtmlListing/>
    <ShapeCssListing/>
    <p className="caption ink"><strong className="bold">Script:</strong> a few lines work out every number above from
      the buckets, each time a bucket is added. The listing shows what they wrote for the buckets drawn now, rounded to
      tenths.</p>
    <WorkingCode paths={['src/pages/Demos/Charts/Pressure/pressure-shapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <Verdict>{`The tallest side is ${peak} bitcoin, and it reaches half the height.`
      + ' Every other bar is its share of that.'}</Verdict>
    <p className="paragraph">A bar is placed by its foot. A bought bar stands on the middle line, so its foot is the
      line. A sold bar hangs from the line, so its foot is the line plus its own height.</p>
  </section>;
};
