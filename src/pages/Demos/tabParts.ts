import {Tabs} from './tab';
import {PartsIndex} from './PartsLayout';
import {accordionsPartsIndex} from './Accordions/partPages';
import {chartsPartsIndex} from './Charts/partPages';
import {dragSortPartsIndex} from './DragAndDrop/partPages/dragSortPartsIndex';
import {tablesPartsIndex} from './Tables/partPages/tablesPartsIndex';
import {zIndexPartsIndex} from './ZIndex/partPages';

export const tabParts: Readonly<Record<Tabs, PartsIndex>> = {
  [Tabs.accordions]: accordionsPartsIndex,
  [Tabs.zIndex]: zIndexPartsIndex,
  [Tabs.dragAndDrop]: dragSortPartsIndex,
  [Tabs.charts]: chartsPartsIndex,
  [Tabs.tables]: tablesPartsIndex
};
