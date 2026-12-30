import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {useExhibitStep} from '@pages/Demos/exhibitSteps';
import {DemoLink} from '@pages/Demos/DemoLink';
import {TabLink} from '@pages/Demos/TabLink';
import {Tabs} from '@pages/Demos/tab';
import {dragSortBook} from '../partPages';
import {CarriedLetterNote} from '../CarriedLetterNote';
import {KeyboardNote} from '../KeyboardNote';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider} from '../threeItems/threeItemsStore';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {threeItems} from '../threeItems';
import {ChoiceExplanation} from '../choiceExplanation';
import dropTargetPath from '../SortableList/items/dropTarget.ts?path';
import sortableListPath from '../SortableList/SortableList.tsx?path';

const dropAcceptances = ['refuse', 'accept'] as const;

type DropAcceptance = typeof dropAcceptances[number];

const behaviors: Record<DropAcceptance, ThreeItemsBehavior> = {refuse: 'refuses the drop', accept: 'takes the drop'};

const explanations: Record<DropAcceptance, ChoiceExplanation> = {
  refuse: {
    words: 'refuse the drop',
    verdict: 'Let go, and the drag is called off: the item stays where it was, and no drop event arrives.',
    how: 'We have written no handler, so the browser does what it does by default and refuses. The events under the ' +
      'items show dragover arriving all the same.'
  },
  accept: {
    words: 'accept the drop',
    verdict: 'Drag an item over another and let go: the picture stays down, and a drop event arrives. The order does ' +
      'not change yet.',
    how: 'The default is to refuse, so preventing the default accepts the drop.'
  }
};

const choices: Choice<DropAcceptance>[] =
  dropAcceptances.map(acceptance => ({words: explanations[acceptance].words, value: acceptance}));

const scripts: Record<DropAcceptance, Line[]> = {
  refuse: [lines.plain('// none')],
  accept: lines.marked([
    lines.plain('item.ondragover = (event) => {'),
    lines.plain('  event.preventDefault();'),
    lines.plain('};'),
    lines.plain('item.ondrop = (event) => {'),
    lines.plain('  event.preventDefault();'),
    lines.plain('};')
  ])
};

const useDropAcceptance = () => useExhibitStep('demos-the-items', choices, 'accept');

export const DropAcceptanceExhibit: FC = () => {
  const {step: acceptance, choose} = useDropAcceptance();
  const {verdict, how} = explanations[acceptance];

  return <Exhibit name="The list that takes a drop">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">During a drag the browser keeps telling the page where the pointer is. It does that
        with <TabLink to={Tabs.zIndex}>events</TabLink>, messages it sends when something happens, and <code
        className="monospaced">dragover</code> is the one it sends, again and again, to whatever the pointer is
        over.</p>
      <p className="paragraph">By default a list item, like most elements, refuses a drop. A field that takes text,
        such as a textarea, takes a text drop on its own. To accept one, the <code
        className="monospaced">dragover</code> handler calls <code className="monospaced">preventDefault</code>, the
        method that tells the browser not to do what it would by default.</p>
      <fieldset>
        <legend className="drawn-legend">The items</legend>
        <PillGlider name="the-items" choices={choices} chosen={acceptance} onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehaviorContext.Provider value={behaviors[acceptance]}>
        <ThreeItemsProvider><ThreeItemsFigure/></ThreeItemsProvider>
      </ThreeItemsBehaviorContext.Provider>
      <Snippet label="HTML" lines={threeItems.markup}/>
      <Snippet label="TS" lines={scripts[acceptance]} saysWritten/>
      <WorkingCode paths={[dropTargetPath, sortableListPath]}/>
      <output className="paragraph bold" aria-label="what letting go does">{verdict}</output>
      <output aria-label="how the browser treats the drop" className="paragraph">{how}</output>
      <CarriedLetterNote>In <DemoLink to={dragSortBook.dropReorderPart.address}>part {
        dragSortBook.ordinalOf(dragSortBook.dropReorderPart)}</DemoLink> we write the line that
        does.</CarriedLetterNote>
      {acceptance === 'accept' && <ResultNote label="The drop handler:">it calls preventDefault too. For a dropped
        link or file the browser’s default is to open it as a page. This list accepts whatever is dragged over it, so
        the call matters here: without it, a link or a file let go over an item would open in the tab.</ResultNote>}
      <KeyboardNote/>
    </figure>
    <p className="paragraph">
      <strong className="bold">The list that takes a drop.</strong> Three draggable items that refuse a drop, then
      accept one.
    </p>
  </Exhibit>;
};
