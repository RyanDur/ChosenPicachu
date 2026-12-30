import {FC, useId} from 'react';
import {lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {SortableList} from '../SortableList';
import {MoveReport} from '../SortableList/items/MoveReport';
import gripPath from '../SortableList/items/SortableItem/Grip.tsx?path';
import moveReportPath from '../SortableList/items/MoveReport/MoveReport.tsx?path';
import useMoveReportPath from '../SortableList/items/MoveReport/useMoveReport.ts?path';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';

const markup = [
  lines.plain('<ol>'),
  lines.plain('  <li>'),
  ...lines.marked([
    lines.plain('    <button tabindex="0" aria-label="grip for A">'),
    lines.plain('      ≡'),
    lines.plain('    </button>')
  ]),
  lines.plain('    A'),
  lines.plain('  </li>'),
  lines.plain('  …'),
  lines.plain('</ol>'),
  ...lines.marked([lines.plain('<output></output>')])
];

const script = lines.marked([
  lines.plain('grip.onkeydown = (event) => {'),
  lines.plain('  const steps = {'),
  lines.plain('    ArrowLeft: -1,'),
  lines.plain('    ArrowRight: 1'),
  lines.plain('  };'),
  lines.plain('  const step = steps[event.key];'),
  lines.plain('  if (step) {'),
  lines.plain('    event.preventDefault();'),
  lines.plain('    moveBy(item.id, step);'),
  lines.plain('  }'),
  lines.plain('};')
]);

const theCodeBehind = [gripPath, moveReportPath, useMoveReportPath];

export const KeyboardReorderExhibit: FC = () => {
  const heard = useId();

  return <Exhibit name="The grip that takes the keys">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">A drag needs a pointer. A person on a keyboard or a screen reader needs another way to
        move an item.</p>
      <p className="paragraph">Each item gets a grip, a small handle at its top. A grip that is a button is announced
        by a screen reader and pressed by the keys, with no code of ours. Safari's plain Tab passes over buttons, so the
        grip asks for its tab stop. The one thing we write is what an arrow key does while the grip has focus.</p>
      <figure className="little-window outlined-card">
        <figcaption className="little-bar captioned-bar">
          The window · tab to a grip, then press ← or →</figcaption>
        <section className="little-view figures-sized-to-their-items">
          <SortableList list={new Set(['A', 'B', 'C'])}>
            <p className="events-sent paragraph"><label className="caption uppercase" htmlFor={heard}>What a screen
              reader hears</label> <MoveReport className="monospaced" id={heard}>nothing yet</MoveReport></p>
          </SortableList>
        </section>
      </figure>
      <Snippet label="HTML" lines={markup}/>
      <Snippet label="TS" lines={script} saysWritten/>
      <WorkingCode paths={theCodeBehind}/>
      <output className="paragraph bold" aria-label="what the keys do">Tab to a grip and press the left or right arrow:
        the item moves one place, and focus goes with it.</output>
      <output aria-label="how a key moves an item" className="paragraph">The keydown handler turns an arrow into a step
        of one place, the same move a crossing makes. An item at either end stays where it is.</output>
      <ResultNote label="What a screen reader hears:">the line under the items is an output element. Our script writes
        each move into it, and a screen reader reads it out.</ResultNote>
      <ResultNote label="The grip and the pointer:">an item is draggable only while the pointer holds its grip, so the
        text in the item can be selected again.</ResultNote>
    </figure>
    <p className="paragraph">
      <strong className="bold">The grip that takes the keys.</strong> A grip the pointer can hold and the keys can
      reach.
    </p>
  </Exhibit>;
};
