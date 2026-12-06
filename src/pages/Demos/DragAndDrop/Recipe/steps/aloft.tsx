import {PartTermLink} from '@pages/Demos/ZIndexDemo';
import {FC} from 'react';
import {Origin, useControls} from '../../../Controls';
import {Codes, Mdn, Says, Snippet, Step, StepHeading, Want, Words, lines, carve} from '../../../Recipe';
import {sources} from './sources';

const theFadeFlag: Record<Origin, string> = {
  hide: '// … and a flag for the fade, which a later step adds',
  keep: '// … and a flag only the hide list’s fade reads'
};

export const HoldTheAloft: FC = () =>
  <Step id="step-held-in-state">
    <StepHeading title="Keep which item is held in state, not in the drag’s payload"/>
    <Words>
      <Want><Mdn path="Web/API/DataTransfer">dataTransfer</Mdn> is the object a drag event carries its data in,
        the payload. It exists to carry data between windows, and mid-drag the specification locks it: a handler
        for <Mdn path="Web/API/HTMLElement/dragover_event">dragover</Mdn>, the event the browser fires again and again
        on whatever the pointer is over, may not read what dragstart wrote. So the payload cannot steer the sort.</Want>
      <Says>Your first try writes the item into the payload at dragstart and reads it back in dragover, and in Chromium
        and Safari the read comes back empty. That is not a bug: the specification seals the payload during the drag, so
        a window the pointer passes over cannot read data that was never dropped on it. Firefox lets the page’s own
        handlers read it, but the sort has to work in every browser, so it keeps the held item in state.</Says>
      <Says>Keep it in state instead. <PartTermLink part="why-the-popover-wins">State</PartTermLink> is the data a
        render draws from. React keeps the list’s state and hands every change to
        a <PartTermLink part="lets-build-this-feature">reducer</PartTermLink>, a function that takes the state and an
        action and returns the next state. An action is an object that names what happened, such
        as <code className="monospaced">lifted</code>.
        A <PartTermLink part="lets-build-this-feature">context</PartTermLink> hands the state to every part of the list
        without passing it through each one.</Says>
      <Says>To <PartTermLink part="lets-build-this-feature">dispatch</PartTermLink> is to send the reducer an action.
        The lift dispatches <code className="monospaced">lifted</code> with the item’s name, and the reducer records the
        item as <code className="monospaced">held</code>. The lift also records the order the list had when it
        started, so a drag that ends without a drop can put it back. The release clears the held item and the recorded
        order, and every handler in between reads the same value the render does. The payload is still there for the
        case where another window needs the data.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.elided(carve.unit(sources.dragSort, 'const lifted'), 'pictureTaken: false', 'orderToPutBack',
          theFadeFlag[useControls().origin]), lines.blank,
        ...carve.between(sources.dragSort, 'lifted: ({item}): DragSort', 'lifted: ({item}): DragSort'),
        lines.aside('// the item dispatches its lift; the reducer records which one is held')
      ]}/>
    </Codes>
  </Step>;
