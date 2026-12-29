import {FC, PropsWithChildren} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {dragSortBook} from '../../dragSortBook';
import {useShownPart} from './useShownPart';

export const PartPage: FC<PropsWithChildren> = ({children}) => useShownPart().whenShown(page => {
  const part = dragSortBook.pages[page];
  return <CurrentPartContext value={{
    heading: part.name,
    headingId: `${page}-heading`,
    place: dragSortBook.placeOf(part),
    previous: dragSortBook.previousOf(part),
    next: dragSortBook.nextOf(part)
  }}>
    <PartSection>
      <PartBody>
        <PartOpening><p className="paragraph">{part.says}</p></PartOpening>
        <section className="part-demo">{children}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
