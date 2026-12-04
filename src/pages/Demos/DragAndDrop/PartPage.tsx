import {FC, ReactNode} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DragSortPage, dragSortBook} from './drag-sort-book';
import {WhereItMayLandIntroduction} from './WhereItMayLand';

const introductions: Record<DragSortPage, ReactNode> = {'where-it-may-land': <WhereItMayLandIntroduction/>};

export const PartPage: FC<{readonly page: DragSortPage}> = ({page}) => {
  const part = dragSortBook.pages[page];
  return <ThePart value={{
    heading: part.name,
    headingId: `${page}-heading`,
    place: dragSortBook.placeOf(part),
    previous: dragSortBook.previousOf(part),
    next: dragSortBook.nextOf(part)
  }}>
    <PartSection>
      <PartItself>
        <PartOpening>{introductions[page]}</PartOpening>
        <PartFoot/>
      </PartItself>
    </PartSection>
  </ThePart>;
};
