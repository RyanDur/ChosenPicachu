import {Neighbor, NeighborOrEnd, neighbors, PossibleNeighbor} from '@pages/Demos/part/neighbors';
import {Tabs} from '@pages/Demos/tab';
import {placeAddress} from '@navigation/searchParams';
import {PartPlace} from './tableParts';
import {BookPart, tablesBook} from './tablesBook';

type BookNeighbors = {previous: PossibleNeighbor; next: NeighborOrEnd};

const asNeighbor = (place: PartPlace): Neighbor => ({type: 'part', title: place.title, address: placeAddress.of(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): BookNeighbors => ({
    previous: neighbors.before(Tabs.tables, tablesBook.previousOf(part).map(asNeighbor)),
    next: neighbors.after(Tabs.tables, tablesBook.nextOf(part).map(asNeighbor))
  })
};
