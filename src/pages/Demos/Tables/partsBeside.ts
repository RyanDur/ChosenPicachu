import {Neighbor, NextNeighbor, PreviousNeighbor} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {DemoTopics} from '@pages/Demos';
import {places} from '@navigation/searchParams';
import {PartPlace} from './partPages';
import {BookPart, tablesBook} from './tablesBook';

type PartsBeside = {previous: PreviousNeighbor; next: NextNeighbor};

const besidePart = (place: PartPlace): Neighbor => ({type: 'part', title: place.title, address: places.address(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): PartsBeside => ({
    previous: bookEnds.behind(DemoTopics.tables, tablesBook.previousOf(part).map(besidePart)),
    next: bookEnds.onward(DemoTopics.tables, tablesBook.nextOf(part).map(besidePart))
  })
};
