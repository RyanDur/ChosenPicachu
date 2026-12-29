import {Neighbor, NextNeighbor, PreviousNeighbor} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {demoTab, DemoTopics} from '@pages/Demos';
import {CurrentPart} from '@pages/Demos/currentPartContext';
import {ChartPart, chartsBook} from './chartsBook';

type PlaceInTheBook = {place: string; previous: PreviousNeighbor; next: NextNeighbor};

const besidePart = (beside: ChartPart): Neighbor =>
  ({type: 'part', title: chartsBook.numbered(beside), address: chartsBook.address(beside)});

const of = (part: ChartPart): PlaceInTheBook => ({
  place: `${demoTab.names[DemoTopics.charts]} · part ${chartsBook.ordinalOf(part)} of ${chartsBook.all.length}`,
  previous: bookEnds.behind(DemoTopics.charts, chartsBook.previous(part).map(besidePart)),
  next: bookEnds.onward(DemoTopics.charts, chartsBook.next(part).map(besidePart))
});

const partOf = (part: ChartPart): CurrentPart => ({heading: chartsBook.names[part], headingId: `${part}-heading`, ...of(part)});

export const chartsBookPlace = {of, partOf};
