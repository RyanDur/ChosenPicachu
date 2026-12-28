import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet, useExhibitStep, WorkingCode} from '@pages/Demos/Recipe';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../../drag-sort-book';
import {ThreeItemsWindow} from '../ThreeItemsWindow';
import {ThreeItemsContext} from '../ThreeItemsContext';
import {ThreeItemsBehavior} from '../ThreeItemsBehavior';
import {threeItems} from '../three-items';
import {Told} from '../told';
import {FromTheKeyboard} from '../FromTheKeyboard';
import dragSortPath from '../../drag-sort.ts?path';

const theDrop = ['ignored', 'moves'] as const;

type TheDrop = typeof theDrop[number];

const behaviors: Record<TheDrop, ThreeItemsBehavior> = {ignored: 'takes the drop', moves: 'moves on the drop'};

const told: Record<TheDrop, Told> = {
  ignored: {
    words: 'is ignored',
    verdict: 'Drop an item on another: the drop arrives, and the list stays as it was.',
    how: 'The items accept the drop, and nothing reads it yet. Our script has not said what a drop means for this list.'
  },
  moves: {
    words: 'moves the item',
    verdict: 'Drop an item on another: it takes that place, and the items between shift along.',
    how: 'dragstart writes the lifted item’s name into dataTransfer. drop reads the name back, and move puts that ' +
      'item where the drop landed.'
  }
};

const choices: Choice<TheDrop>[] = theDrop.map(drop => ({words: told[drop].words, value: drop}));

const theOrder: Line[] = [
  lines.plain('const list = document.querySelector(\'ol\');'),
  lines.plain('let order = [\'A\', \'B\', \'C\'];'),
  lines.blank
];

const theMove: Line[] = lines.marked([
  lines.plain('const move = (lifted, onto) => {'),
  lines.plain('  if (!order.includes(lifted)) return;'),
  lines.plain('  const rest = order.filter(name => name !== lifted);'),
  lines.plain('  order = [...rest.slice(0, order.indexOf(onto)), lifted, ...rest.slice(order.indexOf(onto))];'),
  lines.plain('  draw();'),
  lines.plain('};')
]);

const drawingAnItem: Line[] = [
  lines.plain('const draw = () => list.replaceChildren(...order.map(name => {'),
  lines.plain('  const item = document.createElement(\'li\');'),
  lines.plain('  item.draggable = true;'),
  lines.plain('  item.textContent = name;')
];

const theLift: Line[] = lines.marked([
  lines.plain('  item.ondragstart = (event) => {'),
  lines.plain('    event.dataTransfer.setData(\'text/plain\', item.textContent);'),
  lines.plain('  };')
]);

const theLanding: Line[] = [
  lines.plain('  item.ondragover = (event) => {'),
  lines.plain('    event.preventDefault();'),
  lines.plain('  };'),
  lines.plain('  item.ondrop = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const theRead: Line[] = lines.marked([
  lines.plain('    const lifted = event.dataTransfer.getData(\'text/plain\');'),
  lines.plain('    move(lifted, item.textContent);')
]);

const theDrawing: Line[] = [
  lines.plain('  };'),
  lines.plain('  return item;'),
  lines.plain('}));'),
  lines.blank,
  lines.plain('draw();')
];

const scripts: Record<TheDrop, Line[]> = {
  ignored: [...theOrder, ...drawingAnItem, ...theLanding, ...theDrawing],
  moves: [...theOrder, ...theMove, lines.blank, ...drawingAnItem, ...theLift, ...theLanding, ...theRead, ...theDrawing]
};

const useTheDrop = () => useExhibitStep('demos-the-drop', choices, 'moves');

export const TheDropThatMovesAnItem: FC = () => {
  const {step: drop, choose} = useTheDrop();
  const {verdict, how} = told[drop];

  return <Exhibit name="The drop that moves an item">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">A drag <TabLink to={DemoTopics.zIndex}>event</TabLink>, a message the browser sends
        when something happens, carries its data in <code className="monospaced">dataTransfer</code>, the object the
        browser hands to every drag handler. We write the lifted item’s name into it when the drag starts, and read
        the name back when the item lands.</p>
      <p className="paragraph">The order is an array in our script, and the list is drawn from it. Moving a name in
        the array redraws the list in the new order.</p>
      <p className="caption uppercase" aria-hidden="true">The drop</p>
      <fieldset>
        <legend className="off-screen">The drop</legend>
        <PillGlider name="the-drop" choices={choices} chosen={drop} onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehavior.Provider value={behaviors[drop]}>
        <ThreeItemsContext><ThreeItemsWindow/></ThreeItemsContext>
      </ThreeItemsBehavior.Provider>
      <Snippet label="HTML" lines={threeItems.markup}/>
      <Snippet label="TS" lines={scripts[drop]} saysWritten/>
      <WorkingCode paths={[dragSortPath]}/>
      <output className="paragraph bold" aria-label="what the drop does">{verdict}</output>
      <output aria-label="how the list treats the drop" className="paragraph">{how}</output>
      {drop === 'moves' && <ResultNote id="when-we-can-read-it" label="When we can read it:">the specification seals
        the payload, the data a drag carries, from the moment the drag starts until the drop. The events in
        between, <code className="monospaced">dragenter</code> when the pointer comes onto an element, <code
        className="monospaced">dragover</code> while it is over one, and <code
        className="monospaced">dragleave</code> when it goes off, can see what kinds of data it holds but not the
        data, so a page the pointer passes over cannot read data that was never dropped on it. Chromium and Safari
        keep that seal; Firefox lets the page’s own handlers read it. The site’s own list keeps which item is held
        in state instead, since a hover can’t count on reading the payload. <DemoLink
        to={dragSortBook.makingRoom.address}>Part {dragSortBook.ordinalOf(dragSortBook.makingRoom)}</DemoLink> shows
        what <code className="monospaced">dragover</code> reads in your browser.</ResultNote>}
      <FromTheKeyboard/>
    </figure>
    <p className="paragraph">
      <strong className="bold">The drop that moves an item.</strong> A drop that is ignored, then a drop that moves
      the lifted item.
    </p>
  </Exhibit>;
};
