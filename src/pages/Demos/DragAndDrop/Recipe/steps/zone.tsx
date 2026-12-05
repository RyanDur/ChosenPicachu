import {FC} from 'react';
import {Codes, Says, Snippet, Step, StepHeading, Want, Words, carve} from '../../../Recipe';
import {Term} from '../Term';
import {sources} from './sources';
import {CrossingFigure} from '../CrossingFigure';

export const InnerHalf: FC = () =>
  <Step>
    <StepHeading title="A swap counts once the pointer is a quarter of the way into a neighbor"/>
    <Words>
      <Want>Swap at the first touch of a neighbor and the order flickers: at the boundary, every pixel of movement flips
        it back and forth.</Want>
      <Says>Nothing has to be measured ahead of time. The browser fires dragover on whatever the pointer is over, so the
        event’s own target is the neighbor, and the neighbor’s bounding box, the rectangle the browser reports for an
        element’s place and size, is the space to cross. A <Term word="crossing">crossing</Term> counts only once the
        pointer is past the neighbor’s outer quarter. So the check gets three numbers in
        a <code className="monospaced">PointerInBox</code>, the pointer’s x as <code
        className="monospaced">pointerX</code> and the neighbor’s <code className="monospaced">left</code> edge
        and <code className="monospaced">width</code>, and whether the neighbor comes first. The next step takes the
        pointer’s x from the event, the left edge and width from <code
        className="monospaced">event.currentTarget.getBoundingClientRect()</code>, and the last from the order.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.unit(sources.crossing, 'const pastAQuarter')
      ]}/>
      <CrossingFigure/>
    </Codes>
  </Step>;
