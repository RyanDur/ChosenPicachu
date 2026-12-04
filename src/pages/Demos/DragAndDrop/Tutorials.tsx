import {FC, useId} from 'react';
import {Design, DialNote, Exercise, Station} from '../Recipe';
import {ListStorySplit} from './ListStorySplit';
import {NativeRecipe} from './NativeRecipe';
import '../Tutorials.css';

const Sketch: FC = () =>
  <ol className="design-sketch" aria-hidden="true">
    {['first', 'second', 'third', 'fourth'].map(item =>
      <li className="design-item card hairline-edged rounded-corners" key={item}>
        <span className="muted-ink">≡</span>
        <span className="design-line field rounded-corners"/>
      </li>)}
  </ol>;

const unanswered = [
  'Whether the list should make room as you hover, or hold still until the drop.',
  'What the hand may grab: the whole card, or a handle.',
  'What happens when a drop misses the list.',
  'Whether the order should survive a reload.'
];

export const ListTutorials: FC = () => {
  const titled = `tutorials${useId()}`;
  return <section aria-labelledby={titled} className="tutorials">
    <h2 id={titled} className="title">let’s build this feature</h2>
    <ol className="spine" aria-label="the stations">
      <Station at={1}>
        <Design answers="The design answers shape: how a card reads, where the hand grabs, how dense the stack. The exhibit lays the list across the page, so the grip’s arrows are left and right."
          unanswered={unanswered}>
          <Sketch/>
        </Design>
      </Station>
      <Station at={2}>
        <ListStorySplit/>
        <Exercise>
          If you want the exercise, stop here and build the story yourself first. What you see above
          is my interpretation of that; the cards below break the interpretation into features.
          Open one to see how I built it, or to compare it with yours. The links go to MDN, Mozilla’s web reference, if
          you want more.
        </Exercise>
      </Station>
      <Station at={3}>
        <h3 className="phase-title title">Add features, in the order they were asked for</h3>
        <DialNote reads="list"/>
        <NativeRecipe/>
      </Station>
    </ol>
  </section>;
};
