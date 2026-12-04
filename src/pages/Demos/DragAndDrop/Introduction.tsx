import {FC} from 'react';
import {WhatTheUserAskedFor} from './WhatTheUserAskedFor';

export const DragSortIntroduction: FC = () =>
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
  </header>;
