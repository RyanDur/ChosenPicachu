import {Tabs} from './tabs';
import {PartsGroup} from './partsListed';
import {accordionsListed} from './Accordions/partPages';
import {chartsListed} from './Charts/chartsListed';
import {dragSortListed} from './DragAndDrop/dragSortListed';
import {tablesListed} from './Tables/tablesListed';
import {zIndexListed} from './ZIndexDemo/partPages';

export const tabParts: Readonly<Record<Tabs, readonly PartsGroup[]>> = {
  [Tabs.accordions]: accordionsListed,
  [Tabs.zIndex]: zIndexListed,
  [Tabs.dragAndDrop]: dragSortListed,
  [Tabs.charts]: chartsListed,
  [Tabs.tables]: tablesListed
};
