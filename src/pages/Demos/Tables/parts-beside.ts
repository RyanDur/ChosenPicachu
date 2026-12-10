import {Beside, Onward, WayBack} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';
import {DemoTopics} from '@pages/Demos';
import {places} from '@navigation/search-params';
import {PartPlace} from './part-pages';
import {BookPart, tablesBook} from './tables-book';

type PartsBeside = {previous: WayBack; next: Onward};

const besidePart = (place: PartPlace): Beside => ({kind: 'part', title: place.title, address: places.address(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): PartsBeside => ({
    previous: bookEnds.behind(DemoTopics.tables, tablesBook.previousOf(part).map(besidePart)),
    next: bookEnds.onward(DemoTopics.tables, tablesBook.nextOf(part).map(besidePart))
  })
};
