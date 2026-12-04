import {FC} from 'react';
import {PartItself} from '@pages/Demos/PartItself';
import {PartOpening} from '@pages/Demos/PartOpening';
import {TheItemThatLifts} from './TheItemThatLifts';
import {dragSortBook} from './drag-sort-book';

export const ListItemThatDrags: FC = () =>
  <PartItself>
    <PartOpening>
      <p className="paragraph">{dragSortBook.listItemThatDrags.says}</p>
    </PartOpening>
    <TheItemThatLifts/>
  </PartItself>;
