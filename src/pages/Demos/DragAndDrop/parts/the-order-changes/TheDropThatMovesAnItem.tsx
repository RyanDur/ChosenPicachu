import {FC, useState} from 'react';
import {not} from '@ryandur/sand';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet, useExhibitStep, WorkingCode} from '@pages/Demos/Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '@pages/Demos/Exhibit';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {eventsSent} from '../events-sent';
import '@pages/Demos/LittleWindow.css';
import '../../DragExhibit.css';

const theDrop = ['ignored', 'moves'] as const;

type TheDrop = typeof theDrop[number];

type Told = {words: string; verdict: string; how: string};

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

const choices: Choice<TheDrop>[] = theDrop.map(value => ({words: told[value].words, value}));

const letters = ['A', 'B', 'C'];

const markup: Line[] = [
  lines.plain('<ol>'),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

const accepting: Line[] = [
  lines.plain('item.ondragover = (event) => {'),
  lines.plain('  event.preventDefault();'),
  lines.plain('};')
];

const scripts: Record<TheDrop, Line[]> = {
  ignored: [
    ...accepting,
    lines.plain('item.ondrop = (event) => {'),
    lines.plain('  event.preventDefault();'),
    lines.plain('};')
  ],
  moves: [
    ...lines.marked([
      lines.plain('item.ondragstart = (event) => {'),
      lines.plain('  const data = event.dataTransfer;'),
      lines.plain('  data.setData(\'text/plain\', item.id);'),
      lines.plain('};')
    ]),
    ...accepting,
    ...lines.marked([lines.plain('item.ondrop = (event) => {')]),
    lines.plain('  event.preventDefault();'),
    ...lines.marked([
      lines.plain('  const data = event.dataTransfer;'),
      lines.plain('  const lifted = data.getData(\'text/plain\');'),
      lines.plain('  move(lifted, item.id);'),
      lines.plain('};')
    ])
  ]
};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const useTheDrop = () => useExhibitStep('demos-the-drop', choices, 'moves');

const TheWindow: FC = () => {
  const moves = useTheDrop().step === 'moves';
  const [order, setOrder] = useState<readonly string[]>(letters);
  const [sent, send] = useState(eventsSent.none);

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · drag one item onto another</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) send(eventsSent.left);
      }}>
        {order.map(letter =>
          <li className="little-box plan-blue hairline-outline rounded-corners" key={letter} draggable
            onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', letter);
              send(eventsSent.startedOn(letter));
            }}
            onDragOver={event => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              send(current => eventsSent.overOn(current, letter));
            }}
            onDrop={event => {
              event.preventDefault();
              const lifted = event.dataTransfer.getData('text/plain');
              if (moves && order.includes(lifted)) setOrder(moved(order, lifted, letter));
              send(current => eventsSent.droppedOn(current, letter));
            }}
            onDragEnd={() => send(eventsSent.ended)}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};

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
      <PillGlider label="The drop" name="the-drop" choices={choices} chosen={drop} onChosen={choose}/>
      <TheWindow key={drop}/>
      <Snippet label="HTML" lines={markup}/>
      <Snippet label="TS" lines={scripts[drop]}/>
      <WorkingCode paths={['src/pages/Demos/DragAndDrop/items/KeepItem.tsx']}/>
      <Verdict aria-label="what the drop does">{verdict}</Verdict>
      <output aria-label="how the list treats the drop" className="paragraph">{how}</output>
      {drop === 'moves' && <ResultLine label="When we can read it:">the browser lets a handler read the payload, the
        data a drag carries, only at the drop. While the item is in the air the payload is sealed, so a page the
        pointer passes over cannot read data that was never dropped on it. The site’s own list keeps which item is
        held in state instead, for the reason <TabLink to={DemoTopics.dragAndDrop} heading="step-held-in-state">step 2</TabLink> gives.</ResultLine>}
      <ResultLine label="From the keyboard:">nothing yet. Drag and drop has no keyboard events.</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The drop that moves an item.</strong> A drop that is ignored, then a drop that moves
      the lifted item.
    </ExhibitFoot>
  </Exhibit>;
};
