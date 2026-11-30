import {FC} from 'react';
import {WorkingCode} from '../../Recipe';
import {Verdict} from '../../Exhibit';
import {PressureBars, ShapedPressure} from '../Pressure';
import {handDrawnPressure} from './hand-drawn-pressure';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {MadeUpBucket} from './made-up-buckets';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '@pages/Demos/Accordions/part-pages';

const bucketNumbers = ({bought, sold}: MadeUpBucket): string => `${bought} ${sold}`;

const measuredHeightAt = accordionParts.addressOf('the-measured-height');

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
    <WorkingCode paths={['src/pages/Demos/Charts/Pressure/pressure-shapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <Verdict>{`The tallest side is ${peak} bitcoin, and it reaches half the height.`
      + ' Every other bar is its share of that.'}</Verdict>
    <p className="paragraph">A bar is placed by its foot. A bought bar stands on the middle line, so its foot is the
      line. A sold bar hangs from the line, so its foot is the line plus its own height.</p>
  </section>;
};
