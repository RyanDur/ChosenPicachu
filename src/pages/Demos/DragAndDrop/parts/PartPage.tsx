import {FC, ReactNode} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DragSortPage, dragSortBook} from '../drag-sort-book';
import {TheListThatTakesADrop} from './TheListThatTakesADrop';
import {TheDropThatMovesAnItem} from './TheDropThatMovesAnItem';
import {useShownPart} from './useShownPart';

type PartWriting = {
  readonly introduction: ReactNode;
  readonly exhibit: ReactNode;
};

const partWritings: Record<DragSortPage, PartWriting> = {
  'where-it-may-land': {introduction: <p className="paragraph">{dragSortBook.whereItMayLand.says}</p>, exhibit: <TheListThatTakesADrop/>},
  'the-order-changes': {introduction: <p className="paragraph">{dragSortBook.theOrderChanges.says}</p>, exhibit: <TheDropThatMovesAnItem/>}
};

export const PartPage: FC = () => useShownPart().either(page => {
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
        <PartOpening>{partWritings[page].introduction}</PartOpening>
        <section className="part-demo">{partWritings[page].exhibit}</section>
        <PartFoot/>
      </PartItself>
    </PartSection>
  </ThePart>;
}, () => null);
