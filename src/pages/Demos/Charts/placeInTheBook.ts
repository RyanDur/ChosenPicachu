import {Neighbor, NeighborOrEnd, PossibleNeighbor} from '@pages/Demos/PartFoot';
import {neighbors} from '@pages/Demos/neighbors';
import {demoTab, Tabs} from '@pages/Demos/tab';
import {CurrentPart} from '@pages/Demos/currentPartContext';
import {ChartPart, chartsBook} from './chartsBook';

type PlaceInTheBook = {place: string; previous: PossibleNeighbor; next: NeighborOrEnd};

const asNeighbor = (part: ChartPart): Neighbor =>
  ({type: 'part', title: chartsBook.numbered(part), address: chartsBook.address(part)});

const of = (part: ChartPart): PlaceInTheBook => ({
  place: `${demoTab.names[Tabs.charts]} · part ${chartsBook.ordinalOf(part)} of ${chartsBook.all.length}`,
  previous: neighbors.before(Tabs.charts, chartsBook.previous(part).map(asNeighbor)),
  next: neighbors.after(Tabs.charts, chartsBook.next(part).map(asNeighbor))
});

const partOf = (part: ChartPart): CurrentPart => ({heading: chartsBook.names[part], headingId: `${part}-heading`, ...of(part)});

export const chartsBookPlace = {of, partOf};
