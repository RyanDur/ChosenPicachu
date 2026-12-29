import {Neighbor, NeighborOrEnd, PossibleNeighbor} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {DemoTopics} from '@pages/Demos';
import {places} from '@navigation/searchParams';
import {PartPlace} from './partPages';
import {BookPart, tablesBook} from './tablesBook';

type BookNeighbors = {previous: PossibleNeighbor; next: NeighborOrEnd};

const asNeighbor = (place: PartPlace): Neighbor => ({type: 'part', title: place.title, address: places.address(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): BookNeighbors => ({
    previous: bookEnds.behind(DemoTopics.tables, tablesBook.previousOf(part).map(asNeighbor)),
    next: bookEnds.onward(DemoTopics.tables, tablesBook.nextOf(part).map(asNeighbor))
  })
};
