import {FC} from 'react';
import {DragSortIntroduction} from './Introduction';
import {DraggableItemPart} from './DraggableItemPart';
import {dragSortBook} from './dragSortBook';
import {draggableItemHeadingId} from './draggableItemHeading';
import {ThePart} from '../thePart';
import {PartSection} from '../PartSection';
import {PartFoot} from '../PartFoot';

const {draggableItem} = dragSortBook;
const part = {
  heading: draggableItem.name,
  headingId: draggableItemHeadingId,
  place: dragSortBook.placeOf(draggableItem),
  previous: dragSortBook.previousOf(draggableItem),
  next: dragSortBook.nextOf(draggableItem)
};

export const Room: FC = () =>
  <ThePart value={part}><PartSection>
    <DragSortIntroduction/>
    <DraggableItemPart/>
    <PartFoot/>
  </PartSection></ThePart>;
