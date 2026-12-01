import {DemoLink} from '@pages/Demos/DemoLink';
import {FC} from 'react';
import {tableTutorials} from '@pages/Demos/Tables';
import {Codes, Says, Snippet, Step, StepHeading, Want, Words, lines} from '../../../Recipe';

export const RoadEnd: FC = () =>
  <Step>
    <StepHeading title="What drag and drop cannot give you"/>
    <Words>
      <Want>You cannot change how the browser draws its drag image, its cursor or its cancel.</Want>
      <Says>The drag image is a picture taken once at dragstart, so it cannot be animated, and on macOS it cannot be
        made opaque. The cursor is the browser’s. The cancel is the browser’s animation; on macOS it is the system’s,
        and nothing in the page can shorten it. When those pixels matter, build the drag from
        pointer events instead, which is what the <DemoLink to={tableTutorials.addressOf('column')}>Tables demo</DemoLink> does.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        lines.aside('// no API exists for these pixels; when they matter,'),
        lines.aside('// build the drag from pointer events')
      ]}/>
    </Codes>
  </Step>;
