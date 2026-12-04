import {Behind, Beside, Onward} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';
import {demoTab, DemoTopics} from '@pages/Demos';
import {Part} from '@pages/Demos/the-part';
import {ChartPart, chartsBook} from './charts-book';

type PlaceInTheBook = {place: string; previous: Behind; next: Onward};

const behindTheFirstPart: Behind = bookEnds.behind(DemoTopics.charts);
const onwardFromTheLastPart: Onward = bookEnds.onward(DemoTopics.charts);

const besidePart = (beside: ChartPart): Beside =>
  ({kind: 'part', title: chartsBook.numbered(beside), address: chartsBook.address(beside)});

const of = (part: ChartPart): PlaceInTheBook => ({
  place: `${demoTab.names[DemoTopics.charts]} · part ${chartsBook.ordinalOf(part)} of ${chartsBook.all.length}`,
  previous: chartsBook.previous(part).map((beside): Behind => besidePart(beside)).orElse(behindTheFirstPart),
  next: chartsBook.next(part).map((beside): Onward => besidePart(beside)).orElse(onwardFromTheLastPart)
});

const partOf = (part: ChartPart): Part => ({heading: chartsBook.names[part], headingId: `${part}-heading`, ...of(part)});

export const chartsBookPlace = {of, partOf};
