import {FC} from 'react';
import {carve, Codes, lines, Reveal, Sample, Says, Snippet, Step, StepHeading, Want, Words} from '../../../Recipe';
import {useControls} from '../../../Controls';
import {Term} from '../Term';
import {sources} from './sources';
import {dials} from '../../../ReaderSettings';
import {dragSortBook} from '@pages/Demos/DragAndDrop';
import {DemoLink} from '@pages/Demos/DemoLink';

const keyboardPart = dragSortBook.theSameMovesFromTheKeyboard.address;

export const CarryVertical: FC<{rowSource: Sample; buildSource: Sample}> = ({rowSource, buildSource}) => {
  const {world} = useControls();
  return <Step>
    <StepHeading title="Turn the carry vertical"/>
    <Words>
      <Want>A lookback is a row: the same carry on a second axis, and the pointer needs a real thing to hold.</Want>
      <Says>The second axis should come from substitutions, not new machinery: a real
        button for the pointer, row heights joining the <Term word="survey">survey</Term>, and the under-the-pointer
        question asked downward.</Says>
    </Words>
    <Reveal>
      <Says>Rows reuse the machinery the columns built, with three substitutions. The grip is a
        real button, like the <DemoLink to={keyboardPart}>drag sort tab</DemoLink>’s grip, so the pointer
        has a target and the keyboard will later get one for free. The survey learns row heights at lift, measured
        once like everything else. And rowUnder reports which seat sits under the pointer, columnUnder turned
        vertical. Both start from laidFrom, which lays the seats end to end from a first edge, so each seat knows
        where it starts and ends. For the rows, rowsTop finds that first edge: it takes stackedLength, the rows’
        heights added up, from the table’s bottom. One more word:
        the <Term word="seats">seats</Term> are the seating chart, the rows’ order; a row keeps its key as the seats
        shuffle. The moved row takes its new seat as soon as the pointer is far enough into the next row, and slides
        into it when the reader lets go.</Says>
      {dials.world(world, {
        react: () => <Says>The grip does the traveling as well as the lifting, and that is Safari’s doing.
          The grip takes the pointer at the lift; if the header cell retakes it on the first
          move, WebKit lets the grip’s capture go at once, with no button down, and the drag
          reads that loss as the drop. Chrome lets go lazily, on the next move, so it never
          shows there. The element that lifts is the element that travels, and the loss never
          fires.</Says>,
        vanilla: () => <Says>The grip does the traveling as well as the lifting: the move, the drop and the capture
          loss are wired
          on the grip itself, never on the cell around it. Safari requires it: when another element takes the pointer,
          WebKit drops the grip’s capture at once, with no button down, and the drag reads that loss as the
          drop.</Says>
      })}
      {world === 'vanilla' && <Says>In the vanilla build the grip is the button the page writes,
        flagged <code className="monospaced">data-row-grip</code>. When boot
        calls <code className="monospaced">dragSortable</code> it attaches the lift, the carry and the arrow keys to
        that button.</Says>}
      <Codes>
        {dials.world(world, {
          react: () => <Snippet label="HTML" lines={[
            ...carve.between(sources.grip, '<button', '</button>'),
            lines.aside('{/* focusable by birth; the tabindex is for Safari, whose plain Tab skips buttons */}')
          ]}/>,
          vanilla: () => <Snippet label="HTML" lines={[
            ...carve.between(sources.frameHtml, '<button type="button" tabindex="0" data-row-grip', '</button>this minute'),
            lines.aside('<!-- focusable by birth; the tabindex is for Safari, whose plain Tab skips buttons -->')
          ]}/>
        })}
        {dials.world(world, {
          react: () => <Snippet label="TS" lines={[
            ...carve.unit(sources.survey, 'const laidFrom = <'), lines.blank,
            ...carve.unit(sources.survey, 'const stackedLength = <'), lines.blank,
            ...carve.unit(sources.survey, 'const rowsTop'), lines.blank,
            ...carve.unit(sources.survey, 'const rowUnder'), lines.blank,
            ...carve.unit(rowSource, 'const beside = '), lines.blank,
            ...carve.between(rowSource, 'onPointerDown={lifting.row(', '{...travel.whileHeld(drag, moved, release)}'),
            lines.aside('{/* the grip lifts and the grip travels; retake the pointer anywhere else and Safari drops it */}')
          ]}/>,
          vanilla: () => <Snippet label="TS" lines={[
            ...carve.unit(sources.survey, 'const laidFrom = <'), lines.blank,
            ...carve.unit(sources.survey, 'const stackedLength = <'), lines.blank,
            ...carve.unit(sources.survey, 'const rowsTop'), lines.blank,
            ...carve.unit(sources.survey, 'const rowUnder'), lines.blank,
            ...carve.unit(buildSource, 'const rowBeside = '), lines.blank,
            ...carve.elided(carve.unit(sources.frameGrip, 'const gripping = '), "grip.addEventListener('keydown'", '};',
              '// the arrow keys: the next step'), lines.blank,
            ...carve.unit(sources.frameGrip, 'export const rowGrip = '), lines.blank,
            ...carve.unit(sources.frameParts, 'export const wireParts = '),
            lines.aside('// the grip lifts and the grip travels; retake the pointer anywhere else and Safari drops it')
          ]}/>
        })}
      </Codes>
    </Reveal>
  </Step>;
};
