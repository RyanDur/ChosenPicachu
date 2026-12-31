import {World} from '@pages/Demos/readerSettings';
import arrangementsPath from '@components/DragSortableTable/model/arrangements.ts?path';
import pointerLiftPath from '@components/DragSortableTable/model/pointerLift.ts?path';
import surveyPath from '@components/DragSortableTable/model/survey.ts?path';
import ownSizesPath from '@components/DragSortableTable/measurement/ownSizes.ts?path';
import measuresPath from '@components/DragSortableTable/model/measures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import tablePath from '@components/DragSortableTable/Table.tsx?path';
import namedSizesPath from '../../frame/vanilla/tableBehavior/namedSizes.ts?path';
import surveyedTablePath from '../../frame/vanilla/tableBehavior/surveyedTable.ts?path';
import travelPath from '@components/DragSortableTable/model/travel.ts?path';
import arrowsPath from '@components/DragSortableTable/model/arrows.ts?path';
import dragsPath from '@components/DragSortableTable/model/drags.ts?path';
import tracesPath from '@components/DragSortableTable/model/traces.ts?path';
import tableStatePath from '@components/DragSortableTable/model/tableState.ts?path';
import movesPath from '@components/DragSortableTable/model/moves.ts?path';
import reducerPath from '@components/DragSortableTable/model/reducer.ts?path';
import tableNowPath from '@components/DragSortableTable/sortableTable/useTableNow.ts?path';
import arrangedTablePath from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?path';
import reportPath from '@components/DragSortableTable/model/report.ts?path';
import draggableColumnPath from '@components/DragSortableTable/DraggableColumn.tsx?path';
import rowPath from '@components/DragSortableTable/Row.tsx?path';
import headersPath from '@components/DragSortableTable/Headers.tsx?path';
import namedCellsPath from '@components/DragSortableTable/namedCells.ts?path';
import sortableTableCssPath from '@components/DragSortableTable/SortableTable.css?path';
import marketReadsPath from '@components/market/marketReads.ts?path';
import arrangedColumnsTablePath from '../../builds/ArrangedColumnsTable/ArrangedColumnsTable.tsx?path';
import keptColumnsPath from '../../keptArrangement/useKeptColumns.ts?path';
import columnTraversalPath from '../../keptArrangement/useColumnTraversal.ts?path';
import tableBuildPath from '../../builds/ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx?path';
import columnOrderPath from '../../columnOrder/columnOrder.ts?path';
import columnOrderHookPath from '../../keptArrangement/useColumnOrder.ts?path';
import landedEntryPath from '../../keptArrangement/landedEntry.ts?path';
import readerArrivalPath from '../../keptArrangement/useReaderArrival.ts?path';
import chosenColumnsPath from '../../columnOrder/chosenColumns.ts?path';
import choicesMessagePath from '../../readerChoices/choicesMessage.ts?path';
import choicesAppliedPath from '../../readerChoices/choicesAppliedMessage.ts?path';
import columnsMovedPath from '../../columnOrder/columnsMovedMessage.ts?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import framesPagePath from '../../framesPage.ts?path';
import addressedChoicesPath from '../../frame/useAddressedChoices.ts?path';
import frameColumnsPath from '../../frame/vanilla/tableBehavior/columns.ts?path';
import framedColumnsPath from '../../frame/vanilla/framedColumns.ts?path';
import frameHtmlPath from '../../builds/ArrangedColumnsTable/vanilla/arranged-columns-table.html?path';
import dragSortablePath from '../../frame/vanilla/dragSortable.ts?path';
import columnGripPath from '../../frame/vanilla/tableMoves/columnGrip.ts?path';
import carryPath from '../../frame/vanilla/tableMoves/carry.ts?path';
import columnMovesPath from '../../frame/vanilla/tableMoves/columnMoves.ts?path';
import cellMotionPath from '../../frame/vanilla/tableMoves/cellMotion.ts?path';
import tableBuildCssPath from '../../builds/TableBuild.css?path';
import tableRoomCssPath from '../../TableRoom.css?path';
import tickedCellCssPath from '../../builds/TickedCell.css?path';
import surfaceCssPath from '../../../../../styles/surface.css?path';
import bootPath from '../../builds/ArrangedColumnsTable/vanilla/boot.ts?path';

const sharedCode = [arrangementsPath, marketReadsPath, pointerLiftPath, surveyPath, travelPath, arrowsPath];

export const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, tablePath, ownSizesPath, measuresPath, draggableColumnPath, selfMeasuresPath,
    measuringRefPath, tableMeasuresPath, tableNowPath, arrangedTablePath, dragsPath, tracesPath, tableStatePath,
    reducerPath, movesPath, arrangedColumnsTablePath, tableBuildPath, keptColumnsPath, columnOrderHookPath,
    columnOrderPath, landedEntryPath, readerArrivalPath, columnTraversalPath, rowPath, headersPath, namedCellsPath,
    reportPath, sortableTableCssPath, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath],
  vanilla: [...sharedCode, ownSizesPath, namedSizesPath, surveyedTablePath, reducerPath, movesPath, dragsPath,
    tracesPath, tableStatePath, dragSortablePath, columnGripPath, carryPath, columnMovesPath, cellMotionPath, bootPath,
    framedColumnsPath, framesPagePath, chosenColumnsPath, choicesMessagePath, choicesAppliedPath, columnsMovedPath,
    tableBuildPath, tableFramePath, frameHearingPath, frameTellingPath, frameMessagesPath, columnOrderHookPath,
    landedEntryPath, columnTraversalPath, addressedChoicesPath, columnOrderPath, frameColumnsPath, reportPath,
    sortableTableCssPath, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, frameHtmlPath, surfaceCssPath]
};
