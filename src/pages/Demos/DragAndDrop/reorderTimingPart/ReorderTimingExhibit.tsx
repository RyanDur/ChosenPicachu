import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultLine} from '@pages/Demos/Exhibit';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider, useThreeItems} from '../threeItems/threeItemsState';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../partPages';
import {threeItems} from '../threeItems';
import {ChoiceExplanation} from '../choiceExplanation';
import {payloadReadout} from './payloadReadout';
import {ReorderTiming} from './reorderTimingSetting';
import {reorderScripts} from './reorderScripts';
import {reorderTimingChoices} from './reorderTimingChoices';
import {useReorderTiming} from './useReorderTiming';
import {KeyboardNote} from '../KeyboardNote';

const behaviors: Record<ReorderTiming, ThreeItemsBehavior> = {
  drop: 'moves on the drop, reading during the drag',
  hover: 'makes room as we hover'
};

const explanations: Record<ReorderTiming, Pick<ChoiceExplanation, 'verdict' | 'how'>> = {
  drop: {
    verdict: 'Drag an item across its neighbors: the list holds its shape, and takes the new order on the drop.',
    how: 'The order waits for the drop. The drop names the item it landed on, and the order changes once.'
  },
  hover: {
    verdict: 'Drag an item across a neighbor: the two trade places once the pointer is a quarter of the way in, and ' +
      'the order is settled before we let go.',
    how: 'The orange lines mark a quarter in from each edge of an item’s box. A trade at the first touch would flip the ' +
      'order back and forth at the boundary, so a crossing counts only once the pointer is past the first line it ' +
      'meets. Carrying the item back is only more crossings. If we cancel the drag, with Escape or by letting go ' +
      'outside the list, the list goes back to the order it started in.'
  }
};

const dropPart = 'the-order-changes';

const rowRule: Line[] = [lines.plain('.row { display: flex; gap: 8px; }')];

const DragPayloadLine: FC = () => {
  const {items} = useThreeItems();
  return <ResultLine label="The payload during the drag:">{payloadReadout.told(items)}</ResultLine>;
};

export const ReorderTimingExhibit: FC = () => {
  const {step: timing, choose} = useReorderTiming();
  const {verdict, how} = explanations[timing];

  return <Exhibit name="The list that makes room">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">So far the list waits for the drop. A list can also make room while the item is still
        in the air, so we see the new order before we let go.</p>
      <p className="paragraph">Two things make that possible. Each <code className="monospaced">dragover</code> event
        names the element under the pointer and gives the pointer’s position, <code
        className="monospaced">clientX</code>. And <code className="monospaced">getBoundingClientRect()</code> gives
        that element’s box: where it sits and how big it is. With those we can tell when the pointer has gone far
        enough into a neighbor for the two to trade places.</p>
      <p className="paragraph">One thing we can’t read during the drag. In Chromium and Safari, <code
        className="monospaced">dragover</code> can’t read the name we wrote at <code
        className="monospaced">dragstart</code>, for the reason <DemoLink
        to={`${dragSortBook.addressOf(dropPart)}?demos-the-drop=moves`}
        heading="when-we-can-read-it">part {dragSortBook.ordinalOf(dropPart)}</DemoLink> gives. So we keep the lifted
        item’s name in our own script as well.</p>
      <fieldset>
        <legend className="drawn-legend">The list makes room</legend>
        <PillGlider name="makes-room" choices={reorderTimingChoices} chosen={timing} onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehaviorContext.Provider value={behaviors[timing]}><ThreeItemsProvider>
        <ThreeItemsFigure/>
        <Snippet label="HTML" lines={threeItems.markupOpenedBy('<ol class="row">')}/>
        <Snippet label="CSS" lines={rowRule}/>
        <Snippet label="TS" lines={reorderScripts[timing]} saysWritten/>
        <WorkingCode
          paths={['src/pages/Demos/DragAndDrop/dragSort/crossing.ts', 'src/pages/Demos/DragAndDrop/dragSort/dragSort.ts']}/>
        <output className="paragraph bold" aria-label="what the list does as we drag">{verdict}</output>
        <output aria-label="how the list makes room" className="paragraph">{how}</output>
        {timing === 'hover' && <p className="paragraph">Making room as we hover has one more cost. When the list moves
          an item under a pointer that’s holding still, the browser sends <code
          className="monospaced">dragenter</code> to the item that arrived there. A drop target has to cancel <code
          className="monospaced">dragenter</code> as well as <code className="monospaced">dragover</code>, or the
          browser can hand the drop to the page around it, so the list cancels both.</p>}
        <DragPayloadLine/>
        <KeyboardNote/>
      </ThreeItemsProvider></ThreeItemsBehaviorContext.Provider>
    </figure>
    <p className="paragraph">
      <strong className="bold">The list that makes room.</strong> One list that takes its new order on the drop, or as
      the pointer crosses each neighbor.
    </p>
  </Exhibit>;
};
