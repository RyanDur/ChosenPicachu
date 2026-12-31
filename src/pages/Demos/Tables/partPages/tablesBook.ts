import {partBook} from '@pages/Demos/part/partBook';
import {designHeading, storiesHeading} from '@pages/Demos/headings';
import {Tabs} from '@pages/Demos/tab';
import {TablePart, tableParts} from './tableParts';
import {Tutorial, tableTutorials} from './tableTutorials';

export type BookPart = TablePart | Tutorial;

const groups = {askedFor: 'What the trader asked for', built: 'Build it, one story to a part'} as const;

export const tablesBook = partBook.of<BookPart>({
  tab: Tabs.tables,
  parts: {
    'the-need-and-its-clues': {name: 'Start with the need', group: groups.askedFor},
    'the-sketch': {name: designHeading.title, group: groups.askedFor},
    'the-slices': {name: storiesHeading.title, group: groups.askedFor},
    'the-still-table': {name: 'Read the market in a table', group: groups.built},
    'the-live-table-and-the-store': {name: 'Watch the market live', group: groups.built},
    column: {name: 'Move a column', group: groups.built},
    row: {name: 'Move a row', group: groups.built},
    menu: {name: 'Order the rows by a measure', group: groups.built},
    resize: {name: 'Widen a column', group: groups.built}
  },
  entryOf: part => tableParts.has(part) ? tableParts.entryOf(part) : tableTutorials.entryOf(part)
});
