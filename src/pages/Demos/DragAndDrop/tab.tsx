import {FC} from 'react';
import {DragSortIntroduction} from './DragSortIntroduction';
import {DraggableItemPart} from './draggableItemPart';
import {dragSortBook, draggableItemHeadingId} from './partPages';
import {CurrentPartContext, PartSection} from '../part';
import {PartFoot} from '../part/PartFoot';

const {draggableItemPart} = dragSortBook;
const part = {
  heading: draggableItemPart.name,
  headingId: draggableItemHeadingId,
  place: dragSortBook.placeOf(draggableItemPart),
  previous: dragSortBook.previousOf(draggableItemPart),
  next: dragSortBook.nextOf(draggableItemPart)
};

export const Room: FC = () =>
  <CurrentPartContext value={part}><PartSection>
    <DragSortIntroduction/>
    <DraggableItemPart/>
    <PartFoot/>
  </PartSection></CurrentPartContext>;
