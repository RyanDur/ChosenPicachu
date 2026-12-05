import {PartLink} from '@pages/Demos/ZIndexDemo';
import {FC} from 'react';
import {useControls} from '../../../Controls';
import {Codes, Mdn, Says, Snippet, Step, StepHeading, Want, Words, carve, Line, lines} from '../../../Recipe';
import {itemSources} from './itemSources';

const withTheFadeElided = (carved: Line[]): Line[] => carved.some(({text}) => text.includes('fadedWhileHeld'))
  ? carve.elided(
    carve.elided(carved, 'className={classNames(', 'onDragStart=',
      '// … the four shared classes, and the fade a later step builds'),
    'requestAnimationFrame(', '}', '// … the wait for the fade, built in a later step')
  : carved;

export const ArmTheDrag: FC = () => {
  const itemSource = itemSources[useControls().origin];
  return <Step>
    <StepHeading title="Arm the drag from its grip"/>
    <Words>
      <Want>The browser will drag anything marked draggable, but marking the whole card turns every press into a lift
        and stops text selection inside it.</Want>
      <Says><code className="monospaced">draggable</code> is an attribute, a setting written on the element, and the
        grip turns it on. An event is the browser telling the page that something happened, as taught in the z-index
        part <PartLink part="why-the-popover-wins"/>. On pointerdown, the event for
        a mouse button, a pen or a finger pressing down, the list records the pressed item as gripped, and the card
        renders <code className="monospaced">draggable</code> only while it is the gripped one.</Says>
      <Says>Then the browser fires <Mdn path="Web/API/HTMLElement/dragstart_event">dragstart</Mdn>, the event for a drag
        beginning, and its handler sets <code className="monospaced">effectAllowed</code> to move, so this drag moves
        the card and does not copy or link it, but only when the card itself is being dragged: the event’s <code
        className="monospaced">target</code>, the element the drag started from, is the card, the <code
        className="monospaced">currentTarget</code> whose handler is running. A selection dragged out of the card
        starts from its text, fires dragstart too, and lifts nothing.</Says>
      <Says>The li, the list item that is the card, also wears four shared classes, looks that live in the site’s shared
        style sheet and that an element wears by
        name: <code className="monospaced">soft-cornered</code>, <code className="monospaced">field</code>, <code className="monospaced">hairline-outline</code> and <code className="monospaced">handle-raised</code>. They are the
        card’s look, not its drag.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.between(itemSource, 'const grippedHere', 'const grippedHere'), lines.blank,
        ...withTheFadeElided(carve.elided(carve.between(itemSource, '<li', 'draggable={grippedHere}>'),
          'onDragOver={event => {', 'onDragEnd=', '// … the drop, which step 3 builds'))
      ]}/>
    </Codes>
  </Step>;
};
