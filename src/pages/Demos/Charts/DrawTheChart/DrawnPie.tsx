import {FC} from 'react';
import {PieFigure} from './PieFigure';
import {AnnotatedListing, InkedLines, Piece, PieceCode, PieceNote, WorkingCode} from '../../Recipe';
import {Verdict} from '../../Exhibit';
import {pieMeasures, pieShapes, SideWedge} from '../Pie';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {BoughtAndSold} from './BoughtAndSold';
import {scriptInTenths} from './script-in-tenths';
import {listingLines} from './listing-lines';
import {listingNotes} from './listing-notes';
import {customPropertiesTaughtAt} from './custom-properties-taught';
import {printed} from './printed';
import {DemoLink} from '@pages/Demos/DemoLink';

const {changesWithTheBucket, neverChanges} = listingNotes;

const {size, radius, depth, partingGap, lowering} = pieMeasures;

const pushedOut = (wedge: SideWedge): string => {
  const {dx, dy} = pieShapes.explodedBy(wedge, partingGap);
  return `style="--explode-x: ${printed.tenths(dx)}px; --explode-y: ${printed.tenths(dy)}px;">`;
};

const turnedTo = (wedge: SideWedge): string => printed.tenths(pieShapes.degrees(wedge.from));

const sweep = (wedge: SideWedge): string => printed.tenths(pieShapes.degrees(wedge.to - wedge.from));

const HtmlListing: FC = () => {
  const [bought, sold] = useBuckets().pie.cut;
  const {opening, closing} = pieShapes.sweepGates(bought);
  const middle = size / 2;
  return <AnnotatedListing heading="HTML · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `<svg class="tilted-pie" aria-hidden="true" viewBox="0 0 ${size} ${size + depth}">`
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>The drawing’s own coordinates: a square of {size} for the circle,
        and {depth} more below it for the walls. aria-hidden keeps the shapes from a screen reader, since the words
        above and below the drawing say the same split.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge buy-side" …>',
        `    <g class="side-wall" transform="translate(${middle} ${middle + lowering.wall})">…</g>`,
        '  </g>',
        '  <g class="wedge sell-side" …>…</g>'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>The walls come first: the same wedges as below, each moved {depth} lower, so
        every face is drawn over every wall.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge buy-side"',
        `     ${pushedOut(bought)}`
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>One wedge. Its side class sets its colors. Its style attribute carries
        the push that parts it from the other wedge, out from the center along its own middle, as
        two <DemoLink to={customPropertiesTaughtAt}>custom properties</DemoLink>.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `    <g class="side-face" transform="translate(${middle} ${middle + lowering.face})">`
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>Moves 0,0 to the center of the circle, so every turn inside it turns about the
        center.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `      <g class="spin" style="--turn: ${turnedTo(bought)}deg;">`
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>The group the CSS turns, to bring the wedge round to the angle it starts at.
        Bought starts at the top, 0.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `        <svg x="0" y="${-radius}" width="${radius}" height="${2 * radius}"`,
        `             viewBox="0 ${-radius} ${radius} ${2 * radius}">`,
        '          <path class="half"',
        `            d="M 0 0 L 0 ${-radius} A ${radius} ${radius} 0 0 1 0 ${radius} Z"`,
        `            style="--swing: ${printed.tenths(opening)}deg;"/>`,
        '        </svg>'
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>A drawing inside the drawing. It shows only what falls inside its box, so
        it works as a window onto the right half of the circle. Behind it is a half disc: M moves to the center, L
        draws a line to the top, A draws an arc of radius {radius} round to the bottom, and Z closes the
        shape. <code className="monospaced">--swing</code> is how far the half disc has swung into its window: -180
        degrees hides it, and 0 shows all of it.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `        <svg x="${-radius}" y="${-radius}" width="${radius}" height="${2 * radius}"`,
        `             viewBox="${-radius} ${-radius} ${radius} ${2 * radius}">`,
        `          <path class="half" d="…" style="--swing: ${printed.tenths(closing)}deg;"/>`,
        '        </svg>',
        '      </g>',
        '    </g>',
        '  </g>'
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>A second window, onto the left half of the circle, with the same half
        disc behind it. At 0 the half disc sits outside this window. Past half a turn, it swings in by the
        rest.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <g class="wedge sell-side"',
        `     ${pushedOut(sold)}`,
        '    …',
        `      <g class="spin" style="--turn: ${turnedTo(sold)}deg;">`,
        '    …',
        '  </g>',
        '</svg>'
      ])}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>The sold wedge is built the same way. It starts where bought ends, so it
        turns {turnedTo(sold)} degrees.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const CssListing: FC = () =>
  <AnnotatedListing heading="CSS · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '@property --explode-x {', '  syntax: \'<length>\';', '  inherits: true;', '  initial-value: 0px;', '}',
        '@property --explode-y {', '  syntax: \'<length>\';', '  inherits: true;', '  initial-value: 0px;', '}',
        '@property --turn {', '  syntax: \'<angle>\';', '  inherits: true;', '  initial-value: 0deg;', '}',
        '@property --swing {', '  syntax: \'<angle>\';', '  inherits: true;', '  initial-value: -180deg;', '}'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}><code className="monospaced">@property</code> is a rule that gives a custom
        property a type and a starting value. Here it gives one to each the markup sets: the turn and the swing are
        angles, and the push out from the center is two lengths. Before the markup sets them, a wedge sits unturned at
        the center.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.tilted-pie {',
        '  transform: scaleY(0.82);',
        '}'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>Squashes the whole drawing to 82% of its height, which tilts the circle away
        from us.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.wedge {',
        '  transform: translate(',
        '    var(--explode-x),',
        '    var(--explode-y));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>Pushes each wedge a little way out from the center. This piece and the two below
        each carry the same transition line: when the split changes, the browser moves each to its new place over 300
        milliseconds.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.spin {',
        '  transform: rotate(var(--turn));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>Turns the wedge about the center of the circle.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.half {',
        '  transform-box: fill-box;',
        '  transform-origin: left center;',
        '  transform: rotate(var(--swing));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>Swings the half disc about the middle of its straight edge. <code
        className="monospaced">fill-box</code> makes the origin the half disc’s own box, and <code
        className="monospaced">left center</code> is the middle of its left edge, which is the center of the
        circle.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.side-face { fill: var(--side-face); }',
        '.side-wall { fill: var(--side-wall); }'
      ])}/></PieceCode>
      <PieceNote when={neverChanges}>The side class on the wedge sets two colors, and the face and the wall each take
        theirs.</PieceNote>
    </Piece>
  </AnnotatedListing>;

export const DrawnPie: FC = () => {
  const {pie} = useBuckets();
  const {cut: [bought], totals} = pie;
  return <section className="exhibit-telling">
    <p className="paragraph">The pie asks nothing about time. It adds up everything bought and everything sold, and
      shows each as its share of one circle.</p>
    <p className="paragraph">A wedge is made from two half discs. Each sits behind a window, a nested svg that shows
      one half of the circle, and a rotation swings it into view. A wedge up to half a turn needs the first half disc
      only. Past half a turn, the second swings in after it. One more rotation turns the whole wedge to where it
      starts.</p>
    <BucketButtons><BoughtAndSold/></BucketButtons>
    <PieFigure/>
    <HtmlListing/>
    <CssListing/>
    <p className="caption ink"><strong className="bold">Script:</strong> {scriptInTenths}</p>
    <WorkingCode paths={['src/pages/Demos/Charts/Pie/pie-shapes.ts', 'src/pages/Demos/Charts/Pie/PieWedges.tsx']}/>
    <Verdict>{`Bought is ${totals.bought} of the ${totals.bought + totals.sold} bitcoin traded, so its wedge is ${
      sweep(bought)} degrees of the turn.`}</Verdict>
    <p className="paragraph">The first rotation runs from a half turn back, which hides the half disc, to zero, which
      shows all of it. The second runs from zero up to a half turn. Nothing here is a path worked out from sine and
      cosine, so the browser can turn each piece to its new angle when a trade changes the split. Only the small push
      that parts the wedges uses them.</p>
    <p className="paragraph">We tried other ways first. A conic gradient, a background that sweeps color around a
      point, paints the split, but a painted background has no parts: nothing to label, nothing for a test to find,
      nothing to give a class. An SVG arc carries a flag that flips when the arc passes half the circle. A flag can’t
      move gradually, so a split that crosses half jumps. A dashed stroke on a circle can move gradually, but only by
      changing its dash, and this site moves things only by transform and opacity. A rotation is one angle, and a
      transition can move it smoothly without rebuilding the shape.</p>
    <p className="paragraph">The percentages above and below the drawing are whole numbers. The bought share is
      rounded, and the sold share is whatever is left of 100, so the two always add up to 100.</p>
  </section>;
};
