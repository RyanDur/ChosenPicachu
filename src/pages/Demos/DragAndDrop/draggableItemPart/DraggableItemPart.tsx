import {FC} from 'react';
import {PartBody, PartOpening} from '@pages/Demos/part';
import {DraggableItemExhibit} from './DraggableItemExhibit';
import {dragSortBook} from '../partPages';

export const DraggableItemPart: FC = () =>
  <PartBody>
    <PartOpening>
      <p className="paragraph">{dragSortBook.saysOf('a-list-item-that-drags')}</p>
    </PartOpening>
    <DraggableItemExhibit/>
  </PartBody>;
