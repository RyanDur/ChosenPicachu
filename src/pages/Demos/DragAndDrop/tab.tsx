import {FC} from 'react';
import {EagerHideAnimatedList} from './EagerHideAnimatedList';
import {EagerHideStaticList} from './EagerHideStaticList';
import {EagerKeepAnimatedList} from './EagerKeepAnimatedList';
import {EagerKeepStaticList} from './EagerKeepStaticList';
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
import {ToMovedAddress} from './ToMovedAddress';

const lists = {
  keep: {animated: EagerKeepAnimatedList, static: EagerKeepStaticList},
  hide: {animated: EagerHideAnimatedList, static: EagerHideStaticList}
};

const {listItemThatDrags} = dragSortBook;
const part = {
  heading: listItemThatDrags.name,
  headingId: 'a-list-item-that-drags-heading',
  place: dragSortBook.placeOf(listItemThatDrags),
  previous: dragSortBook.previousOf(listItemThatDrags),
  next: dragSortBook.nextOf(listItemThatDrags)
};

export const Room: FC = () => {
  const {origin, motion} = useControls();
  const List = lists[origin][motion];

  return <><ToMovedAddress/><ThePart value={part}><PartSection>
    <DragSortIntroduction/>
    <ListItemThatDrags/>
    <ExhibitRank.Provider value={2}>
      <BeforeWeBuild/>
      <ListControls/>
      <ThreeItemsToPutInOrder>
        <List list={new Set(['A', 'B', 'C'])}/>
      </ThreeItemsToPutInOrder>
      <ListTutorials/>
    </ExhibitRank.Provider>
    <PartFoot/>
  </PartSection></ThePart></>;
};
