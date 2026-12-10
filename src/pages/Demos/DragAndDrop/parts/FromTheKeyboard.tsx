import {FC} from 'react';
import {ResultLine} from '@pages/Demos/Exhibit';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from '../drag-sort-book';

export const FromTheKeyboard: FC = () =>
  <ResultLine label="From the keyboard:">nothing yet. Drag and drop has no keyboard events. <DemoLink
    to={dragSortBook.theSameMovesFromTheKeyboard.address}>Part 7 gives the keyboard the same moves.</DemoLink>
  </ResultLine>;
