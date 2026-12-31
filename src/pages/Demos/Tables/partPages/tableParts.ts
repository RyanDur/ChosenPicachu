import {partPages} from '@pages/Demos/part/partPages';
import {Tabs} from '@pages/Demos/tab';
import {tablePartListings} from './tablePartListings';

export type TablePart = keyof typeof tablePartListings;

export const tableParts = partPages.of(Tabs.tables, tablePartListings);
