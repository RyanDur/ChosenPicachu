import {Tabs} from './tab';
import {PartsIndex} from './PartsLayout';
import {accordionParts} from './Accordions/partPages';
import {chartsBook} from './Charts/partPages';
import {dragSortBook} from './DragAndDrop/partPages';
import {tablesBook} from './Tables/partPages';
import {zIndexParts} from './ZIndex/partPages';

export const tabParts: Readonly<Record<Tabs, PartsIndex>> = {
  [Tabs.accordions]: accordionParts.index,
  [Tabs.zIndex]: zIndexParts.index,
  [Tabs.dragAndDrop]: dragSortBook.index,
  [Tabs.charts]: chartsBook.index,
  [Tabs.tables]: tablesBook.index
};
