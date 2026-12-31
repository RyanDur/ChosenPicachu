import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, PieceNote, listingHeadings} from '../../tutorial/AnnotatedListing';
import {accordionParts} from '@pages/Demos/Accordions/partPages';
import {DemoLink} from '@pages/Demos/DemoLink';
import {capText} from '@components/market';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import {useControls} from '../../readerSettings/useControls';
import type {World} from '../../readerSettings';
import marketActionsSource from '@components/market/marketActions.ts?sample';
import exchangePath from '@components/market/exchange.ts?path';
import frameBatchSource from '@components/market/frameBatch.ts?sample';
import marketSliceSource from '@components/market/marketSlice.ts?sample';
import marketStoreSource from '@components/market/marketStore.ts?sample';
import heldTradesSource from '@components/market/lookbacks/heldTrades.ts?sample';
import marketReadsSource from '@components/market/marketReads.ts?sample';
import tradeTotalsSource from '@components/market/lookbacks/tradeTotals.ts?sample';
import cellsPath from '@components/market/lookbacks/cells.ts?path';
import countsPath from '@components/market/counts.ts?path';
import recentTradesPath from '@components/market/recentTrades.ts?path';
import liveTradesPath from '@components/market/liveTrades.ts?path';
import tradingSource from '@components/market/Trading/Trading.tsx?sample';
import useExchangeSource from '@components/market/Trading/useExchange.ts?sample';
import marketContextPath from '@components/market/Trading/marketContext.ts?path';
import marketReadPath from '@components/market/Trading/useMarketRead.ts?path';
import marketRefusalPath from '../builds/marketRefusal.ts?path';
import marketTroublePath from '../builds/LiveTable/vanilla/marketTrouble.ts?path';
import marketSnapshotPath from '../builds/StillTable/marketSnapshot.ts?path';
import tableSnapshotContextPath from '../builds/StillTable/tableSnapshotContext.ts?path';
import useTableSnapshotPath from '../builds/StillTable/useTableSnapshot.ts?path';
import tableBuildPath from '../builds/LiveTable/LiveTableBuild/LiveTableBuild.tsx?path';
import liveMarketPath from '../../LiveMarket.tsx?path';
import storeTradesProviderPath from '../builds/LiveTable/LiveTableBuild/tradesSource/StoreTradesProvider.tsx?path';
import frameTradesProviderPath from '../builds/LiveTable/LiveTableBuild/tradesSource/FrameTradesProvider.tsx?path';
import tradesFactsContextPath from '../builds/LiveTable/LiveTableBuild/tradesSource/tradesFactsContext.ts?path';
import useTradesFactsPath from '../builds/LiveTable/LiveTableBuild/tradesSource/useTradesFacts.ts?path';
import tradesFactsPath from '../tradesFacts/tradesFacts.ts?path';
import tradesHeldMessagePath from '../tradesFacts/tradesHeldMessage.ts?path';
import tradesAskedMessagePath from '../tradesFacts/tradesAskedMessage.ts?path';
import tableFramePath from '../frame/TableFrame/TableFrame.tsx?path';
import frameFactsProviderPath from '../frame/FrameFactsProvider.tsx?path';
import frameFactsChangePath from '../frame/frameFactsChange.ts?path';
import frameFactsPath from '../frame/frameFacts.ts?path';
import tableFigurePath from '../TableFigure/TableFigure.tsx?path';
import tableFigureCssPath from '../TableFigure/TableFigure.css?path';
import tradesHeldCountPath from '../builds/LiveTable/LiveTableBuild/TradesHeldCount.tsx?path';
import liveTableSource from '../builds/LiveTable/LiveTable.tsx?sample';
import liveSnapshotSource from '../builds/LiveTable/LiveTableBuild/useLiveSnapshot.ts?sample';
import liveHtmlPath from '../builds/LiveTable/vanilla/live-table.html?path';
import tradePathStepsPath from '../builds/LiveTable/LiveTableBuild/TradePath/tradePathSteps.ts?path';
import tradePathCssPath from '../builds/LiveTable/LiveTableBuild/TradePath/TradePath.css?path';
import tradePathComponentPath from '../builds/LiveTable/LiveTableBuild/TradePath/TradePath.tsx?path';
import liveFillSource from '../builds/LiveTable/vanilla/liveFill.ts?sample';
import numberCellSource from '../frame/vanilla/tableBehavior/numberCell.ts?sample';
import directionWordPath from '../builds/DirectionWord.tsx?path';
import liveScriptPath from '../builds/LiveTable/vanilla/live.main.ts?path';
import tableBuildCssPath from '../builds/TableBuild.css?path';
import tableRoomCssPath from '../TableRoom.css?path';
import tickedCellCssPath from '../builds/TickedCell.css?path';
import surfaceCss from '../../../../styles/surface.css?sample';
import {AcceptanceExamples, PartStory, TraderPreview} from '../stories';
import {Term} from '../Term';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import {LiveExhibit} from './LiveExhibit';
import {LiveTableBuild} from '../builds/LiveTable/LiveTableBuild';
import {WorldDial} from '../WorldDial';

const socketPart = chartsBook.tradeSocketPart;

const opening = <>
  <p className="paragraph">Part 4 filled the table once, from one call to the exchange for its last thousand trades.
    The store’s first load is that same call. What this part adds is the feed: the trades that keep arriving after it,
    from the same feed the charts draw. <DemoLink to={chartsBook.address(socketPart)}>Charts
      part {chartsBook.ordinalOf(socketPart)}</DemoLink> opens the socket and checks each message, so this part
    does not build it again.</p>
  <p className="paragraph">What is new here is where a trade goes once it has passed its checks. State is the values a
    page holds and draws from, as taught in the z-index part <PartLink part="why-the-popover-wins"/>. This page keeps
    its state in a <Term word="store">store</Term>: one plain object that holds the state and answers when asked.
    Nothing writes to the store directly. The socket tells it what happened with an <Term word="action">action</Term>, a
    small record such as “a trade arrived”, and the store works out its next state from that.</p>
  <p className="paragraph">The table never hears from the socket. It asks the store for its rows, and the store works
    the rows out from the trades it holds. For each lookback it counts the trades, splits the buys from the sells, adds
    up the volume, and finds the vwap and the first and last price. A lookback is measured back from the newest trade,
    so “this minute” is every trade less than a minute older than the newest one.</p>
  <p className="paragraph">Each time the state changes, we write the rows into the table, and only into the cells whose
    number or mark changed.</p>
</>;

const storePieces = <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(marketActionsSource, "| {readonly type: 'tradesArrived'", 'readonly trades: readonly Trade[]}'),
      lines.blank,
      ...carve.unit(marketActionsSource, 'const action = '),
      lines.blank,
      ...carve.between(marketActionsSource, '  tradesArrived: action(', '  tradesArrived: action(')
    ]}/></code></pre>
    <PieceNote when={`The function these lines make runs once for each delivery: before a paint, when ${capText} trades are held between paints, or when the feed closes with trades still held.`}>An action says
      what happened: these trades arrived. <DemoLink
      to={accordionParts.addressOf('the-measured-height')}><code
        className="monospaced">actions.creatorsOf</code></DemoLink> gives a function that takes the action’s name and
      makes the function that builds the action from its fields.
      The socket can bring several trades between two paints, so they travel together, in one action.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameBatchSource, 'const deliver =')}/></code></pre>
    <PieceNote when={`Runs before each paint that follows a trade, when ${capText} trades are held between paints, as in a hidden tab, and when the feed closes with trades still held.`}>The exchange is <Term
      word="middleware">middleware</Term>. It holds each trade that passes its checks in a small store
      of its own, <code className="monospaced">batch</code>. Before the next paint it reads what the batch holds,
      empties it with <code className="monospaced">cleared()</code>, and hands the trades to the market’s store as
      one action.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(marketSliceSource,
      'const tradesReducer =', "feedFailed: (trades): TradesState => ({...trades, status: 'failed'}),")}/></code></pre>
    <PieceNote when="Runs on every action.">The <Term word="reducer">reducer</Term> takes the trades as they were
      and an action, and returns the trades as they now are. <DemoLink
      to={chartsBook.address(socketPart)}><code className="monospaced">reducers.fromSome</code></DemoLink> makes
      it from its cases: the reducer runs the case for the action, and keeps the trades as they were when it has
      none. The two cases here set the feed’s <code className="monospaced">status</code>.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(marketSliceSource,
      '  tradesArrived: (trades, {trades: arrived})', '[...trades.streamed, ...arrived]),')}/></code></pre>
    <PieceNote when="Runs once for each delivery.">New trades join the stream, and the store keeps the last delivery,
      how many trades came and the newest, for the path above the
      table. <code className="monospaced">settled</code> keeps the last hour, and counts the session’s older trades as
      one tally.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(marketSliceSource, 'const withHistory ='), lines.blank,
      ...carve.between(marketSliceSource, '  historyArrived: (trades, {trades: history})', '});')
    ]}/></code></pre>
    <PieceNote when="Runs when the recent past arrives, is refused or is never asked for.">The recent past arrives, is
      refused or is never asked for. Each of the three also records that the recent past has settled since the last
      delivery, and the next delivery clears it.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(marketSliceSource, 'export const marketSlice:'), lines.blank,
      ...carve.unit(marketStoreSource, 'export const marketStore =')
    ]}/></code></pre>
    <PieceNote when="The slice is built once, when the script starts. The React build makes one store when the reader opens the demos and keeps it until they leave them. The vanilla build makes one each time a frame loads. The slice’s reduce runs on every action.">The store is built from one <Term
      word="slice">slice</Term>, which joins the trades with the rest of the page’s state, each part kept by its own
      reducer. The store takes the exchange as middleware, so every action passes through it first.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(heldTradesSource, 'const rows ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const markedAgainstLastShown ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const rowsComparedAgainst ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const markedAgainstLiveTable ='), lines.blank,
      ...carve.unit(heldTradesSource, 'export const heldTrades ='), lines.blank,
      ...carve.between(marketReadsSource, 'lookbackRows: ({trades})', 'lookbackRows: ({trades})')
    ]}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The rows are worked out when they are asked for. <code
      className="monospaced">lookbackRows</code> is the <Term word="read">read</Term> that asks for them, so the table
      asks the store a question and never works the answer out itself. The store keeps only the rows last
      shown, so each number can say which way the newest trades moved it. Until the next delivery after the recent past
      arrives, is refused or is never asked for, the table marks and counts against dashes, since dashes are what it
      showed while it waited.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(marketReadsSource, 'const changed ='), lines.blank,
      ...carve.unit(marketReadsSource, 'const writtenIn ='), lines.blank,
      ...carve.between(marketReadsSource, '  cellsWritten: ({trades})',
        'recentTrades.hydrated(history, streamed).length,')
    ]}/></code></pre>
    <PieceNote when="Runs each time the path or the line under the table is drawn. In the vanilla build, the frame also runs it at each change of its state, to know whether to tell its page.">What the path counts: the trades the store holds for the hour,
      and the cells whose number or mark differs from the rows last shown.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const lookbacks =')}/></code></pre>
    <PieceNote when="Never changes.">The lookbacks, each with how far back it reaches.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const perLookback =')}/></code></pre>
    <PieceNote when="Runs each time the rows are read: each time the table is drawn, once more to mark which numbers moved, and again each time the path counts which cells changed.">Each lookback takes the trades inside it, measured back from the
      newest. The session also counts the trades that aged out of the hour.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(tradeTotalsSource, 'const tallied ='), lines.blank,
      ...carve.unit(tradeTotalsSource, 'const totalsOf =')
    ]}/></code></pre>
    <PieceNote when="Runs each time the rows are read: each time the table is drawn, once more to mark which numbers moved, and again each time the path counts which cells changed.">A tally counts the trades, splits the buys from
      the sells, adds up the volume, and keeps the first and last price. The vwap and the change are worked out from
      it.</PieceNote>
  </li>
</>;

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    {storePieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(useExchangeSource, 'export type TradingNeeds ='), lines.blank,
        ...carve.unit(tradingSource, 'type TradingProps ='), lines.blank,
        ...carve.unit(tradingSource, 'export const Trading:')
      ]}/></code></pre>
      <PieceNote when="Runs when the page arrives, and again each time the state changes.">How React follows the
        store. <code className="monospaced">Trading</code> is a <Term word="provider">provider</Term>. It gets the store
        from <code className="monospaced">useExchange</code>, a <Term word="hook">hook</Term> that builds it once, with
        the exchange as its middleware. The page hands <code className="monospaced">Trading</code> its <code
        className="monospaced">needs</code>, and <code className="monospaced">Trading</code> hands them on to the hook:
        the addresses of the live feed and of the past trades, the product to follow, the browser’s calls for the next
        paint, a function that gives the time on the reader’s clock, and a function that tells the reader about trouble.
        The hook asks for the feed once React has taken over the page that was built ahead of time. A trade that
        arrived any sooner would make React start that first draw again. <code
        className="monospaced">useSyncExternalStore</code> is React’s own hook for
        reading a store kept outside React. It subscribes to the store, and draws <code
        className="monospaced">Trading</code> again each time the state changes. Its last argument is the state React
        draws from when the site is built into HTML, before any trade has arrived, and again in the browser while React
        takes that page over. The provider passes the state and
        the dispatch to every component inside it. The same code builds the vanilla build’s store. Only what subscribes
        to it differs.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(liveSnapshotSource, 'export const useLiveSnapshot ='), lines.blank,
        ...carve.between(liveTableSource, '<td className="numbers-lined-up cell ruled-cell" data-ticked={row.trades.ticked}>',
          '</td>')
      ]}/></code></pre>
      <PieceNote when="Runs each time the state changes.">The table reads its rows from the store. Until the recent
        past arrives, it shows part 4’s dashes. Each number carries <code className="monospaced">data-ticked</code>,
        up or down, and a screen reader hears the same word.</PieceNote>
    </li>
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    {storePieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(numberCellSource, 'const write =')}/></code></pre>
      <PieceNote when="Runs for each cell, each time the state changes.">A cell is written only when its number or
        its mark changed. The mark is <code className="monospaced">data-ticked</code>, and the word a screen reader
        says.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(liveFillSource, 'const tellPage ='), lines.blank,
        ...carve.unit(liveFillSource, 'const tellPageOfChange ='), lines.blank,
        ...carve.unit(liveFillSource, 'const answersPage ='), lines.blank,
        ...carve.unit(liveFillSource, 'const fill =')
      ]}/></code></pre>
      <PieceNote when="Runs once, when the frame loads. What it subscribes runs each time the state changes.">The frame
        builds a store of its own over a socket of its own, with the same code that builds the React build’s store. Only
        what subscribes to it differs. <code className="monospaced">browserClock.now</code> gives the time on the
        reader’s clock. Each time the state changes, it writes the rows. When what it holds changes, it tells its page,
        for the path above the window and the line under the table, and it answers its page’s ask once the frame has
        loaded. It says under the table when the feed stopped or the market refused the recent past.</PieceNote>
    </li>
  </AnnotatedListing>
};

const stylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(surfaceCss, "  [data-ticked='up'] {", 'inset 0 calc(-1 * (var(--hairline-x-2)'),
      lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes.">A number the newest trades raised is tinted green, with a line above it. One they
      lowered is tinted orange, with a line below it, so the direction does not rest on color alone.</PieceNote>
  </li>
</AnnotatedListing>;

const marketCode = [marketActionsSource.path, exchangePath, frameBatchSource.path, liveTradesPath,
  recentTradesPath, marketSliceSource.path, marketStoreSource.path, heldTradesSource.path, marketReadsSource.path,
  tradeTotalsSource.path, cellsPath, countsPath];

const tradesFactsCode = [tradesFactsContextPath, useTradesFactsPath, tradesFactsPath];

const tradePathCode = [tradePathComponentPath, tradePathStepsPath];

const workingCode: Record<World, readonly string[]> = {
  react: [tableBuildPath, storeTradesProviderPath, ...tradesFactsCode, tableFigurePath, liveTableSource.path,
    ...tradePathCode, tradesHeldCountPath,
    directionWordPath, useTableSnapshotPath, tableSnapshotContextPath, liveMarketPath, tradingSource.path,
    useExchangeSource.path, marketContextPath, liveSnapshotSource.path, marketReadPath,
    marketSnapshotPath, ...marketCode, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, tableFigureCssPath,
    tradePathCssPath, surfaceCss.path],
  vanilla: [tableBuildPath, frameTradesProviderPath, ...tradesFactsCode, tradesHeldMessagePath, tradesAskedMessagePath,
    tableFramePath, frameFactsProviderPath, frameFactsChangePath, frameFactsPath, tableFigurePath, ...tradePathCode,
    tradesHeldCountPath, liveHtmlPath, liveScriptPath, liveFillSource.path, numberCellSource.path, ...marketCode,
    marketRefusalPath, marketTroublePath, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, tableFigureCssPath,
    tradePathCssPath, surfaceCss.path]
};

const LiveTableListings: FC = () => {
  const {world} = useControls();
  return <>
    <WorldDial/>
    {scriptPieces[world]}
    {stylePieces}
    {world === 'vanilla' && <p className="paragraph">HTML: as part 4 left it, but for the table’s name and the
      class <code className="monospaced">ticking</code>, which the marks hang on. The cells hold a dash until the
      first numbers are written, and the HTML says nothing about which way a number moved. The path of a trade and the
      bar’s words are the page’s, above the frame.</p>}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};

export const LiveTablePart: FC = () => <>
  <PartStory/>
  <AcceptanceExamples/>
  <LiveExhibit>
    {opening}
    <LiveTableBuild/>
    <p className="paragraph">The lookbacks nearest the top change most. A new trade always lands in “this minute”, and
      an old one leaves it, while the session only grows.</p>
    <LiveTableListings/>
  </LiveExhibit>
  <TraderPreview/>
</>;
