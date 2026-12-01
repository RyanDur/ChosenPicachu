import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeTaughtAt} from '@pages/Demos/Charts';
import {FC} from 'react';
import {Codes, Mdn, Reveal, Says, Snippet, Step, StepHeading, Want, Words, carve, lines} from '../../../Recipe';
import {DeadZoneFigure} from '../DeadZoneFigure';
import {Term} from '../Term';
import {sources} from './sources';

export const DeadZone: FC = () =>
  <Step id="step-dead-zone">
    <StepHeading title="Find the neighbor under the pointer, with a dead zone"/>
    <Words>
      <Want>A drift along a boundary must not flip the order back and forth under the pointer.</Want>
      <Says>Where the pointer is, in table terms, should be arithmetic on the <Term word="survey">survey</Term>,
        not <Mdn path="Web/API/Document/elementFromPoint">elementFromPoint</Mdn> under a moving
        pointer. And a plain boundary fails: switch a narrow column past a wide one at first touch,
        and the wide one lands back under the resting pointer, ready to switch straight back. The
        cure is hysteresis: a crossing has to earn some dead ground before it counts.</Says>
    </Words>
    <Reveal>
      <Says>This step is JavaScript alone. To find the column under the pointer, the code adds the columns’ widths from
        the left until the total passes the pointer’s x. sizeOf reads a width from the survey, and a column the survey
        hasn’t measured counts as no width.</Says>
      <Says>That column gives way only once the pointer is past a dead zone on the side it came in by. The dead zone is
        a quarter of that column’s width, or half the difference between it and the carried column when that is more,
        which is the case when a narrow column passes a much wider one.</Says>
      <Says>After a switch the pointer is over the carried column itself, which does nothing. Going back means crossing
        the neighbor’s dead zone again.</Says>
      <Says>The decision is in struckPast, one function that doesn’t know which axis it is on.</Says>
      <Says>struckPast answers with a Maybe, which the Charts tab explains in the second step of its <DemoLink
        to={maybeTaughtAt}>Price line part</DemoLink>. It holds the column that counts as under the pointer, or nothing
        while the pointer is still in a dead zone or past the table’s far edge.</Says>
      <DeadZoneFigure/>
      <Codes>
        <Snippet label="TS" lines={[
          ...carve.unit(sources.survey, 'const sizeOf = '), lines.blank,
          ...carve.unit(sources.survey, 'const deadZone = '), lines.blank,
          ...carve.unit(sources.survey, 'const struckPast = '), lines.blank,
          ...carve.unit(sources.survey, 'const columnUnder')
        ]}/>
      </Codes>
    </Reveal>
  </Step>;
