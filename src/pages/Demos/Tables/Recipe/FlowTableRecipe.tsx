import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {FC, ReactNode} from 'react';
import {Codes, Mdn, Reveal, Says, Snippet, Step, StepHeading, Steps, Stories, Story, Tell, Want, Words, lines, carve} from '../../Recipe';
import {useControls} from '../../Controls';
import type {World} from '../../ReaderSettings';
import {StoreStory} from './StoreRecipe';
import {livingStories} from '../living-stories';
import exchangeSource from '@pages/Demos/Market/exchange.ts?sample';
import marketSliceSource from '@pages/Demos/Market/marketSlice.ts?sample';
import tradeTotalsSource from '@pages/Demos/Market/trade-totals.ts?sample';
import cellsSource from '@pages/Demos/Market/cells.ts?sample';
import marketReadsSource from '@pages/Demos/Market/marketReads.ts?sample';
import buildSource from '../Frame/builds/Eager.ts?sample';
import frameRows from '../Frame/table/rows.ts?sample';
import hydrateSource from '@pages/Demos/Market/recent-trades.ts?sample';
import {DataPath} from './DataPath';
import '../../Recipe/Recipe.css';
import {Term} from './Term';
import {tableParts} from '../part-pages';
import {buildItYourself} from './build-it-yourself';

const socketPlans: Record<World, string> = {
  react: 'One connection at page scope, so the stream survives every tab and dial below it.',
  vanilla: 'One connection for the document’s whole life.'
};

const foldSays: Record<World, ReactNode> = {
  react: <Says>Every batch folds the trades the page holds into totals per lookback, a stretch of time measured back
    from the newest trade: counts, volume, vwap, the change since the lookback opened. The fold runs over the same hour
    of trades each time, so the lookbacks always match the trades the page holds. Each number is also compared with
    what it was before the newest batch and marked up or down; a number that batch left alone carries no mark.</Says>,
  vanilla: <Says>Every batch refolds the same trades into totals per lookback, a stretch of time measured back from
    the newest trade. It is the same <code className="monospaced">tradeTotals</code> module the React world runs.
    What React did for you ends here: there is no render to catch the change, so the page refolds the
    trades and calls <code className="monospaced">reconcile</code>, which rewrites a cell only when its text or its mark
    changes, and reseats the rows when the sort ranks them anew. A mark says which way the newest batch moved a number;
    the next batch clears it from a number it leaves as it is.
    The arrangement is the page’s, and that is the store story.</Says>
};

const foldCodes: Record<World, ReactNode> = {
  react: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(tradeTotalsSource, 'const lookbacks = ['), lines.blank,
      ...carve.unit(tradeTotalsSource, 'const tallied = '), lines.blank,
      ...carve.unit(tradeTotalsSource, 'const joined = '), lines.blank,
      ...carve.unit(tradeTotalsSource, 'const perLookback = '), lines.blank,
      ...carve.unit(cellsSource, 'const directionOf = '), lines.blank,
      ...carve.unit(cellsSource, 'const marked = '), lines.blank,
      ...carve.unit(marketReadsSource, 'const markedRows = ')
    ]}/>
  </Codes>,
  vanilla: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(tradeTotalsSource, 'const lookbacks = ['), lines.blank,
      ...carve.unit(cellsSource, 'const directionOf = '), lines.blank,
      ...carve.unit(cellsSource, 'const marked = '), lines.blank,
      ...carve.unit(marketReadsSource, 'const markedRows = '), lines.blank,
      ...carve.unit(buildSource, 'const reconciled = '), lines.blank,
      ...carve.unit(frameRows, 'const directionWord = '), lines.blank,
      ...carve.unit(frameRows, 'const writeCell = '), lines.blank,
      ...carve.unit(frameRows, 'const writeCells = ')
    ]}/>
  </Codes>
};

const refolds: Record<World, string> = {
  react: 'Then every render refolds every trade the page holds into the lookbacks, because refolding is simple math and cannot drift out of sync.',
  vanilla: 'Then every arrival refolds every trade the page holds into the lookbacks, and the page calls reconcile, which writes what changed.'
};

const FlowStory: FC = () => {
  const {world} = useControls();
  return <Story titleId={livingStories.titleIdOf(livingStories.ids.flow)} open
    can="The trader can watch the market live, one lookback beside another"
    soThat="the numbers stay current without a single refresh">
    <Tell>The still becomes a stream. The trader arrives mid-session, so the page starts with
      one plain fetch of the recent history. And the numbers have to keep themselves current:
      polling is always a little late and mostly wasted requests. The exchange offers a stream, the same feed
      the <TabLink to={DemoTopics.charts}>charts tab</TabLink> draws, so a socket comes next, and from then on the
      trades arrive on their own, kept under a cap so a long session cannot grow forever. {refolds[world]}</Tell>
    <DataPath/>
    <Steps>
      <Step>
        <StepHeading title="Start with the recent past, in one fetch"/>
        <Words>
          <Want>An empty table at open is a lie about the market; the trader arrives mid-session, so the recent past
            comes first, and it is just a fetch.</Want>
          <Says>The recent past is not a stream problem: it is one request, and the only care is
            the overlap between the fetch and the socket.</Says>
        </Words>
        <Reveal>
          <Says>One GET for the last thousand trades, decoded and cleaned. When the stream is
            also running, the function <Term word="hydrate">hydrated</Term> merges the two, drops whatever the stream
            already delivered, and keeps everything in time order.</Says>
          <Codes>
            <Snippet label="TS" lines={[
              ...carve.unit(hydrateSource, 'const load'), lines.blank,
              ...carve.unit(hydrateSource, 'const hydrated')
            ]}/>
          </Codes>
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Open a socket to the exchange"/>
        <Words>
          <Want>The table is only worth sorting if its numbers are the market’s, now:
            a <Mdn path="Web/API/WebSocket">socket</Mdn> to the exchange, subscribed to the product,
            every trade arriving as it happens.</Want>
          <Says>{socketPlans[world]} The open questions are how long the page holds trades, so a long session
            doesn’t grow forever, and what to do when the socket closes.</Says>
        </Words>
        <Reveal>
          <Says>The handshake subscribes to the product.
            Every <Mdn path="Web/API/WebSocket/message_event">message</Mdn> decodes into a trade. The socket can
            deliver several trades between two paints, so the trades wait for
            the next <Mdn path="Web/API/Window/requestAnimationFrame">animation frame</Mdn> and reach the store as
            one batch. A hidden tab paints nothing, so there a batch goes every 1,500 trades, and whatever is left
            goes when the feed closes. The reducer holds the last hour of trades, the longest lookback short of the
            session; a trade older than that leaves the list, and its numbers join a running tally that only the
            session row reads. Each batch folds the rows once, and the reducer keeps the rows from before it, so the
            marks show what the latest batch moved. In a visible tab a batch lands with each paint, so that is what
            changed since the last paint. When history arrives, the rows before and after match and every mark
            clears.
            A <Mdn path="Web/API/WebSocket/close_event">close</Mdn> marks the feed failed.</Says>
          <Codes>
            <Snippet label="TS" lines={[
              ...carve.unit(exchangeSource, 'const batchedPerFrame'), lines.blank,
              ...carve.unit(exchangeSource, 'const arriving = '),
              ...carve.unit(exchangeSource, 'const stream = streaming('), lines.blank,
              ...carve.unit(marketSliceSource, 'const settled = '), lines.blank,
              ...carve.unit(marketSliceSource, 'const tradesReducer')
            ]}/>
          </Codes>
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Fold the stream into lookbacks"/>
        <Words>
          <Want>Raw trades tick too fast to read. The trader reads lookbacks, each measured back from the newest trade:
            this minute, the last five, the hour, the whole session.</Want>
          <Says>The lookbacks should be derived, never accumulated: refold every trade the page holds
            each time, so the totals cannot drift from the trades that made them. The session is the one exception: it
            has no fixed length, so holding every trade it saw would grow without bound, and it joins a tally of the
            trades that left the hour to the fold of the trades still held.</Says>
        </Words>
        <Reveal>
          {foldSays[world]}
          {foldCodes[world]}
        </Reveal>
      </Step>
    </Steps>
  </Story>;
};

export const FlowTableRecipe: FC = () =>
  <section aria-label={buildItYourself(tableParts.told('the-live-table-and-the-store').name)} className="build-steps">
    <Stories><FlowStory/><StoreStory/></Stories>
  </section>;
