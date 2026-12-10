import {Behind, Beside, Onward} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';
import {DemoTopics} from '@pages/Demos';
import {places} from '@navigation/search-params';
import {PartPlace} from './part-pages';
import {BookPart, tablesBook} from './tables-book';

type PartsBeside = {previous: Behind; next: Onward};

const onwardFromTheLastPart: Onward = bookEnds.onward(DemoTopics.tables);

const besidePart = (place: PartPlace): Beside => ({kind: 'part', title: place.title, address: places.address(place)});

export const tablesBookNeighbors = {
  of: (part: BookPart): PartsBeside => ({
    previous: bookEnds.behind(DemoTopics.tables, tablesBook.previousOf(part).map(besidePart)),
    next: tablesBook.nextOf(part).map((place): Onward => besidePart(place)).orElse(onwardFromTheLastPart)
  })
};
