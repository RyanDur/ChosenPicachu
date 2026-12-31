import {accordionPartListings} from './Accordions/partPages/accordionPartListings';
import {chartPartListings} from './Charts/partPages/chartPartListings';
import {dragSortPartListings} from './DragAndDrop/partPages/dragSortPartListings';
import {tablePartListings} from './Tables/partPages/tablePartListings';
import {tableTutorialListings} from './Tables/partPages/tableTutorialListings';
import {zIndexPartListings} from './ZIndex/partPages/zIndexPartListings';
import {Tabs} from './tab/tabs';

export const partListings = {
  [Tabs.accordions]: accordionPartListings,
  [Tabs.zIndex]: zIndexPartListings,
  [Tabs.dragAndDrop]: dragSortPartListings,
  [Tabs.charts]: chartPartListings,
  [Tabs.tables]: {...tableTutorialListings, ...tablePartListings}
} satisfies Record<Tabs, object>;
