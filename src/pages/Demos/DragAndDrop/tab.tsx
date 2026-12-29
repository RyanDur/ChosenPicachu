import {FC} from 'react';
import {DragSortIntroduction} from './Introduction';
import {DraggableItemPart} from './DraggableItemPart';
import {dragSortBook} from './dragSortBook';
import {draggableItemHeadingId} from './draggableItemHeadingId';
import {CurrentPartContext} from '../currentPartContext';
import {PartSection} from '../PartSection';
import {PartFoot} from '../PartFoot';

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
