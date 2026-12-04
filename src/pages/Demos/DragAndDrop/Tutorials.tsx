import {FC, useId} from 'react';
import {Design, StorySplit} from '../Recipe';
import {DialNote, Exercise, Station} from '../Recipe';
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
        <StorySplit can="The user can keep the list in the order they mean"
          soThat="so that what belongs above sits above"
          howItSplits="I cut it into two thin stories, the same reorder each time. One moves the order by pointer, on the platform’s own drag and drop. The other moves the order directly, from the keyboard. Both are cards in the last station, and each opens into its build."
          smallerStories={[
            ['The user can arrange the list by hand', 3],
            ['The user can arrange the list from the keyboard', 3]
          ]}/>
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
