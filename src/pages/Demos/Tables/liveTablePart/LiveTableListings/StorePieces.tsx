import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {accordionParts} from '@pages/Demos/Accordions/partPages';
import {DemoLink} from '@pages/Demos/DemoLink';
import {capText} from '@components/market';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import marketActionsSource from '@components/market/marketActions.ts?sample';
import frameBatchSource from '@components/market/frameBatch.ts?sample';
import marketSliceSource from '@components/market/marketSlice.ts?sample';
import marketStoreSource from '@components/market/marketStore.ts?sample';
import {Term} from '../../Term';

export const StorePieces: FC = () => <>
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
      to={chartsBook.address(chartsBook.tradeSocketPart)}><code className="monospaced">reducers.fromSome</code></DemoLink> makes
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
</>;
