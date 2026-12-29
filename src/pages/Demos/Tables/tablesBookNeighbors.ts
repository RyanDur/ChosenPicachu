import {Neighbor, NeighborOrEnd, PossibleNeighbor} from '@pages/Demos/part/PartFoot';
import {neighbors} from '@pages/Demos/part/neighbors';
import {Tabs} from '@pages/Demos/tab';
import {places} from '@navigation/searchParams';
import {PartPlace} from './partPages';
import {BookPart, tablesBook} from './tablesBook';

type BookNeighbors = {previous: PossibleNeighbor; next: NeighborOrEnd};

const asNeighbor = (place: PartPlace): Neighbor => ({type: 'part', title: place.title, address: places.address(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): BookNeighbors => ({
    previous: neighbors.before(Tabs.tables, tablesBook.previousOf(part).map(asNeighbor)),
    next: neighbors.after(Tabs.tables, tablesBook.nextOf(part).map(asNeighbor))
  })
};
