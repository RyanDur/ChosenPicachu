import {demoTab, DemoTopics} from '@pages/Demos';
import {bookEnds} from '../book-ends';

const partsDrawn = 7;

const listItemThatDrags = {
  name: 'A list item that drags',
  says: 'One attribute lets the browser lift an item. This part shows what the browser does with it before we write ' +
    'any script.',
  minutes: 1,
  address: demoTab.address(DemoTopics.dragAndDrop),
  place: `${demoTab.names[DemoTopics.dragAndDrop]} · part 1 of ${partsDrawn}`,
  previous: bookEnds.behind(DemoTopics.dragAndDrop),
  next: bookEnds.onward(DemoTopics.dragAndDrop)
};

export const dragSortBook = {listItemThatDrags};
