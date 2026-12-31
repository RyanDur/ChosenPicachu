import {FC, PropsWithChildren} from 'react';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {dragSortBook} from '../partPages';
import {useShownPart} from './useShownPart';

export const PartPage: FC<PropsWithChildren> = ({children}) => useShownPart().whenShown(page =>
  <CurrentPartContext value={dragSortBook.currentPart(page)}>
    <PartSection>
      <PartBody>
        <PartOpening><p className="paragraph">{dragSortBook.saysOf(page)}</p></PartOpening>
        <section className="part-demo">{children}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>);
