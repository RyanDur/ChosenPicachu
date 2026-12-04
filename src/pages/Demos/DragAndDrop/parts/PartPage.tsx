import {FC, PropsWithChildren} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {dragSortBook} from '../drag-sort-book';
import {useShownPart} from './useShownPart';

export const PartPage: FC<PropsWithChildren> = ({children}) => useShownPart().either(page => {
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
        <PartOpening><p className="paragraph">{part.says}</p></PartOpening>
        <section className="part-demo">{children}</section>
        <PartFoot/>
      </PartItself>
    </PartSection>
  </ThePart>;
}, () => null);
