import {FC} from 'react';
import {DragSortIntroduction} from './Introduction';
import {ListItemThatDrags} from './ListItemThatDrags';
import {dragSortBook} from './drag-sort-book';
import {listItemThatDragsHeadingId} from './listItemThatDragsHeading';
import {ThePart} from '../the-part';
import {PartSection} from '../PartSection';
import {PartFoot} from '../PartFoot';

const {listItemThatDrags} = dragSortBook;
const part = {
  heading: listItemThatDrags.name,
  headingId: listItemThatDragsHeadingId,
  place: dragSortBook.placeOf(listItemThatDrags),
  previous: dragSortBook.previousOf(listItemThatDrags),
  next: dragSortBook.nextOf(listItemThatDrags)
};

export const Room: FC = () =>
  <ThePart value={part}><PartSection>
    <DragSortIntroduction/>
    <ListItemThatDrags/>
    <PartFoot/>
  </PartSection></ThePart>;
