import {Tabs} from './tab';
import {PartsIndex} from './PartsLayout';
import {accordionParts} from './Accordions/partPages';
import {chartsPartsIndex} from './Charts/partPages';
import {dragSortPartsIndex} from './DragAndDrop/partPages/dragSortPartsIndex';
import {tablesPartsIndex} from './Tables/partPages/tablesPartsIndex';
import {zIndexParts} from './ZIndex/partPages';

export const tabParts: Readonly<Record<Tabs, PartsIndex>> = {
  [Tabs.accordions]: accordionParts.index,
  [Tabs.zIndex]: zIndexParts.index,
  [Tabs.dragAndDrop]: dragSortPartsIndex,
  [Tabs.charts]: chartsPartsIndex,
  [Tabs.tables]: tablesPartsIndex
};
