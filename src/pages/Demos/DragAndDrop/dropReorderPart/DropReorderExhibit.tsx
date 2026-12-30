import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {useExhibitStep} from '@pages/Demos/exhibitSteps';
import {TabLink} from '@pages/Demos/TabLink';
import {Tabs} from '@pages/Demos/tab';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../partPages';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider} from '../threeItems/threeItemsState';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {threeItems} from '../threeItems';
import {ChoiceExplanation} from '../choiceExplanation';
import {CarriedLetterNote} from '../CarriedLetterNote';
import {KeyboardNote} from '../KeyboardNote';
import dragSortPath from '../dragSort/dragSort.ts?path';

const dropOutcomes = ['ignored', 'moves'] as const;

type DropOutcome = typeof dropOutcomes[number];

const behaviors: Record<DropOutcome, ThreeItemsBehavior> = {ignored: 'takes the drop', moves: 'moves on the drop'};

const explanations: Record<DropOutcome, ChoiceExplanation> = {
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

const choices: Choice<DropOutcome>[] =
  dropOutcomes.map(outcome => ({words: explanations[outcome].words, value: outcome}));

const orderLines: Line[] = [
  lines.plain('const list = document.querySelector(\'ol\');'),
  lines.plain('let order = [\'A\', \'B\', \'C\'];'),
  lines.blank
];

const moveLines: Line[] = lines.marked([
  lines.plain('const move = (lifted, onto) => {'),
  lines.plain('  if (!order.includes(lifted)) return;'),
  lines.plain('  const rest = order.filter(name => name !== lifted);'),
  lines.plain('  order = [...rest.slice(0, order.indexOf(onto)), lifted, ...rest.slice(order.indexOf(onto))];'),
  lines.plain('  draw();'),
  lines.plain('};')
]);

const drawOpeningLines: Line[] = [
  lines.plain('const draw = () => list.replaceChildren(...order.map(name => {'),
  lines.plain('  const item = document.createElement(\'li\');'),
  lines.plain('  item.draggable = true;'),
  lines.plain('  item.textContent = name;')
];

const liftLines: Line[] = lines.marked([
  lines.plain('  item.ondragstart = (event) => {'),
  lines.plain('    event.dataTransfer.setData(\'text/plain\', item.textContent);'),
  lines.plain('  };')
]);

const hoverLines: Line[] = [
  lines.plain('  item.ondragover = (event) => {'),
  lines.plain('    event.preventDefault();'),
  lines.plain('  };')
];

const dropOpeningLines: Line[] = [
  lines.plain('  item.ondrop = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const nameReadLines: Line[] = lines.marked([
  lines.plain('    const lifted = event.dataTransfer.getData(\'text/plain\');'),
  lines.plain('    move(lifted, item.textContent);')
]);

const dropClosingLines: Line[] = [lines.plain('  };')];

const drawClosingLines: Line[] = [
  lines.plain('  return item;'),
  lines.plain('}));')
];

const firstDrawLines: Line[] = [
  lines.blank,
  lines.plain('draw();')
];

const scripts: Record<DropOutcome, Line[]> = {
  ignored: [
    ...orderLines, ...drawOpeningLines, ...hoverLines, ...dropOpeningLines, ...dropClosingLines, ...drawClosingLines,
    ...firstDrawLines
  ],
  moves: [
    ...orderLines, ...moveLines, lines.blank, ...drawOpeningLines, ...liftLines, ...hoverLines, ...dropOpeningLines,
    ...nameReadLines, ...dropClosingLines, ...drawClosingLines, ...firstDrawLines
  ]
};

const useDropOutcome = () => useExhibitStep('demos-the-drop', choices, 'moves');

export const DropReorderExhibit: FC = () => {
  const {step: outcome, choose} = useDropOutcome();
  const {verdict, how} = explanations[outcome];

  return <Exhibit name="The drop that moves an item">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">A drag <TabLink to={Tabs.zIndex}>event</TabLink>, a message the browser sends
        when something happens, carries its data in <code className="monospaced">dataTransfer</code>, the object the
        browser hands to every drag handler. We write the lifted item’s name into it when the drag starts, and read
        the name back when the item lands.</p>
      <p className="paragraph">The order is an array in our script, and the list is drawn from it. Moving a name in
        the array redraws the list in the new order.</p>
      <fieldset>
        <legend className="drawn-legend">The drop</legend>
        <PillGlider name="the-drop" choices={choices} chosen={outcome} onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehaviorContext.Provider value={behaviors[outcome]}>
        <ThreeItemsProvider><ThreeItemsFigure/></ThreeItemsProvider>
      </ThreeItemsBehaviorContext.Provider>
      <Snippet label="HTML" lines={threeItems.markup}/>
      <Snippet label="TS" lines={scripts[outcome]} saysWritten/>
      <WorkingCode paths={[dragSortPath]}/>
      <output className="paragraph bold" aria-label="what the drop does">{verdict}</output>
      <output aria-label="how the list treats the drop" className="paragraph">{how}</output>
      {outcome === 'ignored' &&
        <CarriedLetterNote>Choose “moves the item” to see the line that does.</CarriedLetterNote>}
      {outcome === 'moves' && <ResultNote label="On an iPhone:">the line with <code
        className="monospaced">setData</code> also keeps the drag going. Without it, Safari would drop the item as soon
        as it is lifted.</ResultNote>}
      {outcome === 'moves' && <ResultNote id="when-we-can-read-it" label="When we can read it:">the specification seals
        the payload, the data a drag carries, from the moment the drag starts until the drop. The events in
        between, <code className="monospaced">dragenter</code> when the pointer comes onto an element, <code
        className="monospaced">dragover</code> while it is over one, and <code
        className="monospaced">dragleave</code> when it goes off, can see what kinds of data it holds but not the
        data, so a page the pointer passes over cannot read data that was never dropped on it. Chromium and Safari
        keep that seal; Firefox lets the page’s own handlers read it. The site’s own list keeps which item is held
        in state instead, since a hover can’t count on reading the payload. <DemoLink
        to={dragSortBook.reorderTimingPart.address}>Part {
          dragSortBook.ordinalOf(dragSortBook.reorderTimingPart)}</DemoLink> shows
        what <code className="monospaced">dragover</code> reads in your browser.</ResultNote>}
      <KeyboardNote/>
    </figure>
    <p className="paragraph">
      <strong className="bold">The drop that moves an item.</strong> A drop that is ignored, then a drop that moves
      the lifted item.
    </p>
  </Exhibit>;
};
