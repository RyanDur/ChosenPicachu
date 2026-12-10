import {FC} from 'react';
import {HidingList} from './HidingList';
import {KeepingList} from './KeepingList';
import {ListTutorials} from './Tutorials';
import {DragSortIntroduction} from './Introduction';
import {ThreeItemsToPutInOrder} from './ThreeItemsToPutInOrder';
import {ListItemThatDrags} from './ListItemThatDrags';
import {BeforeWeBuild} from './BeforeWeBuild';
import {dragSortBook} from './drag-sort-book';
import {ThePart} from '../the-part';
import {PartSection} from '../PartSection';
import {PartFoot} from '../PartFoot';
import {ExhibitRank} from '../Exhibit';
import {useControls} from '../Controls';
import {ListControls} from './ListControls';
import {MoveReport} from './items';

const lists = {keep: KeepingList, hide: HidingList};

const {listItemThatDrags} = dragSortBook;
const part = {
  heading: listItemThatDrags.name,
  headingId: 'a-list-item-that-drags-heading',
  place: dragSortBook.placeOf(listItemThatDrags),
  previous: dragSortBook.previousOf(listItemThatDrags),
  next: dragSortBook.nextOf(listItemThatDrags)
};

export const Room: FC = () => {
  const List = lists[useControls().origin];

  return <ThePart value={part}><PartSection>
    <DragSortIntroduction/>
    <ListItemThatDrags/>
    <ExhibitRank.Provider value={2}>
      <BeforeWeBuild/>
      <ListControls/>
      <ThreeItemsToPutInOrder>
        <List list={new Set(['A', 'B', 'C'])}><MoveReport className="off-screen" aria-label="move report"/></List>
      </ThreeItemsToPutInOrder>
      <ListTutorials/>
    </ExhibitRank.Provider>
    <PartFoot/>
  </PartSection></ThePart>;
};
