import {FC} from 'react';
import {PressureFigure} from './PressureFigure';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import {InkedLines} from '@components/samples/InkedLines';
import {ResultNote} from '../../Exhibit';
import {pressureShapes} from '../Pressure';
import {barDepth} from '../barDepth';
import {handDrawnPressure} from './handDrawnPressure';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {BucketCountsCaption} from './BucketCountsCaption';
import {listingLines} from './listingLines';
import {listingNotes} from './listingNotes';
import {customPropertiesTaughtAt} from '@pages/Demos/Accordions/partPages';
import {ShapeCssListing} from './ShapeCssListing';
import {scriptInTenths} from './scriptInTenths';
import {DemoLink} from '@pages/Demos/DemoLink';

const {changesWithTheBucket, neverChanges} = listingNotes;

const HtmlListing: FC = () => {
  const [first] = useBuckets().pressure.bars;
  const {width, height} = handDrawnPressure;
  const middle = height / 2;
  const bought = pressureShapes.boughtPlace(first);
  return <AnnotatedListing heading={listingHeadings.markup}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '<svg class="pressures" aria-hidden="true"',
        `     viewBox="0 0 ${width} ${height}"`,
        '     preserveAspectRatio="none">'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The drawing’s own coordinates: {width} across and {height} down, from 0,0 in
        the top left. <code className="monospaced">preserveAspectRatio="none"</code> stretches them to fill the
        drawing’s box. aria-hidden keeps the shapes from a screen reader, since the list beside the buttons says the
        same numbers in words.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '  <line class="midline drawn"',
        `        x1="0" y1="${middle}" x2="${width}" y2="${middle}"/>`
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The line both sides start from. {middle} is half of {height}.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain(['  <g class="buy-side">'])}/></code></pre>
      <PieceNote when={neverChanges}>What was bought in the first bucket. The group draws nothing itself. Its side
        class colors the bar and its wall green.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '    <rect class="shape side-wall"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', barDepth.walled(bought))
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
        '    <rect class="shape side-face"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', bought),
        '  </g>'
      ])}/></code></pre>
      <PieceNote when={changesWithTheBucket}>The face: the same rect, drawn last so it sits in front of the wall. The
        bar stands on the middle line, so its foot is {middle}.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="sell-side">',
        '    <rect class="shape side-wall" …/>',
        '    <rect class="shape side-face"',
        '      y="-1" width="1" height="1"',
        ...listingLines.styleAttribute('      ', pressureShapes.soldPlace(first)),
        '  </g>',
        '  …',
        '</svg>'
      ])}/></code></pre>
      <PieceNote when={changesWithTheBucket}>What was sold in the same bucket: the same rect, under the other side’s
        class. The bar hangs from the middle line, so its foot is {middle} plus its own height. Two groups like these
        for each bucket.</PieceNote>
    </li>
  </AnnotatedListing>;
};

export const DrawnPressure: FC = () => {
  const {pressure} = useBuckets();
  const {peak} = pressure;
  return <section className="exhibit-telling">
    <p className="paragraph">Every trade has a side: someone bought, or someone sold. Pressure adds up each side for
      each bucket. What was bought rises above a line across the middle, and what was sold falls below it.</p>
    <p className="paragraph">The bars are rects, the SVG element for a rectangle, each one unit wide and one unit tall.
      CSS moves each bar to its place and stretches it to its size with a transform, which moves and scales a shape
      without moving anything around it, and <DemoLink to={customPropertiesTaughtAt}>custom properties</DemoLink> carry
      the numbers. Both sides share one scale: the tallest side of any bucket gets half the height, and every other bar
      is its share of that.</p>
    <BucketButtons><BucketCountsCaption/></BucketButtons>
    <PressureFigure/>
    <HtmlListing/>
    <ShapeCssListing/>
    <ResultNote label="Script:">{scriptInTenths}</ResultNote>
    <WorkingCode paths={['src/pages/Demos/Charts/Pressure/pressureShapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <output className="paragraph bold">{`The tallest side is ${peak} bitcoin, and it reaches half the height.`}</output>
    <p className="paragraph">A bar is placed by its foot. A bought bar stands on the middle line, so its foot is the
      line. A sold bar hangs from the line, so its foot is the line plus its own height.</p>
  </section>;
};
