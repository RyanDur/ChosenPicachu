import type {World} from '@pages/Demos/readerSettings';
import marketActionsPath from '@components/market/marketActions.ts?path';
import exchangePath from '@components/market/exchange.ts?path';
import frameBatchPath from '@components/market/frameBatch.ts?path';
import marketSlicePath from '@components/market/marketSlice.ts?path';
import marketStorePath from '@components/market/marketStore.ts?path';
import heldTradesPath from '@components/market/lookbacks/heldTrades.ts?path';
import marketReadsPath from '@components/market/marketReads.ts?path';
import tradeTotalsPath from '@components/market/lookbacks/tradeTotals.ts?path';
import cellsPath from '@components/market/lookbacks/cells.ts?path';
import countsPath from '@components/market/counts.ts?path';
import recentTradesPath from '@components/market/recentTrades.ts?path';
import liveTradesPath from '@components/market/liveTrades.ts?path';
import tradingPath from '@components/market/Trading/Trading.tsx?path';
import useExchangePath from '@components/market/Trading/useExchange.ts?path';
import marketContextPath from '@components/market/Trading/marketContext.ts?path';
import marketReadPath from '@components/market/Trading/useMarketRead.ts?path';
import marketRefusalPath from '../../builds/marketRefusal.ts?path';
import marketTroublePath from '../../builds/LiveTable/vanilla/marketTrouble.ts?path';
import marketSnapshotPath from '../../builds/StillTable/marketSnapshot.ts?path';
import tableSnapshotContextPath from '../../builds/StillTable/tableSnapshotContext.ts?path';
import useTableSnapshotPath from '../../builds/StillTable/useTableSnapshot.ts?path';
import tableBuildPath from '../../builds/LiveTable/LiveTableBuild/LiveTableBuild.tsx?path';
import liveMarketPath from '@pages/Demos/LiveMarket.tsx?path';
import storeTradesProviderPath from '../../builds/LiveTable/LiveTableBuild/tradesSource/StoreTradesProvider.tsx?path';
import frameTradesProviderPath from '../../builds/LiveTable/LiveTableBuild/tradesSource/FrameTradesProvider.tsx?path';
import tradesFactsContextPath from '../../builds/LiveTable/LiveTableBuild/tradesSource/tradesFactsContext.ts?path';
import useTradesFactsPath from '../../builds/LiveTable/LiveTableBuild/tradesSource/useTradesFacts.ts?path';
import tradesFactsPath from '../../tradesFacts/tradesFacts.ts?path';
import tradesHeldMessagePath from '../../tradesFacts/tradesHeldMessage.ts?path';
import tradesAskedMessagePath from '../../tradesFacts/tradesAskedMessage.ts?path';
import tableFramePath from '../../frame/TableFrame/TableFrame.tsx?path';
import frameHearingPath from '../../frame/TableFrame/useFrameHearing.ts?path';
import frameTellingPath from '../../frame/TableFrame/useFrameTelling.ts?path';
import frameMessagesPath from '../../frame/useFrameMessages.ts?path';
import frameFactsProviderPath from '../../frame/FrameFactsProvider.tsx?path';
import frameFactsChangePath from '../../frame/frameFactsChange.ts?path';
import frameFactsPath from '../../frame/frameFacts.ts?path';
import useFrameFactsPath from '../../frame/useFrameFacts.ts?path';
import tableFigurePath from '../../TableFigure/TableFigure.tsx?path';
import tableFigureCssPath from '../../TableFigure/TableFigure.css?path';
import tradesHeldCountPath from '../../builds/LiveTable/LiveTableBuild/TradesHeldCount.tsx?path';
import liveTablePath from '../../builds/LiveTable/LiveTable.tsx?path';
import liveSnapshotPath from '../../builds/LiveTable/LiveTableBuild/useLiveSnapshot.ts?path';
import liveHtmlPath from '../../builds/LiveTable/vanilla/live-table.html?path';
import tradePathStepsPath from '../../builds/LiveTable/LiveTableBuild/TradePath/tradePathSteps.ts?path';
import tradePathCssPath from '../../builds/LiveTable/LiveTableBuild/TradePath/TradePath.css?path';
import tradePathComponentPath from '../../builds/LiveTable/LiveTableBuild/TradePath/TradePath.tsx?path';
import liveFillPath from '../../builds/LiveTable/vanilla/liveFill.ts?path';
import framesPagePath from '../../framesPage.ts?path';
import numberCellPath from '../../frame/vanilla/tableBehavior/numberCell.ts?path';
import directionWordPath from '../../builds/DirectionWord.tsx?path';
import liveScriptPath from '../../builds/LiveTable/vanilla/live.main.ts?path';
import tableBuildCssPath from '../../builds/TableBuild.css?path';
import tableRoomCssPath from '../../TableRoom.css?path';
import tickedCellCssPath from '../../builds/TickedCell.css?path';
import surfaceCssPath from '../../../../../styles/surface.css?path';

const marketCode = [marketActionsPath, exchangePath, frameBatchPath, liveTradesPath,
  recentTradesPath, marketSlicePath, marketStorePath, heldTradesPath, marketReadsPath,
  tradeTotalsPath, cellsPath, countsPath];

const tradesFactsCode = [tradesFactsContextPath, useTradesFactsPath, tradesFactsPath];

const tradePathCode = [tradePathComponentPath, tradePathStepsPath];

export const workingCode: Record<World, readonly string[]> = {
  react: [tableBuildPath, storeTradesProviderPath, ...tradesFactsCode, tableFigurePath, liveTablePath,
    ...tradePathCode, tradesHeldCountPath, directionWordPath, useTableSnapshotPath, tableSnapshotContextPath,
    liveMarketPath, tradingPath, useExchangePath, marketContextPath, liveSnapshotPath, marketReadPath,
    marketSnapshotPath, ...marketCode, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, tableFigureCssPath,
    tradePathCssPath, surfaceCssPath],
  vanilla: [tableBuildPath, frameTradesProviderPath, ...tradesFactsCode, tradesHeldMessagePath, tradesAskedMessagePath,
    tableFramePath, frameHearingPath, frameTellingPath, frameMessagesPath, frameFactsProviderPath, frameFactsChangePath,
    frameFactsPath, useFrameFactsPath, tableFigurePath, ...tradePathCode, tradesHeldCountPath, liveHtmlPath,
    liveScriptPath, liveFillPath, framesPagePath, numberCellPath, ...marketCode, marketRefusalPath, marketTroublePath,
    tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, tableFigureCssPath, tradePathCssPath, surfaceCssPath]
};
