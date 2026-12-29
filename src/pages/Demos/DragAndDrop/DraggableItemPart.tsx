import {FC} from 'react';
import {PartBody} from '@pages/Demos/PartBody';
import {PartOpening} from '@pages/Demos/PartOpening';
import {DraggableItemExhibit} from './DraggableItemExhibit';
import {dragSortBook} from './dragSortBook';

export const DraggableItemPart: FC = () =>
  <PartBody>
    <PartOpening>
      <p className="paragraph">{dragSortBook.draggableItemPart.says}</p>
    </PartOpening>
    <DraggableItemExhibit/>
  </PartBody>;
