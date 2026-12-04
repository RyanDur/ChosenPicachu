import {FC} from 'react';
import {EagerHideAnimatedList} from './EagerHideAnimatedList';
import {EagerHideStaticList} from './EagerHideStaticList';
import {EagerKeepAnimatedList} from './EagerKeepAnimatedList';
import {EagerKeepStaticList} from './EagerKeepStaticList';
import {LazyHideAnimatedList} from './LazyHideAnimatedList';
import {LazyHideStaticList} from './LazyHideStaticList';
import {LazyKeepAnimatedList} from './LazyKeepAnimatedList';
import {LazyKeepStaticList} from './LazyKeepStaticList';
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
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const lists = {
  eager: {
    keep: {animated: EagerKeepAnimatedList, static: EagerKeepStaticList},
    hide: {animated: EagerHideAnimatedList, static: EagerHideStaticList}
  },
  lazy: {
    keep: {animated: LazyKeepAnimatedList, static: LazyKeepStaticList},
    hide: {animated: LazyHideAnimatedList, static: LazyHideStaticList}
  }
};

const {listItemThatDrags} = dragSortBook;
const part = {
  heading: listItemThatDrags.name,
  headingId: 'a-list-item-that-drags-heading',
  place: dragSortBook.placeOf(listItemThatDrags),
  previous: dragSortBook.previousOf(listItemThatDrags),
  next: dragSortBook.nextOf(listItemThatDrags)
};

const TabContents: FC = () => {
  const {pace, origin, motion} = useControls();
  const List = lists[pace][origin][motion];

  return <ThePart value={part}><PartSection>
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
  </PartSection></ThePart>;
};

export const Room: FC = () => useShownPart().either(page => <PartPage page={page}/>, () => <TabContents/>);
