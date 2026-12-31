import type {World} from '@pages/Demos/readerSettings';
import stillTablePath from '../../builds/StillTable/StillTable.tsx?path';
import useNumberCellsPath from '../../builds/StillTable/useNumberCells.ts?path';
import stillHtmlPath from '../../builds/StillTable/vanilla/still-table.html?path';
import tableBuildCssPath from '../../builds/TableBuild.css?path';
import tableRoomCssPath from '../../TableRoom.css?path';
import surfaceCssPath from '../../../../../styles/surface.css?path';
import marketSnapshotPath from '../../builds/StillTable/marketSnapshot.ts?path';
import marketFillPath from '../../builds/StillTable/vanilla/marketFill.ts?path';
import stillScriptPath from '../../builds/StillTable/vanilla/still.main.ts?path';
import pressedCellsPath from '../../builds/StillTable/vanilla/pressedCells.ts?path';
import framedFillPath from '../../builds/StillTable/vanilla/framedFill.ts?path';
import framesPagePath from '../../framesPage.ts?path';
import shownNumbersPath from '../../builds/StillTable/vanilla/shownNumbers.ts?path';
import numberSetsPath from '../../builds/StillTable/numberSets.ts?path';
import numberCellsPath from '../../pressedNumber/numberCells.ts?path';
import pressedNumberPath from '../../pressedNumber/pressedNumber.ts?path';
import usePressedNumberPath from '../../builds/StillTable/usePressedNumber.ts?path';
import numberNotePath from '../../builds/StillTable/StillTableBuild/NumberNote/NumberNote.tsx?path';
import spokenWordsPath from '../../builds/StillTable/StillTableBuild/NumberNote/spokenWords.ts?path';
import spokenWordsContextPath from '../../builds/StillTable/StillTableBuild/NumberNote/spokenWordsContext.ts?path';
import useSpokenWordsPath from '../../builds/StillTable/StillTableBuild/NumberNote/useSpokenWords.ts?path';
import frameNumberNotePath from '../../builds/StillTable/StillTableBuild/FrameNumberNote.tsx?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import numberPressedMessagePath from '../../pressedNumber/numberPressedMessage.ts?path';
import numberSaidMessagePath from '../../pressedNumber/numberSaidMessage.ts?path';
import choicesMessagePath from '../../readerChoices/choicesMessage.ts?path';
import choicesAppliedMessagePath from '../../readerChoices/choicesAppliedMessage.ts?path';
import storePath from '@components/store/store.ts?path';
import marketRefusalPath from '../../builds/marketRefusal.ts?path';
import readerSettingsPath from '@pages/Demos/readerSettings/readerSettings.ts?path';
import tableSizingCssPath from '../../StillTableSizing.css?path';
import stillTableBuildPath from '../../builds/StillTable/StillTableBuild/StillTableBuild.tsx?path';
import columnWidthsChoicePath from '../ColumnWidthsChoice.tsx?path';
import numbersChoicePath from '../NumbersChoice.tsx?path';
import useReaderChoicesPath from '../../frame/useReaderChoices.ts?path';
import readerChoicesContextPath from '../../frame/readerChoicesContext.ts?path';
import chosenStillTablePath from '../ChosenStillTable.tsx?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import stillTableAssemblyPath from '../../builds/StillTable/vanilla/stillTableAssembly.ts?path';
import tableSnapshotContextPath from '../../builds/StillTable/tableSnapshotContext.ts?path';
import useTableSnapshotPath from '../../builds/StillTable/useTableSnapshot.ts?path';
import snapshotHookPath from '../../builds/StillTable/StillTableBuild/useMarketSnapshot.ts?path';
import recentTradesPath from '@components/market/recentTrades.ts?path';
import tradeTotalsPath from '@components/market/lookbacks/tradeTotals.ts?path';
import cellsPath from '@components/market/lookbacks/cells.ts?path';

const fetchCode = [marketSnapshotPath, recentTradesPath, tradeTotalsPath, cellsPath];

const numberNoteCode = [numberNotePath, spokenWordsPath, spokenWordsContextPath, useSpokenWordsPath];

export const workingCode: Record<World, readonly string[]> = {
  react: [stillTablePath, useNumberCellsPath, numberCellsPath, pressedNumberPath, usePressedNumberPath,
    ...numberNoteCode, snapshotHookPath, useTableSnapshotPath, tableSnapshotContextPath, ...fetchCode, numberSetsPath,
    stillTableBuildPath, marketRefusalPath, columnWidthsChoicePath, numbersChoicePath, readerChoicesContextPath,
    chosenStillTablePath, useReaderChoicesPath, tableBuildCssPath, tableRoomCssPath, tableSizingCssPath,
    surfaceCssPath],
  vanilla: [stillHtmlPath, stillScriptPath, stillTableAssemblyPath, marketFillPath, framedFillPath, framesPagePath,
    pressedCellsPath, numberCellsPath, pressedNumberPath, numberPressedMessagePath, numberSaidMessagePath,
    frameMessagesPath, frameNumberNotePath, usePressedNumberPath, ...numberNoteCode, marketRefusalPath,
    shownNumbersPath, storePath,
    columnWidthsChoicePath, numbersChoicePath, readerChoicesContextPath, chosenStillTablePath, useReaderChoicesPath,
    tableFramePath, frameHearingPath, frameTellingPath, choicesMessagePath, choicesAppliedMessagePath,
    readerSettingsPath, ...fetchCode, numberSetsPath, tableSnapshotContextPath, tableBuildCssPath, tableRoomCssPath,
    tableSizingCssPath, surfaceCssPath]
};
