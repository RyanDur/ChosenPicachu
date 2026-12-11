import {FC} from 'react';
import {tableParts} from '@pages/Demos/Tables';
import {DemoLink} from '@pages/Demos/DemoLink';
import {actionDefinition, carve, Defined, lines, reducerDefinition, Snippet, storeDefinition} from '../../Recipe';
import marketSliceSource from '@pages/Demos/Market/marketSlice.ts?sample';
import liveTradesSource from '@pages/Demos/Market/live-trades.ts?sample';
import exchangeSource from '@pages/Demos/Market/exchange.ts?sample';
import {heldTradesHeadingId} from './heldTradesHeadingId';
import {capWritten} from '@pages/Demos/Market';

const liveTableAt = tableParts.addressOf('the-live-table-and-the-store');

export const HeldTrades: FC = () => <section aria-labelledby={heldTradesHeadingId} className="exhibit-telling">
  <h3 id={heldTradesHeadingId} className="sub-title bold">Hold the trades, and hand them to the store in batches</h3>
  <p className="paragraph">The trades that pass the checks wait in <code className="monospaced">batch</code> and go
    to the <Defined term="store" definition={storeDefinition}>store</Defined>, the one the charts and the live table
    read, in batches. One goes on the next frame the browser draws after trades arrive. One goes as soon
    as {capWritten} trades are held, which in practice happens only while the tab is hidden and draws nothing. The
    last goes with whatever is left when the feed closes.</p>
  <p className="paragraph">The store changes only when it’s sent
    an <Defined term="action" definition={actionDefinition}>action</Defined>, here <code
    className="monospaced">tradesArrived</code> with the batch.
    A <Defined term="reducer" definition={reducerDefinition}>reducer</Defined> works out the store’s new state
    from the action. In the code below, <code className="monospaced">cap</code> keeps
    the newest {capWritten} trades for the charts to draw, the number the result above keeps. The same store also
    holds every trade of the last hour, and the last delivery, how many trades it held and the newest of them,
    for <DemoLink to={liveTableAt}>the Tables tab’s live table</DemoLink>.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(liveTradesSource, 'export const liveTrades'), lines.blank,
    ...carve.unit(exchangeSource, 'hold: trade => {'), lines.blank,
    ...carve.unit(exchangeSource, 'const deliver = '), lines.blank,
    ...carve.between(marketSliceSource, "case 'tradesArrived'", '[...trades.streamed, ...action.trades]);')
  ]}/>
</section>;
