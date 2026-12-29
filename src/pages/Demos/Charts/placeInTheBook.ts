import {Neighbor, NeighborOrEnd, PossibleNeighbor} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {demoTab, DemoTopics} from '@pages/Demos';
import {CurrentPart} from '@pages/Demos/currentPartContext';
import {ChartPart, chartsBook} from './chartsBook';

type PlaceInTheBook = {place: string; previous: PossibleNeighbor; next: NeighborOrEnd};

const asNeighbor = (part: ChartPart): Neighbor =>
  ({type: 'part', title: chartsBook.numbered(part), address: chartsBook.address(part)});

const of = (part: ChartPart): PlaceInTheBook => ({
  place: `${demoTab.names[DemoTopics.charts]} · part ${chartsBook.ordinalOf(part)} of ${chartsBook.all.length}`,
  previous: bookEnds.behind(DemoTopics.charts, chartsBook.previous(part).map(asNeighbor)),
  next: bookEnds.onward(DemoTopics.charts, chartsBook.next(part).map(asNeighbor))
});

const partOf = (part: ChartPart): CurrentPart => ({heading: chartsBook.names[part], headingId: `${part}-heading`, ...of(part)});

export const chartsBookPlace = {of, partOf};
