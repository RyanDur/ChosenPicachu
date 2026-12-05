import {FC} from 'react';
import {useControls} from '../../../Controls';
import {DemoLink} from '@pages/Demos/DemoLink';
import {sources} from './sources';
import {dragSortBook} from '../../drag-sort-book';
import {carve, Codes, Line, lines, Mdn, Says, Snippet, Step, StepHeading, Want, Words} from '../../../Recipe';
import {listSources} from './listSources';
import {itemSources} from './itemSources';

const throughItsDrop = (carved: Line[]): Line[] => {
  const onDropAt = carved.findIndex(({text}) => text.includes('onDrop='));
  const closingAt = carved.findIndex(({text}, at) => onDropAt >= 0 && at > onDropAt && text.includes('}}'));
  if (closingAt < 0) {
    throw new Error('no onDrop block closes in the list');
  }
  return carved.slice(0, closingAt + 1);
};

const {whereItMayLand} = dragSortBook;

export const AcceptTheDrop: FC = () => {
  const {origin, motion} = useControls();
  const listSource = listSources[origin][motion];
  const itemSource = itemSources[origin];
  return <Step>
    <StepHeading title="Accept a drop only from the list’s own items"/>
    <Words>
      <Want>The list takes a drop from one of its own items and refuses everything else dragged over it, such as a
        link or a file.</Want>
      <Says><DemoLink to={whereItMayLand.address}>Part {dragSortBook.ordinalOf(whereItMayLand)}, <cite>{
        whereItMayLand.name}</cite></DemoLink>, shows the one call that accepts a drop: the dragover handler
        calls <Mdn path="Web/API/Event/preventDefault">preventDefault</Mdn>. Here the handler calls it only while one of
        the list’s own items is held. <code className="monospaced">held</code> is the item of this list the reader is
        holding, or nothing, and <code className="monospaced">accepts</code> says yes only when there is one. A link, a
        file or an item from another list leaves <code className="monospaced">held</code> empty, so the browser
        refuses it, as it refuses a drop on a list item by default.</Says>
      <Says>The list cancels <code className="monospaced">dragenter</code> as well
        as <code className="monospaced">dragover</code>. A drop target has to cancel both, or when the list moves an item
        under the pointer, or the reader lets go in the gap between items, the browser can hand the drop to the page
        around it.</Says>
      <Says>The item’s dragover handler also sets <Mdn path="Web/API/DataTransfer/dropEffect">dropEffect</Mdn>, a
        property of dataTransfer. It is optional and only picks the cursor, and its value has to be one of the effects
        effectAllowed permits, which dragstart sets to say what effects a drag allows, here move.</Says>
      <Says>The list’s drop handler calls <code className="monospaced">preventDefault</code> only for a drop the
        list took, one of its own items, so the browser doesn’t also act on the item’s text. A link or a file the list
        refuses never reaches the handler. The browser deals with it as it would anywhere on the page, and for a link or
        a file that usually means opening it in the tab.</Says>
      <Says>When the list takes a drop, the handler also dispatches <code className="monospaced">dropped</code>, so
        the reducer knows the drag landed. A drag that ends any other way dispatches
        only <code className="monospaced">released</code>, and the reducer puts back the order it recorded at the
        lift.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...throughItsDrop(carve.between(listSource, '<ol aria-label="sortable list"', 'className="sortable-list')),
        lines.blank,
        ...carve.unit(sources.dragSort, 'const accepts'), lines.blank,
        ...carve.between(itemSource, 'onDragOver={event => {', '    }}'), lines.blank,
        ...carve.unit(sources.dropTarget, 'const acceptsTheHeld'), lines.blank,
        ...carve.between(sources.dragSort, "case 'dropped':", "case 'released':"), lines.blank,
        ...carve.unit(sources.dragSort, 'const released')
      ]}/>
    </Codes>
  </Step>;
};
