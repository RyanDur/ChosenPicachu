import {FC} from 'react';
import {PartBody, PartOpening} from '@pages/Demos/part';
import {DraggableItemExhibit} from './DraggableItemExhibit';
import {dragSortBook} from './dragSortBook';

export const DraggableItemPart: FC = () =>
  <PartBody>
    <PartOpening>
      <p className="paragraph">{dragSortBook.draggableItemPart.says}</p>
    </PartOpening>
    <DraggableItemExhibit/>
  </PartBody>;
