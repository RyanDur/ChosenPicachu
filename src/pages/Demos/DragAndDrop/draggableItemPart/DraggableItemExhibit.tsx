import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '../../tutorial';
import {Exhibit, ResultNote} from '../../Exhibit';
import {useExhibitStep} from '../../exhibitSteps';
import '../../LittleWindow.css';
import '../DragExhibit.css';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../partPages';
import {ChoiceExplanation} from '../choiceExplanation';
import sortableItemPath from '../SortableList/items/SortableItem/SortableItem.tsx?path';
import dragSortPath from '../dragSort/dragSort.ts?path';

const itemKinds = ['plain', 'draggable'] as const;

type ItemKind = typeof itemKinds[number];

const explanations: Record<ItemKind, ChoiceExplanation> = {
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

const choices: Choice<ItemKind>[] = itemKinds.map(value => ({words: explanations[value].words, value}));

const letters = ['A', 'B', 'C'];

const itemLines: Record<ItemKind, Line[]> = {
  plain: letters.map(letter => lines.plain(`  <li>${letter}</li>`)),
  draggable: lines.marked(letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)))
};

const markup = (itemKind: ItemKind): Line[] => [lines.plain('<ol>'), ...itemLines[itemKind], lines.plain('</ol>')];

const script: Line[] = [lines.plain('// none')];

export const DraggableItemExhibit: FC = () => {
  const {step: itemKind, choose} = useExhibitStep('demos-each-item', choices, 'draggable');
  const lifts = itemKind === 'draggable';
  const {verdict, how} = explanations[itemKind];

  return <Exhibit name="The item that lifts">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">An ordered list holds the items, because their position is their meaning. To let one
        be dragged with a mouse we need no script. <code className="monospaced">draggable</code> is an attribute, a
        setting written on the element, and it tells the browser that the element may be lifted. A keyboard can’t lift
        it. The browser’s drag answers only a pointer, so the list this course builds adds its own keys, in <DemoLink
        to={dragSortBook.addressOf('the-same-moves-from-the-keyboard')}>part {
          dragSortBook.ordinalOf('the-same-moves-from-the-keyboard')}</DemoLink>.</p>
      <fieldset>
        <legend className="drawn-legend">Each item is</legend>
        <PillGlider name="each-item" choices={choices} chosen={itemKind} onChosen={choose}/>
      </fieldset>
      <figure className="little-window outlined-card">
        <figcaption className="little-bar captioned-bar">
          The window · press an item and pull</figcaption>
        <section className="little-view filled-by-its-items">
          <ol className="three-items">
            {letters.map(letter =>
              <li className="item-tile claim plan-blue hairline-outline rounded-corners" key={letter}
                draggable={lifts ? true : undefined}>{letter}</li>)}
          </ol>
        </section>
      </figure>
      <Snippet label="HTML" lines={markup(itemKind)}/>
      <Snippet label="TS" lines={script} saysWritten/>
      <WorkingCode paths={[sortableItemPath, dragSortPath]}/>
      <output className="paragraph bold" aria-label="what pressing and pulling does">{verdict}</output>
      <output aria-label="how the browser treats the item" className="paragraph">{how}</output>
      {lifts && <>
        <ResultNote label="What it costs:">every press and pull on an item now starts a lift, so the text in it can
          no longer be selected by dragging across it. We come back to that with a grip.</ResultNote>
        <ResultNote label="What stays the browser’s:">the drag image and the cursor. No property restyles
          them.</ResultNote>
        <ResultNote label="On an iPhone:">Safari drops the item as soon as it is lifted, unless a script has given the
          drag something to carry. In <DemoLink to={dragSortBook.addressOf('the-order-changes')}>part {
          dragSortBook.ordinalOf('the-order-changes')}</DemoLink> we write the line that does.</ResultNote>
      </>}
    </figure>
    <p className="paragraph">
      <strong className="bold">The item that lifts.</strong> Three items in a list, with and without the draggable
      attribute.
    </p>
  </Exhibit>;
};
