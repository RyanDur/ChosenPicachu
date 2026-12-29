import {DemoTopics} from './demoTopics';
import {PartsGroup} from './partsListed';
import {accordionsListed} from './Accordions/partPages';
import {chartsListed} from './Charts/chartsListed';
import {dragSortListed} from './DragAndDrop/dragSortListed';
import {tablesListed} from './Tables/tablesListed';
import {zIndexListed} from './ZIndexDemo/partPages';

export const tabParts: Readonly<Record<DemoTopics, readonly PartsGroup[]>> = {
  [DemoTopics.accordions]: accordionsListed,
  [DemoTopics.zIndex]: zIndexListed,
  [DemoTopics.dragAndDrop]: dragSortListed,
  [DemoTopics.charts]: chartsListed,
  [DemoTopics.tables]: tablesListed
};
