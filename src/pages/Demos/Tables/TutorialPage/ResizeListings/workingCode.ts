import {World} from '@pages/Demos/readerSettings';
import sharesPath from '@components/DragSortableTable/model/shares.ts?path';
import measuresPath from '@components/DragSortableTable/model/measures.ts?path';
import ownSizesPath from '@components/DragSortableTable/measurement/ownSizes.ts?path';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import arrangedTablePath from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?path';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import sortMenuPath from '@components/DragSortableTable/SortMenu.tsx?path';
import namedSizesPath from '../../frame/vanilla/tableBehavior/namedSizes.ts?path';
import measuredTablePath from '../../frame/vanilla/tableBehavior/measuredTable.ts?path';
import heldWidthsPath from '@components/DragSortableTable/model/heldWidths.ts?path';
import columnResizesPath from '@components/DragSortableTable/model/columnResizes.ts?path';
import modifierKeysPath from '@components/modifierKeys.ts?path';
import reportPath from '@components/DragSortableTable/model/report.ts?path';
import reducerPath from '@components/DragSortableTable/model/reducer.ts?path';
import reducersPath from '@components/store/reducers.ts?path';
import looksPath from '@components/DragSortableTable/model/looks.ts?path';
import handlePath from '@components/DragSortableTable/ResizeHandle/ResizeHandle.tsx?path';
import resizeDispatchPath from '@components/DragSortableTable/ResizeHandle/resizeDispatch.ts?path';
import columnPath from '@components/DragSortableTable/Column.tsx?path';
import tableCssPath from '@components/DragSortableTable/Table.css?path';
import useResizeDispatchPath from '@components/DragSortableTable/ResizeHandle/useResizeDispatch.ts?path';
import draggableColumnPath from '@components/DragSortableTable/DraggableColumn.tsx?path';
import keptSharesPath from '../../builds/WidenedColumnsTable/useKeptShares.ts?path';
import columnSharesHookPath from '../../keptArrangement/useColumnShares.ts?path';
import columnSortHookPath from '../../keptArrangement/useColumnSort.ts?path';
import columnSortPath from '../../ordering/columnSort.ts?path';
import rowOrderHookPath from '../../keptArrangement/useRowOrder.ts?path';
import rowOrderPath from '../../rowOrder/rowOrder.ts?path';
import readerArrivalPath from '../../keptArrangement/useReaderArrival.ts?path';
import landedEntryPath from '../../keptArrangement/landedEntry.ts?path';
import addressedChoicesPath from '../../frame/useAddressedChoices.ts?path';
import shareTraversalPath from '../../keptArrangement/useShareTraversal.ts?path';
import columnSharesPath from '../../columnShares/columnShares.ts?path';
import chosenSharesPath from '../../columnShares/chosenShares.ts?path';
import columnsResizedMessagePath from '../../columnShares/columnsResizedMessage.ts?path';
import sharesForgottenMessagePath from '../../columnShares/sharesForgottenMessage.ts?path';
import widenedColumnsTablePath from '../../builds/WidenedColumnsTable/WidenedColumnsTable.tsx?path';
import tableBuildCssPath from '../../builds/TableBuild.css?path';
import tableBuildPath from '../../builds/WidenedColumnsTable/WidenedColumnsTableBuild.tsx?path';
import frameHtmlPath from '../../builds/WidenedColumnsTable/vanilla/widened-columns-table.html?path';
import frameResizeHandlePath from '../../frame/vanilla/tableBehavior/resizeHandle.ts?path';
import frameHeaderSharesPath from '../../frame/vanilla/tableBehavior/headerShares.ts?path';
import wirePartsPath from '../../frame/vanilla/tableBehavior/wireParts.ts?path';
import dragSortablePath from '../../frame/vanilla/dragSortable.ts?path';
import framedSharesPath from '../../frame/vanilla/framedShares.ts?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import framesPagePath from '../../framesPage.ts?path';

const sharedCode = [
  sharesPath, measuresPath, ownSizesPath, heldWidthsPath, columnResizesPath, reducerPath, reducersPath,
  modifierKeysPath, reportPath
];

export const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, handlePath, selfMeasuresPath, measuringRefPath, tableMeasuresPath, arrangedTablePath,
    sortMenuPath, resizeDispatchPath, useResizeDispatchPath, keptSharesPath, columnSharesHookPath, landedEntryPath,
    readerArrivalPath, shareTraversalPath, columnSharesPath, widenedColumnsTablePath, tableBuildPath,
    draggableColumnPath, columnPath, looksPath, tableCssPath, tableBuildCssPath],
  vanilla: [...sharedCode, frameResizeHandlePath, namedSizesPath, measuredTablePath, frameHeaderSharesPath,
    wirePartsPath, dragSortablePath, framedSharesPath, framesPagePath, chosenSharesPath, columnsResizedMessagePath,
    sharesForgottenMessagePath, columnSharesPath, tableBuildPath, tableFramePath, frameHearingPath, frameTellingPath,
    frameMessagesPath, columnSharesHookPath, columnSortHookPath, columnSortPath, rowOrderHookPath, rowOrderPath,
    landedEntryPath, shareTraversalPath, addressedChoicesPath, tableCssPath, tableBuildCssPath, frameHtmlPath]
};
