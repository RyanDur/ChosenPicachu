import {FC} from 'react';
import {sources} from './sources';
import {carve, Codes, Line, lines, Mdn, Sample, Says, Snippet, Step, StepHeading, Want, Words} from '../../../Recipe';

const throughItsDrop = (carved: Line[]): Line[] => {
  const onDropAt = carved.findIndex(({text}) => text.includes('onDrop='));
  const closingAt = carved.findIndex(({text}, at) => onDropAt >= 0 && at > onDropAt && text.includes('}}'));
  if (closingAt < 0) {
    throw new Error('no onDrop block closes in the list');
  }
  return carved.slice(0, closingAt + 1);
};

export const AcceptTheDrop: FC<{listSource: Sample; itemSource: Sample}> = ({listSource, itemSource}) =>
  <Step>
    <StepHeading title="Accept the drop, or the platform calls it off"/>
    <Words>
      <Want>By default nothing accepts a drop: release over the list and the browser calls the drag off, and the card
        stays where it was, and you cannot stop it.</Want>
      <Says>A bare list looks finished. Then you release over it, the card stays where it was, and your drop handler
        never ran.</Says>
      <Says>One call accepts the <Mdn path="Web/API/HTMLElement/drop_event">drop</Mdn>: the dragover handler
        calls <Mdn path="Web/API/Event/preventDefault">preventDefault</Mdn>, the method that tells the browser not to do
        what it would by default. It calls it only while one of the list’s own items is held, so a drag from elsewhere
        on the page is still refused: <code className="monospaced">held</code> is the item of this list the reader is
        holding, or nothing. <code className="monospaced">accepts</code> says yes only when there is one, and only
        then does the handler call <code className="monospaced">preventDefault</code>. The default is to refuse the drop, so
        preventing it accepts the drop, and nothing else stops the cancel.</Says>
      <Says>The item’s dragover handler also sets <Mdn path="Web/API/DataTransfer/dropEffect">dropEffect</Mdn>, a
        property of dataTransfer. It is optional and only picks the cursor, and its value has to be one of the effects
        effectAllowed permits, which dragstart sets to say what effects a drag allows, here move.</Says>
      <Says>The drop handler, for the event of a release over a target, calls preventDefault too. The browser’s default
        for a dropped link, file or address is to open it as a page; this list drags none of those, so the call changes
        nothing today and keeps the list safe the day a payload is added.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...throughItsDrop(carve.between(listSource, '<ol aria-label="sortable list"', 'className="sortable-list')),
        lines.blank,
        ...carve.unit(sources.dragSort, 'const accepts'), lines.blank,
        ...carve.between(itemSource, 'onDragOver={event => {', '    }}')
      ]}/>
    </Codes>
  </Step>;
