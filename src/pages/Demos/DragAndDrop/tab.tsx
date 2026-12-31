import {FC} from 'react';
import {DragSortIntroduction} from './DragSortIntroduction';
import {DraggableItemPart} from './draggableItemPart';
import {dragSortBook} from './partPages';
import {CurrentPartContext, PartSection} from '../part';
import {PartFoot} from '../part/PartFoot';

export const Room: FC = () =>
  <CurrentPartContext value={dragSortBook.currentPart('a-list-item-that-drags')}><PartSection>
    <DragSortIntroduction/>
    <DraggableItemPart/>
    <PartFoot/>
  </PartSection></CurrentPartContext>;
