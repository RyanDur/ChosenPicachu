import {FC, Fragment, useId} from 'react';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import './UserRequest.css';

const clues: [string, string][] = [
  ['the order is mine', 'The order belongs to the user, not us. Nothing reorders on its own.'],
  ['belongs above something else', 'One dimension. Position against neighbors is the meaning.'],
  ['pick it up and put it there', 'Direct manipulation, by pointer or by key. The platform ships the drag.'],
  ['see it stay where I dropped it', 'The drop ends the move, and the item has to stay visible where it lands.']
];

export const UserRequest: FC = () => {
  const headingId = useId();
  return <section className="user-request" aria-labelledby={headingId}>
    <h2 id={headingId} className="caption uppercase">What the user asked for</h2>
    <p className="paragraph pretty-wrapped muted-ink">
      Before any code, and before any story, someone needs something. Listen for what they say and name each clue, a
      line of it and what it commits the build to, as taught in the z-index
      part <PartLink part="lets-build-this-feature"/>. The clues point at the element to build it with.
    </p>
    <figure className="quotation">
      <blockquote><p className="quote paragraph">These priorities are mine, and the order is mine.
        When something belongs above something else, I want to pick it up and put it there, and see it stay where I
        dropped it.</p></blockquote>
      <figcaption className="attribution caption">a user</figcaption>
    </figure>
    <dl className="quoted-terms paragraph">
      {clues.map(([clue, tells]) => <Fragment key={clue}>
        <dt className="quoted-term italic">“{clue}”</dt>
        <dd>{tells}</dd>
      </Fragment>)}
    </dl>
    <p className="paragraph">Items whose position is the meaning are a list, and an ordered list is the element built
      for it: entries a reader and a screen reader both walk, in exactly the order the markup says.</p>
  </section>;
};
