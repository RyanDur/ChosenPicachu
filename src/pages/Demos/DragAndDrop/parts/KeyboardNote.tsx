import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../dragSortBook';

export const KeyboardNote: FC = () =>
  <ResultNote label="From the keyboard:">nothing yet. Drag and drop has no keyboard events. <DemoLink
    to={dragSortBook.keyboardReorderPart.address}>Part 7 gives the keyboard the same moves.</DemoLink>
  </ResultNote>;
