import {Tabs} from './tab';
import {ListedParts} from './PartsLayout';
import {accordionsListed} from './Accordions/partPages';
import {chartsListed} from './Charts/chartsListed';
import {dragSortListed} from './DragAndDrop/dragSortListed';
import {tablesListed} from './Tables/partPages/tablesListed';
import {zIndexListed} from './ZIndexDemo/partPages';

export const tabParts: Readonly<Record<Tabs, ListedParts>> = {
  [Tabs.accordions]: accordionsListed,
  [Tabs.zIndex]: zIndexListed,
  [Tabs.dragAndDrop]: dragSortListed,
  [Tabs.charts]: chartsListed,
  [Tabs.tables]: tablesListed
};
