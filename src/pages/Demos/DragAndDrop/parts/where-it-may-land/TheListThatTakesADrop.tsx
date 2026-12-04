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

const theItems = ['refuse', 'accept'] as const;

type TheItems = typeof theItems[number];

type Told = {words: string; verdict: string; how: string};

const told: Record<TheItems, Told> = {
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

const choices: Choice<TheItems>[] = theItems.map(value => ({words: told[value].words, value}));

const letters = ['A', 'B', 'C'];

const markup: Line[] = [
  lines.plain('<ol>'),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

const scripts: Record<TheItems, Line[]> = {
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

const useTheItems = () => useExhibitStep('demos-the-items', choices, 'accept');

const TheWindow: FC = () => {
  const accepts = useTheItems().step === 'accept';
  const [sent, send] = useState(eventsSent.none);

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · drag one item onto another</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) send(eventsSent.left);
      }}>
        {letters.map(letter =>
          <li className="little-box plan-blue hairline-outline rounded-corners" key={letter} draggable
            onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', letter);
              send(eventsSent.startedOn(letter));
            }}
            onDragOver={event => {
              if (accepts) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }
              send(current => eventsSent.overOn(current, letter));
            }}
            onDrop={event => {
              event.preventDefault();
              send(current => eventsSent.droppedOn(current, letter));
            }}
            onDragEnd={() => send(eventsSent.ended)}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};

export const TheListThatTakesADrop: FC = () => {
  const {step: items, choose} = useTheItems();
  const {verdict, how} = told[items];

  return <Exhibit name="The list that takes a drop">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">During a drag the browser keeps telling the page where the pointer is. It does that
        with <TabLink to={DemoTopics.zIndex}>events</TabLink>, messages it sends when something happens, and <code
        className="monospaced">dragover</code> is the one it sends, again and again, to whatever the pointer is
        over.</p>
      <p className="paragraph">By default a list item, like most elements, refuses a drop. A field that takes text,
        such as a textarea, takes a text drop on its own. To accept one, the <code
        className="monospaced">dragover</code> handler calls <code className="monospaced">preventDefault</code>, the
        method that tells the browser not to do what it would by default.</p>
      <p className="caption uppercase" aria-hidden="true">The items</p>
      <PillGlider label="The items" name="the-items" choices={choices} chosen={items} onChosen={choose}/>
      <TheWindow key={items}/>
      <Snippet label="HTML" lines={markup}/>
      <Snippet label="TS" lines={scripts[items]}/>
      <WorkingCode paths={['src/pages/Demos/DragAndDrop/items/KeepItem.tsx']}/>
      <Verdict aria-label="what letting go does">{verdict}</Verdict>
      <output aria-label="how the browser treats the drop" className="paragraph">{how}</output>
      {items === 'accept' && <ResultLine label="The drop handler:">it calls preventDefault too. For a dropped link or
        file the browser’s default is to open it as a page. This list accepts whatever is dragged over it, so the call
        matters here: without it, a link or a file let go over an item would open in the tab.</ResultLine>}
    </figure>
    <ExhibitFoot>
      <strong className="bold">The list that takes a drop.</strong> Three draggable items that refuse a drop, then
      accept one.
    </ExhibitFoot>
  </Exhibit>;
};
