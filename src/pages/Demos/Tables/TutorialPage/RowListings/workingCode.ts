import {World} from '@pages/Demos/readerSettings';
import arrangementsPath from '@components/DragSortableTable/model/arrangements.ts?path';
import pointerLiftPath from '@components/DragSortableTable/model/pointerLift.ts?path';
import surveyPath from '@components/DragSortableTable/model/survey.ts?path';
import measuresPath from '@components/DragSortableTable/model/measures.ts?path';
import namedSizesPath from '../../frame/vanilla/tableBehavior/namedSizes.ts?path';
import surveyedTablePath from '../../frame/vanilla/tableBehavior/surveyedTable.ts?path';
import dragsPath from '@components/DragSortableTable/model/drags.ts?path';
import gripNamePath from '@components/DragSortableTable/model/grip.ts?path';
import reportPath from '@components/DragSortableTable/model/report.ts?path';
import travelPath from '@components/DragSortableTable/model/travel.ts?path';
import arrowsPath from '@components/DragSortableTable/model/arrows.ts?path';
import rowGripPath from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx?path';
import rowGripCssPath from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?path';
import ownSizesPath from '@components/DragSortableTable/measurement/ownSizes.ts?path';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import rowHeaderPath from '@components/DragSortableTable/RowHeader/RowHeader.tsx?path';
import tablePath from '@components/DragSortableTable/Table.tsx?path';
import bodyPath from '@components/DragSortableTable/Body.tsx?path';
import sortableTableCssPath from '@components/DragSortableTable/SortableTable.css?path';
import marketReadsPath from '@components/market/marketReads.ts?path';
import arrangedViewPath from '@components/market/lookbacks/arrangedView.ts?path';
import arrangedRowsTablePath from '../../builds/ArrangedRowsTable/ArrangedRowsTable.tsx?path';
import bootPath from '../../builds/ArrangedRowsTable/vanilla/boot.ts?path';
import frameHtmlPath from '../../builds/ArrangedRowsTable/vanilla/arranged-rows-table.html?path';
import tableBuildPath from '../../builds/ArrangedRowsTable/ArrangedRowsTableBuild.tsx?path';
import keptRowsPath from '../../keptArrangement/useKeptRows.ts?path';
import rowTraversalPath from '../../keptArrangement/useRowTraversal.ts?path';
import rowOrderHookPath from '../../keptArrangement/useRowOrder.ts?path';
import landedEntryPath from '../../keptArrangement/landedEntry.ts?path';
import addressedChoicesPath from '../../frame/useAddressedChoices.ts?path';
import rowOrderPath from '../../rowOrder/rowOrder.ts?path';
import readerArrivalPath from '../../keptArrangement/useReaderArrival.ts?path';
import chosenRowsPath from '../../rowOrder/chosenRows.ts?path';
import rowsMovedPath from '../../rowOrder/rowsMovedMessage.ts?path';
import dragSortablePath from '../../frame/vanilla/dragSortable.ts?path';
import frameRowGripPath from '../../frame/vanilla/tableMoves/rowGrip.ts?path';
import carryPath from '../../frame/vanilla/tableMoves/carry.ts?path';
import rowMovesPath from '../../frame/vanilla/tableMoves/rowMoves.ts?path';
import cellMotionPath from '../../frame/vanilla/tableMoves/cellMotion.ts?path';
import frameRowsPath from '../../frame/vanilla/tableBehavior/rows.ts?path';
import focusKeeperPath from '../../frame/vanilla/tableBehavior/focusKeeper.ts?path';
import lookbackKeyPath from '../../frame/vanilla/lookbackKey.ts?path';
import framedRowOrderPath from '../../frame/vanilla/framedRowOrder.ts?path';
import framedRowsPath from '../../frame/vanilla/framedRows.ts?path';
import rowsFactsPath from '../../tableFacts/rowsFacts.ts?path';
import rowsFactsMessagePath from '../../tableFacts/rowsFactsMessage.ts?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import framesPagePath from '../../framesPage.ts?path';

const sharedCode = [
  arrangementsPath, marketReadsPath, arrangedViewPath, pointerLiftPath, surveyPath,
  travelPath, arrowsPath, gripNamePath, dragsPath
];

export const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, rowGripPath, rowHeaderPath, measuringRefPath, tableMeasuresPath, selfMeasuresPath,
    ownSizesPath, measuresPath, tablePath, bodyPath, arrangedRowsTablePath, tableBuildPath, keptRowsPath,
    rowOrderHookPath, rowOrderPath, landedEntryPath, readerArrivalPath, rowTraversalPath, reportPath, rowGripCssPath,
    sortableTableCssPath],
  vanilla: [...sharedCode, ownSizesPath, namedSizesPath, surveyedTablePath, frameRowGripPath, carryPath, rowMovesPath,
    cellMotionPath, dragSortablePath, bootPath, lookbackKeyPath, frameRowsPath, focusKeeperPath, framedRowOrderPath,
    framedRowsPath, rowsFactsPath, rowsFactsMessagePath, framesPagePath, chosenRowsPath, rowsMovedPath, tableBuildPath,
    tableFramePath, frameHearingPath, frameTellingPath, frameMessagesPath, rowOrderHookPath, landedEntryPath,
    rowTraversalPath, addressedChoicesPath, rowOrderPath, reportPath, rowGripCssPath, sortableTableCssPath,
    frameHtmlPath]
};
