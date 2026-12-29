import {FC} from 'react';
import {tableParts} from '@pages/Demos/Tables/partPages';
import {DemoLink} from '@pages/Demos/DemoLink';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import marketSliceSource from '@components/market/marketSlice.ts?sample';
import liveTradesSource from '@components/market/liveTrades.ts?sample';
import frameBatchSource from '@components/market/frameBatch.ts?sample';
import {pieceRuns} from '../pieceRuns';
import {heldTradesHeadingId} from './heldTradesHeadingId';
import {capWritten} from '@components/market';

const liveTableAt = tableParts.addressOf('the-live-table-and-the-store');

export const HeldTrades: FC = () => <section aria-labelledby={heldTradesHeadingId} className="exhibit-telling">
  <h3 id={heldTradesHeadingId} className="sub-title bold">Hold the trades, and hand them to the store in batches</h3>
  <p className="paragraph">The trades that pass the checks wait in <code className="monospaced">batch</code> and go
    in batches to the <DemoLink to={liveTableAt}>store</DemoLink>, the one object that holds the market’s state,
    which the charts and the live table read.</p>
  <AnnotatedListing heading={listingHeadings.script}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(liveTradesSource, 'export const liveTrades')}/></code></pre>
      <PieceNote when={pieceRuns.once}>The limit. <code className="monospaced">cap</code> is the most trades that wait
        at once, {capWritten}. <code className="monospaced">opening</code> is what the page starts with: a feed still
        connecting, and no trades.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameBatchSource, 'hold: trade => {')}/></code></pre>
      <PieceNote when="Runs on every trade that passes the checks.">Keep it. <code
        className="monospaced">hold</code> adds the trade to the ones that wait. The first to wait asks for a frame.
        When {capWritten} are held they go at once, which in practice happens only while the tab is hidden and draws
        nothing.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(frameBatchSource, 'const askForAPaint = '), lines.blank,
        ...carve.unit(frameBatchSource, 'const deliver = ')
      ]}/></code></pre>
      <PieceNote when="Runs once for each batch.">How long a trade waits. <code
        className="monospaced">askForAPaint</code> asks the browser to call <code
        className="monospaced">deliver</code> on the next frame it draws, so one batch goes on the next frame the
        browser draws after trades arrive.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameBatchSource, 'const handOver = ')}/></code></pre>
      <PieceNote when={`Runs when ${capWritten} trades are held, and when the feed closes on its own.`}>How the last
        batch goes. When the feed closes on its own, <code className="monospaced">handOver</code> calls off the frame
        and sends whatever is left.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameBatchSource, 'discard: () => {')}/></code></pre>
      <PieceNote when="Runs when the reader leaves the demos.">What is thrown away. When the reader leaves the demos,
        nothing is left to draw the trades that still wait, so <code className="monospaced">discard</code> throws them
        away.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(marketSliceSource,
        'const tradesReducer =', "feedFailed: (trades): TradesState => ({...trades, status: 'failed'}),")}/></code></pre>
      <PieceNote when="Runs on every action.">The store changes only when it’s sent
        an <DemoLink to={liveTableAt}>action</DemoLink>, a record of what happened.
        A <DemoLink to={liveTableAt}>reducer</DemoLink>, a function the store runs on each action, works out the new
        state from the old state and the action. <code className="monospaced">reducers.fromSome</code> makes
        it from its cases: the reducer reads the action’s <code className="monospaced">type</code> and runs the case
        named for it with the trades and the action. The two cases here set the
        feed’s <code className="monospaced">status</code>.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(marketSliceSource,
        '  tradesArrived: (trades, {trades: arrived})', '[...trades.streamed, ...arrived]),')}/></code></pre>
      <PieceNote when="Runs each time a batch reaches the store.">The action here
        is <code className="monospaced">tradesArrived</code>, with the batch. This case names the
        batch <code className="monospaced">arrived</code>. <code className="monospaced">cap</code> keeps the
        newest {capWritten} trades for the charts to draw, the number the result above keeps. The same store also
        holds every trade of the last hour, and the last delivery, how many trades it held and the newest of them,
        for the Tables tab’s live table.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(marketSliceSource, 'const withHistory ='), lines.blank,
        ...carve.between(marketSliceSource, '  historyArrived: (trades, {trades: history})', '});')
      ]}/></code></pre>
      <PieceNote when="Runs when the recent past arrives, is refused or is never asked for.">The
        last three cases are for the recent past. When an action has no
        case, <code className="monospaced">reducers.fromSome</code> keeps the trades as they were.</PieceNote>
    </li>
  </AnnotatedListing>
</section>;
