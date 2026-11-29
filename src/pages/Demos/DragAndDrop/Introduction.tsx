import {TabLink} from '@pages/Demos/TabLink';
import {FC, PropsWithChildren} from 'react';
import {DemoTopics} from '@pages/Demos';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {WhatTheUserAskedFor} from './WhatTheUserAskedFor';

export const DragSortIntroduction: FC<PropsWithChildren> = ({children}) => <>
  <header className="tab-introduction">
    <p className="paragraph">This tab is about what the browser does when we drag. Press a picture on a page with a
      mouse and pull. On most pages the browser draws a faded picture of it, carries that under the pointer, and calls
      the drag off if nothing takes it.</p>
    <p className="paragraph">The browser’s drag and drop API also tells the page what the pointer is over, and carries
      data from the lift to the drop. A sortable list is a good place to meet these features. It is a list we reorder by
      picking an item up and putting it down somewhere else.</p>
    <p className="paragraph">We build that list here on the browser’s own drag. Each part takes one feature of the API,
      shows what it does by itself, and then uses it. By the end the list sorts by pointer and by keyboard, and we have
      one more place to look when a design asks for something like it.</p>
    <WhatTheUserAskedFor/>
    <p className="paragraph">This tab assumes the details element, a class, a dial and a custom property from
      the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink>. It also assumes React and its state, events,
      reducers, contexts and dispatch from the <TabLink to={DemoTopics.zIndex}>z-index tab</TabLink>. The rest is new
      here.</p>
    <p className="paragraph">The browser has shipped its own drag and drop for twenty years, and most of us have reached
      for a library anyway, because the native drag looked wrong, dropped in the wrong place, or could not be done with
      a keyboard.</p>
    <p className="paragraph">I use the browser’s own drag, and write script only for what the platform does not yet do:
      making room as you hover, or holding still until the drop; showing the item where it came from, or hiding it;
      sliding the neighbors, or not.</p>
    <p className="paragraph">Each of those is a dial. A dial is a control that sets how a build behaves, as the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> says. The dials sit in their own panel, and the
      exhibit changes to match them.</p>
    <p className="paragraph">You also choose each of those three behaviors and say what it costs.</p>
  </header>
  <Exhibit name="Three items to put in order">
    {children}
    <ExhibitFoot>
      <strong className="bold">Three items.</strong> Drag one by its grip, or focus the grip and use the left and
      right arrows.
    </ExhibitFoot>
  </Exhibit>
</>;
