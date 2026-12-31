import {World} from '@pages/Demos/readerSettings';
import sortingPath from '@components/DragSortableTable/model/sorting.ts?path';
import arrangementsPath from '@components/DragSortableTable/model/arrangements.ts?path';
import reportPath from '@components/DragSortableTable/model/report.ts?path';
import sortMenuPath from '@components/DragSortableTable/SortMenu.tsx?path';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import draggableColumnPath from '@components/DragSortableTable/DraggableColumn.tsx?path';
import columnHeaderCssPath from '@components/DragSortableTable/ColumnHeader.css?path';
import menuCssPath from '@components/Menu/Menu.css?path';
import placementCssPath from '../../../../../styles/placement.css?path';
import menuPath from '@components/Menu/Menu.tsx?path';
import cellsPath from '@components/market/lookbacks/cells.ts?path';
import arrangedViewPath from '@components/market/lookbacks/arrangedView.ts?path';
import marketReadsPath from '@components/market/marketReads.ts?path';
import orderedRowsTablePath from '../../builds/OrderedRowsTable/OrderedRowsTable.tsx?path';
import frameHtmlPath from '../../builds/OrderedRowsTable/vanilla/ordered-rows-table.html?path';
import tableBuildPath from '../../builds/OrderedRowsTable/OrderedRowsTableBuild.tsx?path';
import keptSortPath from '../../keptArrangement/useKeptSort.ts?path';
import columnSortHookPath from '../../keptArrangement/useColumnSort.ts?path';
import rowOrderHookPath from '../../keptArrangement/useRowOrder.ts?path';
import rowOrderPath from '../../rowOrder/rowOrder.ts?path';
import landedEntryPath from '../../keptArrangement/landedEntry.ts?path';
import addressedChoicesPath from '../../frame/useAddressedChoices.ts?path';
import columnSortPath from '../../ordering/columnSort.ts?path';
import sortTraversalPath from '../../keptArrangement/useSortTraversal.ts?path';
import columnSortMessagePath from '../../ordering/columnSortMessage.ts?path';
import framedMenusPath from '../../frame/vanilla/framedMenus.ts?path';
import framedRowsPath from '../../frame/vanilla/framedRows.ts?path';
import rowsFactsPath from '../../tableFacts/rowsFacts.ts?path';
import rowsFactsMessagePath from '../../tableFacts/rowsFactsMessage.ts?path';
import historyTraversedMessagePath from '../../frame/historyTraversedMessage.ts?path';
import frameMenusPath from '../../frame/vanilla/tableBehavior/sortMenus.ts?path';
import frameRowsPath from '../../frame/vanilla/tableBehavior/rows.ts?path';
import dragSortablePath from '../../frame/vanilla/dragSortable.ts?path';
import orderingBootPath from '../../frame/vanilla/ordering/orderingBoot.ts?path';
import framedOrderingPath from '../../frame/vanilla/ordering/framedOrdering.ts?path';
import choicesMessagePath from '../../readerChoices/choicesMessage.ts?path';
import rowsMovedPath from '../../rowOrder/rowsMovedMessage.ts?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import framesPagePath from '../../framesPage.ts?path';

const sharedCode = [sortingPath, arrangementsPath, cellsPath, arrangedViewPath,
  marketReadsPath];

export const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, sortMenuPath, measuringRefPath, selfMeasuresPath, menuPath, orderedRowsTablePath,
    tableBuildPath, keptSortPath, columnSortHookPath, columnSortPath, landedEntryPath, sortTraversalPath,
    draggableColumnPath, reportPath, columnHeaderCssPath, menuCssPath, placementCssPath],
  vanilla: [...sharedCode, frameMenusPath, orderingBootPath, dragSortablePath, frameRowsPath, framedOrderingPath,
    choicesMessagePath, rowsMovedPath, columnSortMessagePath, framedMenusPath, framedRowsPath, rowsFactsPath,
    rowsFactsMessagePath, framesPagePath, historyTraversedMessagePath, columnSortPath, tableBuildPath, tableFramePath,
    frameHearingPath, frameTellingPath, frameMessagesPath, columnSortHookPath, rowOrderHookPath, rowOrderPath,
    landedEntryPath, sortTraversalPath, addressedChoicesPath, reportPath, columnHeaderCssPath, menuCssPath,
    placementCssPath, frameHtmlPath]
};
