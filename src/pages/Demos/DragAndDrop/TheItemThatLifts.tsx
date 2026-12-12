import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet, WrittenForThePage, useExhibitStep, WorkingCode} from '../Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '../Exhibit';
import '../LittleWindow.css';
import './DragExhibit.css';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from './drag-sort-book';
import hideItemPath from './items/HideItem.tsx?path';

const keyboardPart = dragSortBook.theSameMovesFromTheKeyboard;

const kindsOfItem = ['plain', 'draggable'] as const;

type KindOfItem = typeof kindsOfItem[number];

type Told = {words: string; verdict: string; how: string};

const told: Record<KindOfItem, Told> = {
  plain: {
    words: 'a plain item',
    verdict: 'Press an item and pull: nothing lifts. The pointer selects the letters instead.',
    how: 'A list item is not draggable until we say so. Links and images are draggable from the start, which is why ' +
      'a picture follows the pointer when we pull one.'
  },
  draggable: {
    words: 'draggable',
    verdict: 'Press an item and pull: a picture of it follows the pointer. Let go, and it stays where it was.',
    how: 'When the drag starts, the browser takes a picture of the item, the drag image, and carries it under the ' +
      'pointer. The item itself stays in the list. Nothing on the page accepts a drop yet, so on release the browser ' +
      'calls the drag off, and the item is still where it was.'
  }
};

const choices: Choice<KindOfItem>[] = kindsOfItem.map(value => ({words: told[value].words, value}));

const letters = ['A', 'B', 'C'];

const itemLines: Record<KindOfItem, Line[]> = {
  plain: letters.map(letter => lines.plain(`  <li>${letter}</li>`)),
  draggable: lines.marked(letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)))
};

const markup = (kindOfItem: KindOfItem): Line[] => [lines.plain('<ol>'), ...itemLines[kindOfItem], lines.plain('</ol>')];

const script: Line[] = [lines.plain('// none')];

export const TheItemThatLifts: FC = () => {
  const {step: kindOfItem, choose} = useExhibitStep('demos-each-item', choices, 'draggable');
  const lifts = kindOfItem === 'draggable';
  const {verdict, how} = told[kindOfItem];

  return <Exhibit name="The item that lifts">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">An ordered list holds the items, because their position is their meaning. To let one
        be dragged we need no script. <code className="monospaced">draggable</code> is an attribute, a setting written
        on the element, and it tells the browser that the element may be lifted. A keyboard can’t lift it. The
        browser’s drag answers only a pointer, so the list this course builds adds its own keys, in <DemoLink
        to={keyboardPart.address}>part {dragSortBook.ordinalOf(keyboardPart)}</DemoLink>.</p>
      <p className="caption uppercase" aria-hidden="true">Each item is</p>
      <PillGlider label="Each item is" name="each-item" choices={choices} chosen={kindOfItem} onChosen={choose}/>
      <figure className="little-window card hairline-outline rounded-corners">
        <figcaption className="little-bar caption uppercase field hairline-rule-below">
          The window · press an item and pull</figcaption>
        <section className="little-view">
          <ol className="three-items">
            {letters.map(letter =>
              <li className="little-box plan-blue hairline-outline rounded-corners" key={letter}
                draggable={lifts ? true : undefined}>{letter}</li>)}
          </ol>
        </section>
      </figure>
      <Snippet label="HTML" lines={markup(kindOfItem)}/>
      <Snippet label="TS" lines={script}/>
      <WrittenForThePage/>
      <WorkingCode paths={[hideItemPath]}/>
      <Verdict aria-label="what pressing and pulling does">{verdict}</Verdict>
      <output aria-label="how the browser treats the item" className="paragraph">{how}</output>
      {lifts && <>
        <ResultLine label="What it costs:">every press and pull on an item now starts a lift, so the text in it can
          no longer be selected by dragging across it. We come back to that with a grip.</ResultLine>
        <ResultLine label="What stays the browser’s:">the drag image and the cursor. No property restyles
          them.</ResultLine>
      </>}
    </figure>
    <ExhibitFoot>
      <strong className="bold">The item that lifts.</strong> Three items in a list, with and without the draggable
      attribute.
    </ExhibitFoot>
  </Exhibit>;
};
