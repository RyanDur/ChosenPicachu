import {demoTab, DemoTopics} from '@pages/Demos';
import {Behind, Onward} from '@pages/Demos/PartFoot';
import {bookEnds} from '../book-ends';

type DragSortPart = {
  readonly name: string;
  readonly says: string;
  readonly minutes: number;
  readonly address: string;
  readonly previous: Behind;
  readonly next: Onward;
};

const listItemThatDrags: DragSortPart = {
  name: 'A list item that drags',
  says: 'One attribute lets the browser lift an item. This part shows what the browser does with it before we write ' +
    'any script.',
  minutes: 1,
  address: demoTab.address(DemoTopics.dragAndDrop),
  previous: bookEnds.behind(DemoTopics.dragAndDrop),
  next: bookEnds.onward(DemoTopics.dragAndDrop)
};

const all: readonly DragSortPart[] = [listItemThatDrags];

const placeOf = (part: DragSortPart): string =>
  `${demoTab.names[DemoTopics.dragAndDrop]} · part ${all.indexOf(part) + 1} of ${all.length}`;

export const dragSortBook = {listItemThatDrags, placeOf};
