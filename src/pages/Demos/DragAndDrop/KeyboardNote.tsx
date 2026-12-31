import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from './partPages';

export const KeyboardNote: FC = () =>
  <ResultNote label="From the keyboard:">nothing yet. Drag and drop has no keyboard events. <DemoLink
    to={dragSortBook.addressOf('the-same-moves-from-the-keyboard')}>Part 7 gives the keyboard the same moves.</DemoLink>
  </ResultNote>;
