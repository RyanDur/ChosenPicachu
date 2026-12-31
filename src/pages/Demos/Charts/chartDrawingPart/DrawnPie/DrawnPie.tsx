import {FC} from 'react';
import {CssListing} from './CssListing';
import {HtmlListing} from './HtmlListing';
import {PieFigure} from './PieFigure';
import {WorkingCode} from '../../../tutorial';
import {ResultNote} from '../../../Exhibit';
import {pieShapes, SideWedge} from '../../Pie';
import {useBuckets, BucketButtons, BucketCountsCaption} from '../buckets';
import {scriptNote} from '../listing';
import {printedNumber} from '../drawings';

const sweep = (wedge: SideWedge): string => printedNumber.tenths(pieShapes.degrees(wedge.to - wedge.from));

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
    <BucketButtons><BucketCountsCaption/></BucketButtons>
    <PieFigure/>
    <HtmlListing/>
    <CssListing/>
    <ResultNote label="Script:">{scriptNote}</ResultNote>
    <WorkingCode paths={['src/pages/Demos/Charts/Pie/pieShapes.ts', 'src/pages/Demos/Charts/Pie/PieWedges/PieWedges.tsx']}/>
    <output className="paragraph bold">{`Bought is ${totals.bought} of the ${totals.bought + totals.sold} bitcoin traded, so its wedge is ${
      sweep(bought)} degrees of the turn.`}</output>
    <p className="paragraph">The first rotation runs from a half turn back, which hides the half disc, to zero, which
      shows all of it. The second runs from zero up to a half turn. Nothing here is a path worked out from sine and
      cosine, so the browser can turn each piece to its new angle when a trade changes the split. Only the small push
      that parts the wedges uses them.</p>
    <p className="paragraph">We tried other ways first. A conic gradient, a background that sweeps color around a point,
      paints the split, but as one background, with no wedge of its own for a class to dress or a transform to turn. An
      SVG arc carries a flag that flips when the arc passes half the circle. A flag can’t move gradually, so a split
      that crosses half jumps. A dashed stroke on a circle can move gradually, but only by changing its dash, and the
      site’s motion rule doesn’t let a dash move. A rotation is one angle, and a transition can move it smoothly without
      rebuilding the shape.</p>
    <p className="paragraph">The percentages above and below the drawing are whole numbers. The bought share is
      rounded, and the sold share is whatever is left of 100, so the two always add up to 100.</p>
  </section>;
};
