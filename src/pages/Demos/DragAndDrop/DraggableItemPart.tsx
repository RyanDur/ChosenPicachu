import {FC} from 'react';
import {PartItself} from '@pages/Demos/PartItself';
import {PartOpening} from '@pages/Demos/PartOpening';
import {DraggableItemExhibit} from './DraggableItemExhibit';
import {dragSortBook} from './dragSortBook';

export const DraggableItemPart: FC = () =>
  <PartItself>
    <PartOpening>
      <p className="paragraph">{dragSortBook.draggableItemPart.says}</p>
    </PartOpening>
    <DraggableItemExhibit/>
  </PartItself>;
