import {FC} from 'react';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../../tutorial/AnnotatedListing';
import {InkedLines} from '@components/samples/InkedLines';
import {DemoLink} from '@pages/Demos/DemoLink';
import {customPropertiesDefinitionAddress} from '@pages/Demos/Accordions/partPages';
import {pieMeasures, pieShapes, SideWedge} from '../../Pie';
import {useBuckets} from '../buckets';
import {printedNumber} from '../drawings';
import {listingLines, listingNotes} from '../listing';

const {bucketTiming, neverChanges} = listingNotes;

const {size, radius, depth, partingGap, lowering} = pieMeasures;

const pushedOut = (wedge: SideWedge): string => {
  const {dx, dy} = pieShapes.explodedBy(wedge, partingGap);
  return `style="--explode-x: ${printedNumber.tenths(dx)}px; --explode-y: ${printedNumber.tenths(dy)}px;">`;
};

const turnedTo = (wedge: SideWedge): string => printedNumber.tenths(pieShapes.degrees(wedge.from));

export const HtmlListing: FC = () => {
  const [bought, sold] = useBuckets().pie.cut;
  const {opening, closing} = pieShapes.sweepGates(bought);
  const middle = size / 2;
  return <AnnotatedListing heading={listingHeadings.markup}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `<svg class="tilted-pie" aria-hidden="true" viewBox="0 0 ${size} ${size + depth}">`
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The drawing’s own coordinates: a square of {size} for the circle,
        and {depth} more below it for the walls. aria-hidden keeps the shapes from a screen reader, since the words
        above and below the drawing say the same split.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge buy-side" …>',
        `    <g class="side-wall" transform="translate(${middle} ${middle + lowering.wall})">…</g>`,
        '  </g>',
        '  <g class="wedge sell-side" …>…</g>'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The walls come first: the same wedges as below, each moved {depth} lower, so
        every face is drawn over every wall.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge buy-side"',
        `     ${pushedOut(bought)}`
      ])}/></code></pre>
      <PieceNote when={bucketTiming}>One wedge. Its side class sets its colors. Its style attribute carries
        the push that parts it from the other wedge, out from the center along its own middle, as
        two <DemoLink to={customPropertiesDefinitionAddress}>custom properties</DemoLink>.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `    <g class="side-face" transform="translate(${middle} ${middle + lowering.face})">`
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Moves 0,0 to the center of the circle, so every turn inside it turns about the
        center.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `      <g class="spin" style="--turn: ${turnedTo(bought)}deg;">`
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The group the CSS turns, to bring the wedge round to the angle it starts at.
        Bought starts at the top, 0.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `        <svg x="0" y="${-radius}" width="${radius}" height="${2 * radius}"`,
        `             viewBox="0 ${-radius} ${radius} ${2 * radius}">`,
        '          <path class="half"',
        `            d="M 0 0 L 0 ${-radius} A ${radius} ${radius} 0 0 1 0 ${radius} Z"`,
        `            style="--swing: ${printedNumber.tenths(opening)}deg;"/>`,
        '        </svg>'
      ])}/></code></pre>
      <PieceNote when={bucketTiming}>A drawing inside the drawing. It shows only what falls inside its box, so
        it works as a window onto the right half of the circle. Behind it is a half disc: M moves to the center, L
        draws a line to the top, A draws an arc of radius {radius} round to the bottom, and Z closes the
        shape. <code className="monospaced">--swing</code> is how far the half disc has swung into its window: -180
        degrees hides it, and 0 shows all of it.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        `        <svg x="${-radius}" y="${-radius}" width="${radius}" height="${2 * radius}"`,
        `             viewBox="${-radius} ${-radius} ${radius} ${2 * radius}">`,
        `          <path class="half" d="…" style="--swing: ${printedNumber.tenths(closing)}deg;"/>`,
        '        </svg>',
        '      </g>',
        '    </g>',
        '  </g>'
      ])}/></code></pre>
      <PieceNote when={bucketTiming}>A second window, onto the left half of the circle, with the same half
        disc behind it. At 0 the half disc sits outside this window. Past half a turn, it swings in by the
        rest.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge sell-side"',
        `     ${pushedOut(sold)}`,
        '    …',
        `      <g class="spin" style="--turn: ${turnedTo(sold)}deg;">`,
        '    …',
        '  </g>',
        '</svg>'
      ])}/></code></pre>
      <PieceNote when={bucketTiming}>The sold wedge is built the same way. It starts where bought ends, so it
        turns {turnedTo(sold)} degrees.</PieceNote>
    </li>
  </AnnotatedListing>;
};
