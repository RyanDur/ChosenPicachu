import {FC, Fragment, useId} from 'react';
import {classNames} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';
import {ClueOverview} from '../Recipe';
import './WhatTheUserAskedFor.css';

const clues: [string, string][] = [
  ['the order is mine', 'The order belongs to the user, not us. Nothing reorders on its own.'],
  ['belongs above something else', 'One dimension. Position against neighbors is the meaning.'],
  ['pick it up and put it there', 'Direct manipulation, by pointer or by key. The platform ships the drag.'],
  ['see it stay where I dropped it', 'The drop ends the move, and the item has to stay visible where it lands.']
];

export const WhatTheUserAskedFor: FC = () => {
  const headingId = useId();
  return <section className="what-the-user-asked-for" aria-labelledby={headingId}>
    <h2 id={headingId} className="caption uppercase">What the user asked for</h2>
    <ClueOverview/>
    <figure className={quotationLook}>
      <blockquote><p className={classNames(quoteLook, 'paragraph')}>These priorities are mine, and the order is mine.
        When something belongs above something else, I want to pick it up and put it there, and see it stay where I
        dropped it.</p></blockquote>
      <figcaption className={attributionLook}>a user</figcaption>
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
