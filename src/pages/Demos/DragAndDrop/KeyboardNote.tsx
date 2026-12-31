import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {DemoLink} from '@pages/Demos/DemoLink';
import {dragSortBook} from './partPages';

const keyboardPart = 'the-same-moves-from-the-keyboard';

export const KeyboardNote: FC = () =>
  <ResultNote label="From the keyboard:">nothing yet. Drag and drop has no keyboard events. <DemoLink
    to={dragSortBook.addressOf(keyboardPart)}>Part {dragSortBook.ordinalOf(keyboardPart)} gives the keyboard the same
    moves.</DemoLink>
  </ResultNote>;
